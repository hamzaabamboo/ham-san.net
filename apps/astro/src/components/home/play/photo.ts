import * as THREE from 'three';
import { shutter } from '../studio/camera';
import { openArea } from './framing';
import { button, calm, chord, coarse, findNode, roomRoot, say } from './stage';
import { playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const lengths = [24, 50, 85, 135];
const shortest = 24;
const longest = 200;
const keptPrints = 5;
const printColumn = 136;
const subject = new THREE.Vector3(2.5, 1.12, -0.35);

const fovAt = (length: number) => THREE.MathUtils.radToDeg(2 * Math.atan(12 / length));
const element = <Tag extends keyof HTMLElementTagNameMap>(tag: Tag, name: string) => {
  const node = document.createElement(tag);
  node.className = name;
  return node;
};

const createFinder = (stats: HTMLElement) => {
  const root = roomRoot(stats);
  const stage = root.querySelector<HTMLElement>('[data-room-stage]');
  const header = root.querySelector<HTMLElement>('.room-header');
  const hud = stats.closest<HTMLElement>('[data-room-play]');
  const layer = element('div', 'room-game-layer room-photo');
  const frame = element('div', 'room-photo-frame');
  const focus = element('span', 'room-photo-focus');
  const readout = element('p', 'room-photo-readout');
  const prints = element('div', 'room-photo-prints');
  frame.append(focus, readout);
  layer.append(frame, prints);
  frame.setAttribute('aria-hidden', 'true');
  root.append(layer);
  const box = { left: 0, top: 0, width: 1, height: 1 };
  const measure = () => {
    if (!stage || !hud) return;
    const size = { width: stage.clientWidth || 1, height: stage.clientHeight || 1 };
    const area = openArea(
      size,
      header?.offsetHeight ?? 0,
      {
        left: hud.offsetLeft,
        top: hud.offsetTop,
        width: hud.offsetWidth,
        height: hud.offsetHeight
      },
      true
    );
    if (size.width > 700) area.right -= printColumn / size.width;
    const wide = (area.right - area.left) * size.width - 32;
    const tall = (area.bottom - area.top) * size.height - 32;
    const ratio = size.width > size.height ? 3 / 2 : 4 / 5;
    const width = Math.min(wide, tall * ratio);
    const height = width / ratio;
    box.width = width / size.width;
    box.height = height / size.height;
    box.left = (area.left + area.right - box.width) / 2;
    box.top = (area.top + area.bottom - box.height) / 2;
    Object.assign(frame.style, {
      left: `${box.left * 100}%`,
      top: `${box.top * 100}%`,
      width: `${box.width * 100}%`,
      height: `${box.height * 100}%`
    });
  };
  const observer = new ResizeObserver(measure);
  if (stage) observer.observe(stage);
  if (hud) observer.observe(hud);
  return {
    layer,
    focus,
    readout,
    prints,
    box,
    dispose: () => (observer.disconnect(), layer.remove())
  };
};

export const photo = (context: PlayContext): PlaySession => {
  const { camera, room, stats, controls } = context;
  const copy = context.copy.photos;
  const finder = createFinder(stats);
  const eye = camera.position.clone();
  eye.y = Math.max(1.35, eye.y);
  const facing = subject.clone().sub(eye);
  const held = ['Camera', 'Camera kit'].flatMap((name) => findNode(room, name) ?? []);
  held.forEach((object) => (object.visible = false));

  const angle = { yaw: Math.atan2(-facing.x, -facing.z), pitch: 0 };
  const turn = { ...angle };
  const keys = new Set<string>();
  const direction = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  raycaster.firstHitOnly = true;
  let length = 50;
  let zoom = 35;
  let sharp = 3;
  let distance = 3;
  let checked = Infinity;
  let taken = 0;
  let pending = false;
  let closed = false;
  let drag: { from: THREE.Vector2; last: THREE.Vector2; moved: boolean } | undefined;

  const chips = lengths.map((value) => {
    const chip = button(`${value}`, () => (length = value));
    chip.setAttribute('aria-label', `${value} mm`);
    return chip;
  });
  const shoot = () => {
    if (pending) return;
    pending = true;
    shutter();
    playTone(2100, 0.03, 0.12, 0, 900);
    playTone(1300, 0.05, 0.1, 0.07, 500);
    if (!calm(stats))
      finder.layer.animate([{ backgroundColor: 'white' }, { backgroundColor: 'transparent' }], {
        duration: 260,
        easing: 'ease-out'
      });
  };
  controls.append(button(copy.shoot, shoot), ...chips);

  const keep = (blob: Blob | null) => {
    if (!blob || closed) return;
    taken += 1;
    const link = element('a', 'room-photo-print');
    link.href = URL.createObjectURL(blob);
    link.download = `ham-room-${String(taken).padStart(2, '0')}.jpg`;
    const label = copy.save.replace('{n}', String(taken));
    link.setAttribute('aria-label', label);
    link.title = label;
    const image = element('img', '');
    image.src = link.href;
    image.alt = '';
    link.append(image);
    finder.prints.prepend(link);
    for (const old of [...finder.prints.children].slice(keptPrints)) discard(old);
  };
  const discard = (print: Element) => {
    if (print instanceof HTMLAnchorElement) URL.revokeObjectURL(print.href);
    print.remove();
  };
  const develop = (source: HTMLCanvasElement) => {
    pending = false;
    const { left, top, width, height } = finder.box;
    const sheet = element('canvas', '');
    sheet.width = Math.round(source.width * width);
    sheet.height = Math.round(source.height * height);
    sheet
      .getContext('2d')
      ?.drawImage(
        source,
        source.width * left,
        source.height * top,
        sheet.width,
        sheet.height,
        0,
        0,
        sheet.width,
        sheet.height
      );
    sheet.toBlob(keep, 'image/jpeg', 0.92);
  };

  const aimBy = (across: number, down: number) => {
    turn.yaw -= across;
    turn.pitch = THREE.MathUtils.clamp(turn.pitch - down, -1.2, 1.2);
  };
  const zoomBy = (factor: number) => {
    length = THREE.MathUtils.clamp(length * factor, shortest, longest);
  };
  const onWheel = (event: WheelEvent) => {
    if (event.target instanceof HTMLCanvasElement) zoomBy(Math.exp(-event.deltaY * 0.0016));
  };
  window.addEventListener('wheel', onWheel, { passive: true });

  const autofocus = () => {
    checked = 0;
    const { left, top, width, height } = finder.box;
    const centre = new THREE.Vector2((left + width / 2) * 2 - 1, 1 - (top + height / 2) * 2);
    raycaster.setFromCamera(centre, camera);
    const hit = raycaster
      .intersectObject(room, true)
      .find(({ object }) => object instanceof THREE.Mesh && object.visible);
    distance = THREE.MathUtils.clamp(hit?.distance ?? 12, 0.25, 30);
  };

  return {
    intro: coarse() ? copy.touchIntro : copy.intro,
    get cursor() {
      return drag?.moved ? 'grabbing' : 'crosshair';
    },
    get pose() {
      const { yaw, pitch } = angle;
      direction.set(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch)
      );
      return {
        position: eye,
        lookAt: eye.clone().addScaledVector(direction, sharp),
        fov: fovAt(zoom),
        aperture: THREE.MathUtils.mapLinear(
          Math.log2(zoom),
          Math.log2(24),
          Math.log2(200),
          0.5,
          2.4
        )
      };
    },
    update(dt) {
      const { damp } = THREE.MathUtils;
      const hold = (key: string) => Number(keys.has(key));
      const pace = (dt * 38) / zoom;
      aimBy(
        (hold('ArrowRight') - hold('ArrowLeft')) * pace,
        (hold('ArrowDown') - hold('ArrowUp')) * pace
      );
      angle.yaw = damp(angle.yaw, turn.yaw, 16, dt);
      angle.pitch = damp(angle.pitch, turn.pitch, 16, dt);
      zoom = damp(zoom, length, 9, dt);
      sharp = damp(sharp, distance, 7, dt);
      checked += dt;
      if (checked > 0.16) autofocus();
      finder.focus.toggleAttribute('data-sharp', Math.abs(sharp - distance) < distance * 0.04);
      const millimetres = Math.round(zoom);
      say(finder.readout, `${millimetres} mm   ${sharp.toFixed(1)} m`);
      chips.forEach((chip, i) =>
        chip.setAttribute('aria-pressed', String(Math.abs(lengths[i] - length) < 1))
      );
    },
    drawn(canvas) {
      if (pending) develop(canvas);
    },
    pointerDown(ndc) {
      drag = { from: ndc.clone(), last: ndc.clone(), moved: false };
    },
    pointerMove(ndc) {
      if (!drag) return;
      if (!drag.moved && ndc.distanceTo(drag.from) < 0.02) return;
      const half = THREE.MathUtils.degToRad(camera.fov / 2);
      if (drag.moved)
        aimBy(-(ndc.x - drag.last.x) * half * camera.aspect, (ndc.y - drag.last.y) * half);
      drag.moved = true;
      drag.last.copy(ndc);
    },
    pointerUp() {
      if (drag && !drag.moved) shoot();
      drag = undefined;
    },
    keyDown(event) {
      if (chord(event)) return false;
      if (event.code === 'Space' || event.code === 'Enter') {
        if (!event.repeat) shoot();
      } else if (event.key === '+' || event.key === '=') zoomBy(1.12);
      else if (event.key === '-') zoomBy(1 / 1.12);
      else if (event.key.startsWith('Arrow')) keys.add(event.key);
      else return false;
      return true;
    },
    keyUp: (event) => keys.delete(event.key),
    dispose() {
      closed = true;
      window.removeEventListener('wheel', onWheel);
      held.forEach((object) => (object.visible = true));
      [...finder.prints.children].forEach(discard);
      finder.dispose();
    }
  };
};
