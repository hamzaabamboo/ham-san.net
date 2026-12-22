import * as THREE from 'three';
import { bind } from './studio/bindings';
import { createWorld } from './studio/world';
import { createLens } from './studio/lens';
import { explore } from './studio/explore';
import type { Point } from './studio/parts';
import { entrance, frameShot, shot, track } from './studio/shots';
import { switches } from './studio/switches';

export type RoomTour = {
  stops: string[];
  progress: () => number;
  reducedMotion: () => boolean;
  entrySource: () => HTMLElement | null;
};

type FreeView = { eye: Point; aim: Point; fov?: number };

const freeView = () => {
  const view = (window as Window & { roomView?: FreeView }).roomView;
  return view && shot(view.eye, view.aim, view.fov ?? 45, 0, 0, 0);
};

export const initRoom = async (root: HTMLElement, enterWhenReady = false, tour?: RoomTour) => {
  const ui = bind(root);
  if (!ui) return;
  const { signal, stage, preview, copy, status, enterButton } = ui;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-room-enter]'));
  const fail = () => {
    if (signal.aborted) return;
    status.dataset.roomStatusError = '';
    status.textContent = copy.failed;
    buttons.forEach((button) => {
      button.hidden = true;
    });
    delete root.dataset.roomTourReady;
    delete root.dataset.roomRevealed;
    delete root.dataset.keyboardReady;
    stage.hidden = true;
    preview.hidden = false;
  };
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  } catch {
    fail();
    return;
  }
  const canvas = renderer.domElement;
  canvas.tabIndex = -1;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('aria-label', copy.scene);
  canvas.setAttribute('aria-describedby', 'room-help');
  const mobile = window.matchMedia('(pointer: coarse)').matches;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const world = await createWorld(renderer, mobile, () => root.isConnected);
  if (!world || !root.isConnected) {
    ui.controller.abort();
    world?.dispose();
    renderer.dispose();
    return;
  }
  stage.replaceChildren(canvas);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.015, 25);
  const lens = createLens(renderer, camera, mobile ? 2 : 4);
  let dirty = true;
  const redraw = () => {
    dirty = true;
  };
  const controls = switches(ui, world, redraw);
  const room = explore(ui, world, camera, renderer, controls, Boolean(tour), redraw);
  let aspect = 1;
  let maxRatio = 1;
  let viewportWidth = 1;
  let viewportHeight = 1;
  let ratio = 1;
  const resize = () => {
    viewportWidth = Math.max(1, stage.clientWidth);
    viewportHeight = Math.max(1, stage.clientHeight);
    aspect = viewportWidth / viewportHeight;
    maxRatio = Math.min(
      devicePixelRatio,
      mobile ? 1.35 : 1.5,
      Math.sqrt((mobile ? 1350000 : 3000000) / (viewportWidth * viewportHeight))
    );
    ratio = maxRatio;
    renderer.setDrawingBufferSize(viewportWidth, viewportHeight, ratio);
    redraw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  const pointer = new THREE.Vector2();
  const parallax = new THREE.Vector2();
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || room.entered) return;
    pointer.set(
      (2 * event.clientX) / window.innerWidth - 1,
      (2 * event.clientY) / window.innerHeight - 1
    );
  };
  if (tour && !mobile) window.addEventListener('pointermove', onPointer, { signal });
  let ready = false;
  let startWhenReady = enterWhenReady;
  let source: HTMLElement | null = null;
  const enter = (event: Event) => {
    source = event.currentTarget as HTMLElement;
    if (ready) room.enter(source);
    else startWhenReady = true;
  };
  buttons.forEach((button) => button.addEventListener('click', enter, { signal }));

  let frame = 0;
  let clock = 0;
  let last = 0;
  let previous = -1;
  let paused = false;
  let previousMacro = false;
  let lastScaleChange = 0;
  let average = 16.7;
  const scene = world.scene;
  const draw = (now: number) => {
    if (signal.aborted || stage.hidden || document.hidden) return;
    frame = requestAnimationFrame(draw);
    if (now - last < 14 && !dirty) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const reduced = tour?.reducedMotion() ?? motion.matches;
    if (paused !== reduced) {
      paused = reduced;
      redraw();
    }
    if (!reduced) clock += dt;
    const progress = tour ? tour.progress() : 0;
    const current = reduced ? Math.round(progress) : progress;
    const speed = reduced || previous < 0 ? 0 : Math.min(1, Math.abs(current - previous) * 8);
    if (current !== previous) redraw();
    previous = current;
    if (reduced) parallax.set(0, 0);
    else parallax.lerp(pointer, 1 - Math.exp(-4.2 * dt));
    const base = tour
      ? track(tour.stops, current, aspect, reduced ? 0 : clock, parallax)
      : entrance();
    const pose = (import.meta.env.DEV && freeView()) || room.pose(now, dt, base, reduced);
    if (reduced && !dirty && !room.moving) return;
    dirty = false;
    const macro = pose.macro === 1;
    if (macro !== previousMacro) {
      camera.layers.set(macro ? 1 : 0);
      renderer.shadowMap.needsUpdate = !macro;
      previousMacro = macro;
    }
    const focus = frameShot(camera, pose, aspect, aspect < 1.05);
    const press = !reduced && (room.entered || enterButton.matches(':hover, :focus-visible'));
    const hall = tour ? tour.stops.indexOf('home-crowd') : -1;
    const hush =
      hall < 0 ? 0 : 1 - THREE.MathUtils.smoothstep(Math.abs(current - hall), 0.12, 0.62);
    world.dim(1 - 0.8 * hush * (room.entered ? 0 : 1));
    world.tick(dt, reduced ? 0 : clock, reduced, controls.closet, controls.fan, press);
    if (macro) renderer.shadowMap.needsUpdate = false;
    if (!reduced && !dirty && ready) {
      average = THREE.MathUtils.lerp(average, dt * 1000, 0.07);
      if (now - lastScaleChange > 2000) {
        const next = THREE.MathUtils.clamp(
          ratio + (average > 26 ? -0.2 : average < 18 ? 0.1 : 0),
          Math.min(maxRatio, 0.8),
          maxRatio
        );
        if (Math.abs(next - ratio) > 0.01) {
          ratio = next;
          renderer.setDrawingBufferSize(viewportWidth, viewportHeight, ratio);
          average = 19;
        }
        lastScaleChange = now;
      }
    }
    lens.render(scene, focus, pose.aperture, pose.macro, speed, world.night);
    if (room.entered || !ui.targetLabelsRoot.hidden) room.updateLabels(now);
    if (macro && !root.hasAttribute('data-keyboard-ready')) root.dataset.keyboardReady = '';
    if (ready && !root.hasAttribute('data-room-revealed')) {
      root.dataset.roomRevealed = '';
      preview.hidden = true;
    }
  };
  const resume = () => {
    cancelAnimationFrame(frame);
    if (document.hidden || !ready) return;
    redraw();
    last = 0;
    frame = requestAnimationFrame(draw);
  };
  document.addEventListener('visibilitychange', resume, { signal });
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      fail();
    },
    { signal }
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      stage.hidden = false;
      delete status.dataset.roomStatusError;
      status.textContent = '';
      buttons.forEach((button) => {
        button.hidden = false;
      });
      if (ready && tour) root.dataset.roomTourReady = '';
      world.rebake();
      controls.update();
      renderer.shadowMap.needsUpdate = true;
      resume();
    },
    { signal }
  );

  world
    .load(lens.compile, redraw)
    .then(() => {
      if (signal.aborted) return;
      controls.update();
      room.prepare();
      ready = true;
      resume();
      status.textContent = '';
      buttons.forEach((button) => {
        button.disabled = false;
      });
      if (tour) root.dataset.roomTourReady = '';
      else enterButton.textContent = copy.enter;
      if (startWhenReady || tour?.entrySource())
        room.enter(source ?? tour?.entrySource() ?? enterButton);
      redraw();
    })
    .catch((error) => {
      if (signal.aborted) return;
      console.error('Room objects failed to load', error);
      fail();
    });
  return () => {
    ui.controller.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.remove();
    void lens.stop().then(() => {
      world.dispose();
      lens.dispose();
      renderer.dispose();
    });
  };
};
