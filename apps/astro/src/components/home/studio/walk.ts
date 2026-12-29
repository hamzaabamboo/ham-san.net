import * as THREE from 'three';
import type { Bindings } from './bindings';
import type { World } from './world';
import type { Point } from './parts';
import type { bindTargets } from './targets';
import type { TargetId } from './bindings';
import type { PlaySession } from '../room-play';
import { balconyDoor } from './door';
import { entrance } from './shots';
import { clearAt, girth, wayTo, type Spot } from './ways';

type Actions = {
  enabled: () => boolean;
  free: () => boolean;
  play: () => PlaySession | undefined;
  select: (id: TargetId) => void;
  escape: () => void;
  seated: () => boolean;
  rise: (toward: Spot) => void;
};

export const bindWalk = (
  ui: Bindings,
  world: World,
  canvas: HTMLCanvasElement,
  targets: ReturnType<typeof bindTargets>,
  actions: Actions,
  redraw: () => void
) => {
  const { root, signal, hint, copy } = ui;
  const view = entrance();
  const keys = new Set<string>();
  const axis = new THREE.Vector3();
  let yaw = 0;
  let pitch = 0;
  let route: Spot[] = [];
  let pressed: { id: number; x: number; y: number; dragging: boolean } | undefined;
  let hover: PointerEvent | undefined;
  let lastCheck = 0;
  const door = balconyDoor(world.room);
  const coarse = window.matchMedia('(pointer: coarse)');
  const locked = () => document.pointerLockElement === canvas;
  let freeing = false;
  const free = () => {
    if (!locked()) return;
    freeing = true;
    document.exitPointerLock();
  };
  const halt = () => {
    pressed = undefined;
    keys.clear();
    world.keyboard.held.clear();
    route = [];
  };
  const release = () => {
    free();
    halt();
  };
  const visit = (eye: Point, aim: Point) => {
    view.eye.set(...eye);
    view.aim.set(...aim);
    axis.subVectors(view.aim, view.eye).normalize();
    yaw = Math.atan2(-axis.x, -axis.z);
    pitch = Math.asin(axis.y);
  };
  const reset = () => visit(world.navigation.entry, world.navigation.lookAt);
  const denied = () => {
    root.dataset.roomPointerLock = 'denied';
    canvas.style.cursor = 'grab';
    if (actions.enabled()) {
      hint.textContent = copy.controls;
      hint.hidden = false;
    }
  };
  const lock = () => {
    if (coarse.matches || locked() || !canvas.requestPointerLock) return;
    try {
      canvas.requestPointerLock()?.catch(denied);
    } catch {
      denied();
    }
  };
  const orient = (dx: number, dy: number) => {
    yaw -= dx;
    pitch = THREE.MathUtils.clamp(pitch - dy, -1.32, 1.32);
    axis.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    view.aim.copy(view.eye).addScaledVector(axis, 2);
    redraw();
  };
  const { colliders } = world.navigation;
  const [doorway, open] = [true, false].map((shut) =>
    colliders.filter(({ id }) => (id === 'balcony-door') === shut)
  );
  const solids = () => (door.passable ? open : colliders);
  const move = (x: number, z: number) => {
    const { bounds } = world.navigation;
    const walls = solids();
    const nextX = THREE.MathUtils.clamp(view.eye.x + x, bounds.minX + girth, bounds.maxX - girth);
    const nextZ = THREE.MathUtils.clamp(view.eye.z + z, bounds.minZ + girth, bounds.maxZ - girth);
    const { x: beforeX, z: beforeZ } = view.eye;
    if (clearAt(walls, nextX, view.eye.z)) view.eye.x = nextX;
    if (clearAt(walls, view.eye.x, nextZ)) view.eye.z = nextZ;
    if (Math.hypot(view.eye.x - beforeX, view.eye.z - beforeZ) < 0.001) route = [];
    orient(0, 0);
  };
  const standAt = ({ x, z }: Spot) => {
    view.eye.set(x, world.navigation.entry[1], z);
    orient(0, 0);
  };
  const head = (point: THREE.Vector3 | null) => {
    if (!point) return;
    if (actions.seated()) actions.rise(point);
    route = wayTo(world.navigation.bounds, solids(), view.eye, { x: point.x, z: point.z });
  };
  const ndc = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return new THREE.Vector2(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height
    );
  };
  const pressesControl = ({ key, target }: KeyboardEvent) =>
    target instanceof Element &&
    ((key === 'Enter' && target.closest('a, button')) || (key === ' ' && target.closest('button')));
  const onKey = (event: KeyboardEvent, down: boolean) => {
    if (!root.hasAttribute('data-room-entered') || event.defaultPrevented) return;
    if (root.querySelector('dialog[open]')) return;
    if (event.key === 'Escape' && down) {
      event.preventDefault();
      if (!event.repeat) actions.escape();
      return;
    }
    if (event.key === 'Tab' && down) free();
    if (pressesControl(event)) return;
    const play = actions.play();
    if (play) {
      if (root.dataset.roomPlay === 'typing') {
        const held = world.keyboard.held;
        if (down) held.add(event.code);
        else held.delete(event.code);
      }
      if (down ? play.keyDown(event) : play.keyUp(event)) event.preventDefault();
      return;
    }
    if (!actions.enabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key))
      return;
    event.preventDefault();
    if (down) {
      if (event.repeat && actions.seated()) return;
      keys.add(key);
      route = [];
    } else keys.delete(key);
  };
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      const play = actions.play();
      if (play) {
        canvas.setPointerCapture(event.pointerId);
        play.pointerDown(ndc(event));
        return;
      }
      if (!actions.free()) return;
      if (locked()) {
        const id = targets.targetAt(0, 0);
        if (id) actions.select(id);
        else targets.poke();
        return;
      }
      pressed = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
      canvas.setPointerCapture(event.pointerId);
      if (event.pointerType === 'mouse' && !targets.targetFromPointer(event) && !targets.pokable)
        lock();
      canvas.style.cursor = 'grabbing';
    },
    { signal }
  );
  canvas.addEventListener(
    'pointermove',
    (event) => {
      const play = actions.play();
      if (play) return play.pointerMove(ndc(event));
      if (!actions.enabled()) return;
      if (locked()) return orient(event.movementX * 0.0025, event.movementY * 0.002);
      if (!pressed || pressed.id !== event.pointerId) {
        hover = event;
        return;
      }
      const dx = event.clientX - pressed.x;
      const dy = event.clientY - pressed.y;
      if (!pressed.dragging && Math.hypot(dx, dy) < 4) return;
      pressed.dragging = true;
      pressed.x = event.clientX;
      pressed.y = event.clientY;
      orient(dx * 0.004, dy * 0.003);
    },
    { signal }
  );
  const end = (event: PointerEvent) => {
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    const play = actions.play();
    if (play) return play.pointerUp(ndc(event));
    if (locked() || pressed?.id !== event.pointerId) return;
    const tap = !pressed.dragging && event.type !== 'pointercancel';
    pressed = undefined;
    canvas.style.cursor = 'grab';
    if (!tap || !actions.free()) return;
    const id = targets.targetFromPointer(event);
    if (id) actions.select(id);
    else if (targets.poke()) return;
    else if (event.pointerType === 'touch' || coarse.matches)
      head(targets.floorPointFromPointer(event));
  };
  canvas.addEventListener('pointerup', end, { signal });
  canvas.addEventListener('pointercancel', end, { signal });
  document.addEventListener(
    'pointerlockchange',
    () => {
      pressed = undefined;
      const escaped = !locked() && !freeing && root.hasAttribute('data-room-entered');
      freeing = false;
      if (locked()) root.dataset.roomPointerLock = 'locked';
      else delete root.dataset.roomPointerLock;
      if (escaped) window.setTimeout(() => document.hasFocus() && actions.escape(), 60);
      canvas.style.cursor = locked() || actions.play() ? 'none' : 'grab';
    },
    { signal }
  );
  document.addEventListener('pointerlockerror', denied, { signal });
  window.addEventListener('keydown', (event) => onKey(event, true), { signal });
  window.addEventListener('keyup', (event) => onKey(event, false), { signal });
  window.addEventListener('blur', release, { signal });
  signal.addEventListener('abort', release);
  const held = (key: string) => Number(keys.has(key));
  return {
    reset,
    visit,
    standAt,
    solids,
    halt,
    ahead: (reach: number): Spot => ({
      x: view.eye.x - Math.sin(yaw) * reach,
      z: view.eye.z - Math.cos(yaw) * reach
    }),
    get yaw() {
      return yaw;
    },
    view,
    inDoorway: () => !clearAt(doorway, view.eye.x, view.eye.z),
    lock,
    release,
    tick(now: number, dt: number) {
      if (!actions.enabled()) return;
      const horizontal = held('arrowright') - held('arrowleft');
      const vertical = held('arrowdown') - held('arrowup');
      if (horizontal || vertical) orient(horizontal * dt * 1.6, vertical * dt * 1.2);
      const across = held('d') - held('a');
      const ahead = held('w') - held('s');
      if (across || ahead) {
        const x = Math.cos(yaw) * across - Math.sin(yaw) * ahead;
        const z = -Math.sin(yaw) * across - Math.cos(yaw) * ahead;
        const long = Math.hypot(across, ahead);
        if (actions.seated())
          return actions.rise({ x: view.eye.x + x / long, z: view.eye.z + z / long });
        const distance = (dt * 2.05) / long;
        move(x * distance, z * distance);
      } else if (route.length) {
        const x = route[0].x - view.eye.x;
        const z = route[0].z - view.eye.z;
        const length = Math.hypot(x, z);
        if (length < 0.055) route.shift();
        else {
          const scale = Math.min(1, (dt * 2.4) / length);
          move(x * scale, z * scale);
        }
      }
      if (locked() && now - lastCheck > 95) {
        lastCheck = now;
        targets.setHint(targets.targetAt(0, 0));
      } else if (!locked() && hover) {
        const id = targets.targetFromPointer(hover);
        targets.setHint(id);
        canvas.style.cursor = id || targets.pokable ? 'pointer' : 'grab';
        hover = undefined;
      }
    }
  };
};
