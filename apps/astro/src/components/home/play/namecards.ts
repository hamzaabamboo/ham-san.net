import * as THREE from 'three';
import { cardTurn } from '../../../utils/card-turn';
import { cardDesigns, cardSize, cellOf, heldCard } from '../studio/namecards';
import { unify } from '../studio/unify';
import { closeFace, dressCards, openFace, pileOf, type Side } from './card-art';
import { createFraming } from './framing';
import { button, calm, chord, coarse, roomRoot, say } from './stage';
import { audioContext, audioReady, muted, playBrush, playTone } from './tone';
import type { PlayContext, PlayPose, PlaySession } from './types';

const stand = new THREE.Vector3(-1.03, 1.05, -0.32);
const ahead = 0.34;
const nearest = 0.3;
const farthest = 1.15;
const flight = 0.52;
const total = cardDesigns.length;
const sides: Side[] = ['front', 'back'];

type Held = {
  card: THREE.Mesh;
  looks: THREE.MeshStandardMaterial[];
  way: THREE.Quaternion;
  out: number;
  arc: number;
};

const keepers = new WeakMap<THREE.Object3D, object>();

export const namecards = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls, later } = context;
  const copy = context.copy.namecard;
  const pile = pileOf(room);
  const framing = createFraming(context, {
    center: stand,
    direction: new THREE.Vector3(-1, -0.2, 0.02),
    width: 0.108,
    height: 0.078,
    distance: ahead,
    aperture: 0.55,
    clear: true
  });
  const { damp, clamp, smootherstep, degToRad } = THREE.MathUtils;
  const touchy = coarse();
  const still = () => calm(stats);
  const turn = cardTurn(still);
  const keeper = {};
  keepers.set(room, keeper);
  const mine = () => keepers.get(room) === keeper;

  const facing = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(framing.right, framing.up, framing.forward.clone().negate())
  );
  const homes = pile.cards.map((card) => {
    card.updateWorldMatrix(true, false);
    return {
      at: card.getWorldPosition(new THREE.Vector3()),
      way: card.getWorldQuaternion(new THREE.Quaternion())
    };
  });
  const shape = heldCard();
  const edge = new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: 0.8 });
  const paper = () =>
    new THREE.MeshStandardMaterial({
      color: 0xdfe8f4,
      roughness: 0.44,
      emissive: 0xf2f7ff,
      emissiveIntensity: 0.46
    });
  const wear = (look: THREE.MeshStandardMaterial, map: THREE.Texture) => {
    look.map = look.emissiveMap = map;
  };
  const held: (Held | undefined)[] = cardDesigns.map(() => undefined);
  let printed = pile.look.map!;
  const pick = (design: number) => {
    const known = held[design];
    if (known) return known;
    const looks = sides.map((_, side) => {
      const look = paper();
      wear(look, cellOf(printed, design + side * total));
      return look;
    });
    const card = new THREE.Mesh(shape, [...looks, edge]);
    card.visible = false;
    card.frustumCulled = false;
    unify(card);
    scene.add(card);
    return (held[design] = { card, looks, way: new THREE.Quaternion(), out: 0, arc: 0 });
  };

  const faces = new Map<string, THREE.Texture | undefined>();
  const arrived: (() => void)[] = [];
  let closed = false;
  const near = (design: number, current: number) =>
    design === current || (!touchy && [1, total - 1].includes((design - current + total) % total));
  let current = 0;
  const showSmall = (design: number) =>
    held[design]?.looks.forEach((look, side) => {
      if (faces.get(`${design}-${sides[side]}`)) return;
      look.map?.dispose();
      wear(look, cellOf(printed, design + side * total));
    });
  const sharpen = (design: number) =>
    sides.forEach((side, at) => {
      const key = `${design}-${side}`;
      if (faces.has(key)) return;
      faces.set(key, undefined);
      openFace(design, side)
        .then((map) => {
          arrived.push(() => {
            if (closed || !near(design, current)) {
              faces.delete(key);
              return closeFace(map);
            }
            faces.set(key, map);
            const look = pick(design).looks[at];
            look.map?.dispose();
            wear(look, map);
          });
        })
        .catch(() => faces.delete(key));
    });
  const tidyFaces = () => {
    for (const [key, map] of faces) {
      const design = parseInt(key, 10);
      if (!map || near(design, current)) continue;
      faces.delete(key);
      showSmall(design);
      closeFace(map);
    }
  };
  dressCards(room)
    .then((map) => {
      if (closed) return;
      printed = map;
      cardDesigns.forEach((_, design) => showSmall(design));
    })
    .catch((error: unknown) => console.error('The namecard prints did not load', error));

  const pan = new THREE.Vector2();
  const panGoal = new THREE.Vector2();
  const offset = new THREE.Vector2();
  const half = new THREE.Vector2(1, 1);
  const eye = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const tilt = new THREE.Quaternion();
  const angles = new THREE.Euler();
  const pose: PlayPose = { position: eye, lookAt: aim, aperture: 0.55, dim: 0 };
  let zoom = 1;
  let zoomGoal = 1;
  let waited = 0;
  let changed = true;

  const measure = () => {
    const { lookAt, fov = 40 } = framing.pose;
    half.y = Math.tan(degToRad(fov / 2)) * ahead;
    half.x = half.y * camera.aspect;
    spot.copy(lookAt).sub(stand);
    offset.set(spot.dot(framing.right), spot.dot(framing.up));
    pose.fov = fov;
  };
  const keepIn = () => {
    const loose = (size: number, view: number) => Math.max(0, size / 2 - view * zoomGoal * 0.55);
    const [x, y] = [loose(cardSize.width, half.x), loose(cardSize.height, half.y)];
    panGoal.set(clamp(panGoal.x, -x, x), clamp(panGoal.y, -y, y));
  };
  const zoomTo = (value: number, x = 0, y = 0) => {
    const next = clamp(value, nearest, farthest);
    const by = zoomGoal - next;
    panGoal.x += (x * half.x + offset.x) * by;
    panGoal.y += (y * half.y + offset.y) * by;
    zoomGoal = next;
    keepIn();
  };
  const close = () => zoomGoal < 0.8;

  const rustle = (length: number) => {
    if (audioReady()) playBrush(length, 0.05);
  };
  const flip = () => {
    turn.flip();
    rustle(0.09);
  };
  const change = (way: number) => {
    current = (current + way + total) % total;
    const next = pick(current);
    next.arc = way;
    held.forEach((card, design) => {
      if (card && design !== current) card.arc = -way;
    });
    turn.face();
    turn.lean(-0.16, 0.05);
    zoomGoal = 1;
    panGoal.set(0, 0);
    waited = 0;
    tidyFaces();
    sharpen(current);
    rustle(0.12);
    render();
  };
  const render = () =>
    say(
      stats,
      copy.count
        .replace('{n}', String(current + 1))
        .replace('{total}', String(total))
        .replace('{name}', cardDesigns[current].label)
    );
  controls.append(
    button(copy.previous, () => change(-1)),
    button(copy.turn, flip),
    button(copy.next, () => change(1))
  );
  render();
  pick(current);
  sharpen(current);
  measure();
  turn.lean(-0.16, 0.05);
  eye.copy(framing.pose.position);
  aim.copy(framing.pose.lookAt);
  if (audioReady()) playTone(420, 0.09, 0.04, 0, 560);

  const move = (delta: number, goal: number) => {
    let moving = false;
    held.forEach((item, design) => {
      const desk = pile.cards[design];
      if (!item) return;
      const { card } = item;
      const wanted = design === goal;
      const step = still() ? 1 : delta / flight;
      item.out = clamp(item.out + (wanted ? step : -step), 0, 1);
      const shown = item.out > 0;
      if (desk.visible === shown) changed = true;
      desk.visible = !shown;
      card.visible = shown;
      if (!shown) return;
      if (item.out < 1 || !wanted) moving = true;
      if (wanted) {
        item.way.copy(facing).multiply(tilt.setFromEuler(angles.set(turn.pitch, turn.yaw, 0)));
      }
      const t = goal < 0 ? smootherstep(item.out, 0, 1) : 1 - (1 - item.out) ** 3;
      const bow = Math.sin(Math.PI * t);
      const home = homes[design];
      card.position
        .lerpVectors(home.at, stand, t)
        .addScaledVector(framing.up, bow * 0.03)
        .addScaledVector(framing.right, bow * 0.055 * item.arc)
        .addScaledVector(framing.forward, bow * (wanted ? -0.03 : 0.03));
      card.quaternion.slerpQuaternions(home.way, item.way, t);
    });
    return moving;
  };

  const stage = roomRoot(stats).querySelector<HTMLElement>('[data-room-stage]');
  const life = new AbortController();
  const { signal } = life;
  const rect = () => stage!.getBoundingClientRect();
  const onWheel = (event: WheelEvent) => {
    if (!(event.target instanceof HTMLCanvasElement)) return;
    const { left, top, width, height } = rect();
    zoomTo(
      zoomGoal * Math.exp(event.deltaY * 0.0014),
      ((event.clientX - left) / width) * 2 - 1,
      1 - ((event.clientY - top) / height) * 2
    );
  };
  window.addEventListener('wheel', onWheel, { passive: true, signal });
  const fingers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const gap = () => {
    const [a, b] = fingers.values();
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  };
  const lift = ({ pointerId }: PointerEvent) => {
    fingers.delete(pointerId);
    if (fingers.size < 2) pinch = 0;
  };
  const listen = { capture: true, signal };
  stage?.addEventListener(
    'pointerdown',
    ({ pointerType, pointerId, clientX, clientY }) => {
      if (pointerType !== 'touch') return;
      fingers.set(pointerId, { x: clientX, y: clientY });
      if (fingers.size !== 2) return;
      pinch = gap();
      grip = undefined;
      turn.release();
    },
    listen
  );
  stage?.addEventListener(
    'pointermove',
    ({ pointerId, clientX, clientY }) => {
      const finger = fingers.get(pointerId);
      if (!finger) return;
      finger.x = clientX;
      finger.y = clientY;
      if (!pinch || fingers.size !== 2) return;
      const [a, b] = fingers.values();
      const { left, top, width, height } = rect();
      const wide = gap();
      zoomTo(
        (zoomGoal * pinch) / wide,
        ((a.x + b.x) / 2 - left) / (width / 2) - 1,
        1 - ((a.y + b.y) / 2 - top) / (height / 2)
      );
      pinch = wide;
    },
    listen
  );
  stage?.addEventListener('pointerup', lift, listen);
  stage?.addEventListener('pointercancel', lift, listen);

  const raycaster = new THREE.Raycaster();
  const over = (ndc: THREE.Vector2) => {
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(pick(current).card, false).length > 0;
  };
  let grip: { x: number; y: number; from: number; far: number; on: boolean } | undefined;
  let tapped = -Infinity;
  let hovering = false;

  return {
    intro: touchy ? copy.touchIntro : copy.intro,
    eager: true,
    get page() {
      return `namecard/${cardDesigns[current].variant}`;
    },
    get cursor() {
      if (grip) return 'grabbing';
      return hovering ? 'grab' : 'default';
    },
    get casts() {
      return changed;
    },
    pose,
    update(delta) {
      changed = false;
      framing.tick(delta);
      measure();
      const turning = turn.step(delta);
      const moving = move(delta, current);
      if (!moving && !turning) {
        waited += delta;
        if (waited > 0.5 && !audioReady() && !muted()) audioContext();
        if (waited > 0.35 && !touchy) {
          sharpen((current + 1) % total);
          sharpen((current + total - 1) % total);
        }
      }
      if (!moving || pick(current).out < 0.2) arrived.shift()?.();
      zoom = damp(zoom, zoomGoal, 10, delta);
      pan.x = damp(pan.x, panGoal.x, 10, delta);
      pan.y = damp(pan.y, panGoal.y, 10, delta);
      aim
        .copy(stand)
        .addScaledVector(framing.right, offset.x * zoom + pan.x)
        .addScaledVector(framing.up, offset.y * zoom + pan.y);
      eye.copy(aim).addScaledVector(framing.forward, -ahead * zoom);
      pose.dim = damp(pose.dim ?? 0, 0.78, 5, delta);
    },
    pointerDown(ndc) {
      if (pinch) return;
      grip = { x: ndc.x, y: ndc.y, from: ndc.x, far: 0, on: !touchy || over(ndc) };
    },
    pointerMove(ndc) {
      if (pinch) return;
      if (!grip) {
        hovering = over(ndc);
        if (!still()) turn.lean(clamp(ndc.x, -1, 1) * 0.34, clamp(-ndc.y, -1, 1) * 0.2);
        return;
      }
      const x = ndc.x - grip.x;
      const y = ndc.y - grip.y;
      grip.x = ndc.x;
      grip.y = ndc.y;
      grip.far += Math.hypot(x * camera.aspect, y);
      if (close()) {
        panGoal.x -= x * half.x * zoomGoal;
        panGoal.y -= y * half.y * zoomGoal;
        return keepIn();
      }
      if (!grip.on || grip.far < 0.012) return;
      if (!turn.held) turn.grab();
      turn.drag(x * camera.aspect * 2.3, -y * 2.3);
    },
    pointerUp(ndc) {
      const last = grip;
      grip = undefined;
      turn.release();
      if (!last) return;
      if (last.far < 0.03) {
        const now = performance.now();
        if (now - tapped < 340) flip();
        tapped = now - tapped < 340 ? -Infinity : now;
        return;
      }
      const swiped = ndc.x - last.from;
      if (!last.on && !close() && Math.abs(swiped) > 0.18) change(swiped < 0 ? 1 : -1);
    },
    keyDown(event) {
      if (chord(event)) return false;
      const { key } = event;
      if (event.code === 'Space') {
        if (!event.repeat) flip();
      } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
        if (!event.repeat) change(key === 'ArrowRight' ? 1 : -1);
      } else if (key === 'ArrowUp' || key === '+' || key === '=') zoomTo(zoomGoal / 1.15);
      else if (key === 'ArrowDown' || key === '-') zoomTo(zoomGoal * 1.15);
      else return false;
      return true;
    },
    keyUp: () => false,
    probe: () => ({
      current,
      yaw: turn.yaw,
      back: turn.back,
      zoom,
      out: held.map((item) => item?.out ?? 0),
      sharp: [...faces].filter(([, map]) => map).map(([key]) => key)
    }),
    dispose() {
      life.abort();
      framing.dispose();
      const clear = () => {
        closed = true;
        arrived.splice(0).forEach((run) => run());
        held.forEach((item, design) => {
          item?.card.removeFromParent();
          item?.looks.forEach((look) => {
            if (![...faces.values()].includes(look.map!)) look.map?.dispose();
            look.dispose();
          });
          pile.cards[design].visible = true;
        });
        faces.forEach((map) => map && closeFace(map));
        faces.clear();
        edge.dispose();
        shape.dispose();
      };
      later((delta) => {
        const moving = mine() && move(delta, -1);
        if (!moving) clear();
        return moving;
      });
    }
  };
};
