import * as THREE from 'three';
import { bind } from './studio/bindings';
import { createWorld } from './studio/world';
import { createLens } from './studio/lens';
import { stir, type Point } from './studio/parts';
import type { Explore } from './studio/explore';
import type { Switches } from './studio/switches';
import { entrance, frameShot, shot } from './studio/shots';
import type { RoomFeed, Spin, SpinWords } from './studio/spin';
import type { Diorama } from './studio/diorama';
import type { Target } from './studio/turn';
import { roomPhaseForTokyoHour, tokyoTime } from './room-logic';

export type RoomTour = {
  target: () => Target;
  land: () => void;
  visit: (stop: number) => void;
  go: (href: string, away: boolean) => void;
  words: SpinWords;
  feed: RoomFeed;
  reducedMotion: () => boolean;
  ready: () => void;
  failed: () => void;
  restored: () => void;
};

const indoors = import('./studio/indoors');
indoors.catch(() => {});
const sharpenAfter = 4000;

type FreeView = { eye: Point; aim: Point; fov?: number };

const freeView = () => {
  const view = (window as Window & { roomView?: FreeView }).roomView;
  return view && shot(view.eye, view.aim, view.fov ?? 45, 0, 0, 0);
};

export const initRoom = (root: HTMLElement, enterWhenReady = false, tour?: RoomTour) => {
  const ui = bind(root);
  if (!ui) throw new Error('The room is missing part of its page');
  const { signal, stage, preview, copy, status, enterButton } = ui;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-room-enter]'));
  let controls: Switches | undefined;
  let room: Explore | undefined;
  let diorama: Diorama | undefined;
  let turning: Spin | undefined;
  const fail = () => {
    if (signal.aborted) return;
    status.dataset.roomStatusError = '';
    status.textContent = copy.failed;
    buttons.forEach((button) => {
      button.hidden = true;
    });
    tour?.failed();
    room?.exit();
    delete root.dataset.roomTourReady;
    delete root.dataset.roomRevealed;
    stage.hidden = true;
    preview.hidden = false;
  };
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    fail();
    throw error;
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
  const world = createWorld(renderer, mobile);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.015, 25);
  const lens = createLens(renderer, camera, mobile ? 2 : 4, world.dust);
  let dirty = true;
  const redraw = () => {
    dirty = true;
  };
  const evening = roomPhaseForTokyoHour(Number(tokyoTime().slice(0, 2))) === 'night';
  world.setLighting(evening, evening, evening, !evening);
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
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || room?.entered) return;
    pointer.set(
      (2 * event.clientX) / window.innerWidth - 1,
      (2 * event.clientY) / window.innerHeight - 1
    );
  };
  if (tour && !mobile) window.addEventListener('pointermove', onPointer, { signal });
  let opened = false;
  let ready = false;
  let startWhenReady = enterWhenReady;
  let source: HTMLElement | null = null;
  const enter = (from: HTMLElement | null) => {
    source = from;
    if (ready) room?.enter(source);
    else startWhenReady = true;
  };
  buttons.forEach((button) => button.addEventListener('click', () => enter(button), { signal }));

  const outOfView = ({ model, box }: Target) =>
    Boolean(model) && !root.hasAttribute('data-room-flying') && box.y + box.side < window.scrollY;
  let frame = 0;
  let clock = 0;
  let last = 0;
  let paused = false;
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
    if (turning && !turning.table.leaping && !room?.entered && !room?.moving) tour?.land();
    const target = tour?.target();
    const revealed = root.hasAttribute('data-room-revealed');
    let base = entrance();
    if (turning && target) {
      const busy = room?.entered || room?.moving || turning.table.leaping || world.arriving;
      if (revealed && !busy && outOfView(target)) return;
      turning.update(dt, target, reduced || !revealed, !room?.entered);
      base = turning.table.pose(target, dt, reduced, pointer, viewportWidth, viewportHeight);
      if (world.arriving || !turning.table.steady) stir();
      const waiting = target.model ? !turning.resting : !reduced || !turning.resting;
      if (waiting) redraw();
      if (target.model && !dirty && !busy) return;
    }
    const pose =
      (import.meta.env.DEV && freeView()) || (room?.pose(now, dt, base, reduced) ?? base);
    if (reduced && !dirty && !room?.moving && !world.arriving) return;
    dirty = false;
    const inside =
      pose.eye.y < 2.3 && Math.abs(pose.eye.x - 0.75) < 2.6 && Math.abs(pose.eye.z) < 1.9;
    diorama?.show(Boolean(pose.frame) && !(inside && (room?.entered || room?.moving)));
    const focus = frameShot(camera, pose, aspect, aspect < 1.05);
    const press =
      !reduced && Boolean(room?.entered || enterButton?.matches(':hover, :focus-visible'));
    world.tick(
      dt,
      reduced ? 0 : clock,
      reduced,
      controls?.closet ?? false,
      controls?.fan ?? true,
      press
    );
    diorama?.turn(turning?.table.yaw ?? 0);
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
    lens.render(scene, {
      focus,
      aperture: pose.aperture,
      night: world.night,
      seconds: clock,
      open: Number(diorama?.on ?? false)
    });
    room?.drawn();
    if (room?.entered || !ui.targetLabelsRoot.hidden) room?.updateLabels(now);
    const plain = root.dataset.roomPage === 'home' && !root.hasAttribute('data-room-live');
    if (!revealed && (ready || (turning && !plain))) {
      root.dataset.roomRevealed = '';
      preview.hidden = true;
    }
  };
  const resume = () => {
    cancelAnimationFrame(frame);
    if (document.hidden || !opened) return;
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
      tour?.restored();
      world.rebake();
      controls?.update();
      renderer.shadowMap.needsUpdate = true;
      resume();
    },
    { signal }
  );

  const show = () => {
    stage.replaceChildren(canvas);
    opened = true;
    resume();
  };
  const assemble = async () => {
    const { fitOut, switches, explore, createDiorama, spin } = await indoors;
    if (signal.aborted) return;
    controls = switches(ui, world, redraw);
    const explored = explore(ui, world, camera, renderer, controls, tour?.visit, redraw);
    room = explored;
    if (!tour) return world.assemble(fitOut, lens.compile, redraw);
    const spinning = spin({
      world,
      camera,
      canvas,
      locale: ui.locale,
      words: tour.words,
      mobile,
      signal,
      enabled: () => opened && !explored.entered,
      go: tour.go,
      touch: explored.touch,
      redraw,
      shade: () => {
        renderer.shadowMap.needsUpdate = true;
      }
    });
    await world.assemble(fitOut, lens.compile, redraw, async (part) => {
      diorama ??= await createDiorama(world, renderer, lens.compile);
      diorama.adopt(part);
      if (opened) return redraw();
      turning = spinning;
      show();
    });
    if (signal.aborted) return;
    void spinning.build(tour.feed, lens.compile);
  };
  const sharpenLater = () => {
    const sharpen = () => signal.aborted || void world.sharpen().then(redraw);
    const timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(sharpen);
      else sharpen();
    }, sharpenAfter);
    signal.addEventListener('abort', () => window.clearTimeout(timer));
  };
  assemble()
    .then(() => {
      if (signal.aborted || !room) return;
      sharpenLater();
      controls?.update();
      room.prepare();
      ready = true;
      if (!opened) show();
      status.textContent = '';
      buttons.forEach((button) => {
        button.disabled = false;
      });
      if (tour) root.dataset.roomTourReady = '';
      else if (enterButton) enterButton.textContent = copy.enter;
      tour?.ready();
      if (startWhenReady) room.enter(source);
      redraw();
    })
    .catch((error) => {
      if (signal.aborted) return;
      console.error('Room objects failed to load', error);
      fail();
    });
  return {
    enter,
    leave() {
      startWhenReady = false;
      room?.exit();
    },
    carry(pixels: number) {
      turning?.table.carry(pixels / viewportHeight);
      room?.carry(pixels / viewportHeight);
    },
    dispose() {
      ui.controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.remove();
      turning?.dispose();
      void lens.stop().then(() => {
        world.dispose();
        lens.dispose();
        renderer.dispose();
      });
    }
  };
};
export type RoomRuntime = ReturnType<typeof initRoom>;
