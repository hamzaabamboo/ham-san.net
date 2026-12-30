import * as THREE from 'three';
import { bind } from './studio/bindings';
import { createWorld } from './studio/world';
import { createLens } from './studio/lens';
import { calmness } from './studio/calm';
import { stir, type Point } from './studio/parts';
import type { Explore } from './studio/explore';
import type { Switches } from './studio/switches';
import { entrance, frameShot, shot } from './studio/shots';
import type { Spin } from './studio/spin';
import type { SpinWords } from './studio/spin-types';
import type { RoomFeed } from './room-feed';
import type { Diorama } from './studio/diorama';
import { compass, type Target } from './studio/turn';
import { roomPhaseForTokyoHour, tokyoTime } from './room-logic';

export type RoomTour = {
  target: () => Target;
  land: () => void;
  visit: (stop: number) => void;
  go: (href: string, away: boolean) => void;
  words: SpinWords;
  names: Record<string, string>;
  feed: RoomFeed;
  reducedMotion: () => boolean;
  ready: () => void;
  failed: () => void;
  restored: () => void;
};

const indoors = import('./studio/indoors');
indoors.catch(() => {});
const easyAfter = 400;
const idleAfter = 25000;
const sharpenAfter = 2600;
const quiet = { unseen: 900, rehearsal: 350, switches: 500, sharper: 1200 };
const angles = [40, 100, 164, 230, 308];

type FreeView = { eye: Point; aim: Point; fov?: number };

const freeView = () => {
  const view = (window as Window & { roomView?: FreeView }).roomView;
  return view && shot(view.eye, view.aim, view.fov ?? 45, 0, 0, 0);
};

export const initRoom = (root: HTMLElement, context: WebGL2RenderingContext, tour: RoomTour) => {
  const ui = bind(root);
  if (!ui) throw new Error('The room is missing part of its page');
  const { signal, stage, copy, status } = ui;
  let controls: Switches | undefined;
  let room: Explore | undefined;
  let diorama: Diorama | undefined;
  let turning: Spin | undefined;
  let startWhenReady = false;
  const fail = () => {
    if (signal.aborted) return;
    startWhenReady = false;
    status.dataset.roomStatusError = '';
    status.textContent = copy.failed;
    tour.failed();
    room?.exit();
    ui.targetLabelsRoot.hidden = true;
    delete root.dataset.roomTourReady;
    delete root.dataset.roomRevealed;
    stage.hidden = true;
  };
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: context.canvas, context });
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
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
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
    const nextAspect = viewportWidth / viewportHeight;
    if (aspect < 1.05 !== nextAspect < 1.05) renderer.shadowMap.needsUpdate = true;
    aspect = camera.aspect = nextAspect;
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
  if (!mobile) window.addEventListener('pointermove', onPointer, { signal });
  let opened = false;
  let ready = false;
  let completeRoom = () => {};
  let explored = false;
  let source: HTMLElement | null = null;
  const enter = (from: HTMLElement | null) => {
    source = from;
    if (ready) room?.enter(source);
    else startWhenReady = true;
  };

  const outOfView = ({ model, box, fixed }: Target) =>
    Boolean(model) &&
    !fixed &&
    !root.hasAttribute('data-room-flying') &&
    box.y + box.side < window.scrollY;
  let frame = 0;
  let clock = 0;
  let last = 0;
  let paused = false;
  let lastScaleChange = 0;
  let average = 16.7;
  const scene = world.scene;
  const calm = calmness(signal);
  let sharp = false;
  const sharpen = () => {
    sharp = true;
    void world.sharpen().then(redraw);
  };
  const sharpenLater = () =>
    window.setTimeout(() => calm.after(quiet.sharper, sharpen), sharpenAfter);
  let touchedAt = 0;
  const touched = () => {
    touchedAt = performance.now();
  };
  for (const type of ['pointermove', 'pointerdown', 'scroll', 'keydown'])
    window.addEventListener(type, touched, { passive: true, signal });
  const lazy = (now: number) =>
    Boolean(turning?.table.steady) &&
    !room?.entered &&
    !room?.moving &&
    !world.arriving &&
    !world.settling &&
    now - touchedAt > (mobile ? easyAfter : idleAfter);
  const draw = (now: number) => {
    if (signal.aborted || stage.hidden || document.hidden) return;
    frame = requestAnimationFrame(draw);
    const slow = lazy(now);
    if (now - last < (slow ? 30 : 14) && !(dirty && !slow)) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const reduced = tour.reducedMotion() ?? motion.matches;
    if (paused !== reduced) {
      paused = reduced;
      redraw();
    }
    if (!reduced) clock += dt;
    const settled = turning && !turning.table.leaping && turning.table.page === tour.target().page;
    if (settled && !room?.entered && !room?.moving) tour.land();
    const target = tour.target();
    const revealed = root.hasAttribute('data-room-revealed');
    let base = entrance();
    if (turning && target) {
      const busy =
        room?.entered ||
        room?.moving ||
        room?.settling ||
        turning.table.leaping ||
        world.arriving ||
        world.settling;
      if (revealed && !busy && outOfView(target)) return;
      turning.update(dt, target, reduced || !revealed, !room?.entered, Boolean(room?.playing));
      base = turning.table.pose(target, dt, reduced, pointer, viewportWidth, viewportHeight);
      if (world.arriving || !turning.table.steady) stir();
      if (turning.table.travelling || room?.moving) calm.moved();
      if (root.hasAttribute('data-room-leaping') !== turning.table.leaping)
        root.toggleAttribute('data-room-leaping', turning.table.leaping);
      const waiting = target.model ? !turning.resting : !reduced || !turning.resting;
      if (waiting) redraw();
      if (target.model && !dirty && !busy) return;
    }
    const pose =
      ((import.meta.env.DEV || import.meta.env.PUBLIC_ROOM_FREE_VIEW) && freeView()) ||
      (room?.pose(now, dt, base, reduced) ?? base);
    const changing = room?.moving || room?.settling || world.arriving || world.settling;
    if (reduced && !dirty && !changing) return;
    if (reduced && !room?.entered) renderer.shadowMap.needsUpdate = true;
    dirty = false;
    const inside =
      pose.eye.y < 2.3 && Math.abs(pose.eye.x - 0.75) < 2.6 && Math.abs(pose.eye.z) < 1.9;
    diorama?.show(Boolean(pose.frame) && !(inside && (room?.entered || room?.moving)));
    const focus = frameShot(camera, pose, aspect, aspect < 1.05);
    turning?.alignView(!room?.entered);
    const press = !reduced && Boolean(room?.entered);
    world.tick(
      dt,
      reduced ? 0 : clock,
      reduced,
      controls?.closet ?? false,
      controls?.fan ?? true,
      press
    );
    diorama?.turn(turning?.table.yaw ?? 0, camera.position, turning?.hush);
    if (!reduced && !dirty && ready && !slow) {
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
      dim: pose.dim,
      night: world.night,
      seconds: clock,
      open: Number(diorama?.on ?? false)
    });
    if (room?.entered && !explored) {
      explored = true;
      completeRoom();
      sharpenLater();
    }
    room?.drawn();
    if (room?.entered || !ui.targetLabelsRoot.hidden) room?.updateLabels(now);
    const plain = root.dataset.roomPage === 'home' && !root.hasAttribute('data-room-live');
    if (!revealed && (ready || (turning && !plain))) {
      root.dataset.roomRevealed = '';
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
  const loss = renderer.getContext().getExtension('WEBGL_lose_context');
  let parked = false;
  const wake = () => {
    if (!parked || document.hidden || !renderer.getContext().isContextLost()) return;
    window.setTimeout(() => loss?.restoreContext());
  };
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      if (parked) wake();
      else fail();
    },
    { signal }
  );
  window.addEventListener(
    'pagehide',
    ({ persisted }) => {
      if (!persisted || !loss) return;
      parked = true;
      cancelAnimationFrame(frame);
      loss.loseContext();
    },
    { signal }
  );
  window.addEventListener('pageshow', ({ persisted }) => persisted && wake(), { signal });
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      parked = false;
      stage.hidden = false;
      delete status.dataset.roomStatusError;
      status.textContent = '';
      if (ready) root.dataset.roomTourReady = '';
      tour.restored();
      world.rebake();
      if (sharp) sharpen();
      controls?.update();
      renderer.shadowMap.needsUpdate = true;
      resume();
    },
    { signal }
  );

  const rehearse = (rest = angles, preview = camera.clone()) => {
    const [yaw, ...others] = rest;
    if (yaw === undefined) return;
    calm.after(quiet.rehearsal, () => {
      if (room?.entered) return;
      const { out } = compass(yaw, 30);
      preview.position
        .copy(out)
        .multiplyScalar(14)
        .add(new THREE.Vector3(0.75, 0.9, 0));
      preview.lookAt(0.75, 0.9, 0);
      preview.updateMatrixWorld();
      diorama?.turn(THREE.MathUtils.degToRad(yaw), preview.position);
      lens.prime(scene, preview);
      redraw();
      window.setTimeout(() => rehearse(others, preview), 90);
    });
  };

  const show = () => {
    stage.replaceChildren(canvas);
    opened = true;
    resume();
  };
  const assemble = async () => {
    const { fitOut, switches, explore, createDiorama, spin } = await indoors;
    if (signal.aborted) return;
    controls = switches(ui, world, redraw);
    const touchStop = (stop: number) => {
      turning?.table.call();
      tour.visit(stop);
    };
    const walked = explore(ui, world, camera, renderer, controls, touchStop, redraw, () =>
      furnish()
    );
    room = walked;
    const spinning = spin({
      root,
      world,
      camera,
      canvas,
      locale: ui.locale,
      words: tour.words,
      names: tour.names,
      mobile,
      signal,
      enabled: () => opened && !walked.entered,
      go: tour.go,
      touch: walked.touch,
      redraw,
      shade: () => {
        renderer.shadowMap.needsUpdate = true;
      }
    });
    const stages = {
      compile: lens.compile,
      async adopt(part: THREE.Object3D) {
        diorama ??= await createDiorama(world, renderer, lens.compile);
        diorama.show(true);
        diorama.adopt(part);
      },
      pictured: () => document.documentElement.dataset.flow === 'hero',
      opened() {
        redraw();
        if (opened) return;
        turning = spinning;
        show();
      }
    };
    const built = world.assemble(fitOut, stages);
    let soft: Promise<void> | undefined;
    const furnish = () => {
      soft ??= Promise.all([built, tour.feed.soft])
        .then(() => (signal.aborted ? undefined : world.bringSoftThings(stages)))
        .catch((error: unknown) => {
          soft = undefined;
          throw error;
        });
      return soft;
    };
    void furnish().catch((error: unknown) => {
      if (!signal.aborted) console.error('Soft items did not load', error);
    });
    await built;
    if (signal.aborted) return;
    let finishing: Promise<void> | undefined;
    completeRoom = () => {
      finishing ??= world.finish(stages).then(() => {
        rehearse();
        calm.after(quiet.switches, () => world.prepareSwitches());
      });
    };
    void spinning.build(tour.feed, lens.compile).then(() => {
      calm.after(quiet.unseen, completeRoom);
    });
  };
  assemble()
    .then(() => {
      if (signal.aborted || !room) return;
      controls?.update();
      room.prepare();
      ready = true;
      if (!opened) show();
      status.textContent = '';
      root.dataset.roomTourReady = '';
      tour.ready();
      if (startWhenReady && !document.querySelector('dialog[open]')) room.enter(source);
      startWhenReady = false;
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
      redraw();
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
