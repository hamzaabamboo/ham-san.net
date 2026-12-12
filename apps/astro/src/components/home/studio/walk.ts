import * as THREE from 'three';
import type { Bindings } from './bindings';
import type { World } from './world';
import type { bindTargets } from './targets';
import type { TargetId } from './bindings';
import type { PlaySession } from '../room-play';
import { entrance } from './shots';

type Actions = {
  enabled: () => boolean;
  play: () => PlaySession | undefined;
  select: (id: TargetId) => void;
  escape: () => void;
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
  let goal: THREE.Vector3 | null = null;
  let pressed: { id: number; x: number; y: number; dragging: boolean } | undefined;
  let hover: PointerEvent | undefined;
  let lastCheck = 0;
  const coarse = window.matchMedia('(pointer: coarse)');
  const locked = () => document.pointerLockElement === canvas;
  const release = () => {
    if (locked()) document.exitPointerLock();
    pressed = undefined;
    keys.clear();
    world.keyboard.held.clear();
    goal = null;
  };
  const reset = () => {
    const { entry, lookAt } = world.navigation;
    view.eye.set(...entry);
    view.aim.set(...lookAt);
    axis.subVectors(view.aim, view.eye).normalize();
    yaw = Math.atan2(-axis.x, -axis.z);
    pitch = Math.asin(axis.y);
  };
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
  const move = (x: number, z: number) => {
    const { bounds, colliders } = world.navigation;
    const radius = 0.2;
    const blocked = (a: number, b: number) =>
      colliders.some(
        (rect) =>
          a > rect.minX - radius &&
          a < rect.maxX + radius &&
          b > rect.minZ - radius &&
          b < rect.maxZ + radius
      );
    const nextX = THREE.MathUtils.clamp(view.eye.x + x, bounds.minX + radius, bounds.maxX - radius);
    const nextZ = THREE.MathUtils.clamp(view.eye.z + z, bounds.minZ + radius, bounds.maxZ - radius);
    const before = view.eye.clone();
    if (!blocked(nextX, view.eye.z)) view.eye.x = nextX;
    if (!blocked(view.eye.x, nextZ)) view.eye.z = nextZ;
    if (before.distanceToSquared(view.eye) < 0.000001) goal = null;
    orient(0, 0);
  };
  const ndc = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return new THREE.Vector2(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height
    );
  };
  const onKey = (event: KeyboardEvent, down: boolean) => {
    if (!root.hasAttribute('data-room-entered')) return;
    if (event.key === 'Escape' && down) {
      event.preventDefault();
      actions.escape();
      return;
    }
    const play = actions.play();
    if (play) {
      if (root.dataset.roomPlay === 'typing') {
        const held = world.keyboard.held;
        const key = event.key.toUpperCase();
        if (down) held.add(key);
        else held.delete(key);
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
      keys.add(key);
      goal = null;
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
      if (!actions.enabled()) return;
      if (locked()) {
        const id = targets.targetAt(0, 0);
        if (id) actions.select(id);
        return;
      }
      pressed = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
      canvas.setPointerCapture(event.pointerId);
      if (event.pointerType === 'mouse' && !targets.targetFromPointer(event)) lock();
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
    if (!tap || !actions.enabled()) return;
    const id = targets.targetFromPointer(event);
    if (id) actions.select(id);
    else if (event.pointerType === 'touch' || coarse.matches)
      goal = targets.floorPointFromPointer(event);
  };
  canvas.addEventListener('pointerup', end, { signal });
  canvas.addEventListener('pointercancel', end, { signal });
  document.addEventListener(
    'pointerlockchange',
    () => {
      pressed = undefined;
      if (locked()) root.dataset.roomPointerLock = 'locked';
      else delete root.dataset.roomPointerLock;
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
    view,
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
        const distance = (dt * 2.05) / Math.hypot(across, ahead);
        move(
          (Math.cos(yaw) * across - Math.sin(yaw) * ahead) * distance,
          (-Math.sin(yaw) * across - Math.cos(yaw) * ahead) * distance
        );
      } else if (goal) {
        const x = goal.x - view.eye.x;
        const z = goal.z - view.eye.z;
        const length = Math.hypot(x, z);
        if (length < 0.055) goal = null;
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
        canvas.style.cursor = id ? 'pointer' : 'grab';
        hover = undefined;
      }
    }
  };
};
