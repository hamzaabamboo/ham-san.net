import * as THREE from 'three';
import { createFraming } from './framing';
import { borrow, button, calm, chord, coarse, requireNode } from './stage';
import { playBrush, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';
import { watchZoom } from './zoom';

export type Motion = {
  down: THREE.Vector3;
  rate: THREE.Vector3;
  toward: THREE.Vector3;
};
export type Life = {
  over?: (at: THREE.Vector3) => boolean;
  touch?: (at: THREE.Vector3) => boolean;
  tick?: (dt: number, motion: Motion) => void;
  rest?: () => void;
};
export type Thing = {
  name: string;
  at: THREE.Vector3Tuple;
  toward: THREE.Vector3Tuple;
  size: [number, number];
  distance: number;
  turn?: number;
  weight: number;
  words?: { intro: string; touchIntro: string };
  life?: (object: THREE.Object3D, still: boolean) => Life;
};

const rising = 0.75;
const settling = 0.7;
const nearest = 0.34;
const farthest = 1.3;
const step = Math.PI / 4;
const tapReach = 0.02;
const lookEvery = 0.08;
const steer: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};
const landings = new WeakMap<THREE.Object3D, () => void>();
const { damp, clamp, lerp, smootherstep } = THREE.MathUtils;

const measure = (object: THREE.Object3D) => {
  const box = new THREE.Box3();
  const part = new THREE.Box3();
  const back = object.getWorldQuaternion(new THREE.Quaternion()).invert();
  const from = object.getWorldPosition(new THREE.Vector3()).negate();
  const level = new THREE.Matrix4().makeRotationFromQuaternion(back);
  level.multiply(new THREE.Matrix4().makeTranslation(from));
  object.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    box.union(
      part.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld).applyMatrix4(level)
    );
  });
  return box;
};

const poseOf = (object: THREE.Object3D) => {
  object.updateWorldMatrix(true, true);
  return {
    at: object.getWorldPosition(new THREE.Vector3()),
    turn: object.getWorldQuaternion(new THREE.Quaternion())
  };
};

export const hold = (context: PlayContext, thing: Thing): PlaySession => {
  const { camera, scene, controls, later, stats } = context;
  const copy = context.copy.hold;
  const object = requireNode(scene, thing.name);
  const still = calm(stats);
  const touchy = coarse();
  const start = poseOf(object);
  landings.get(object)?.();
  const home = poseOf(object);
  const box = measure(object);
  const middle = box.getCenter(new THREE.Vector3());
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const putBack = borrow(scene, [object]);
  const lamp = scene.getObjectByName('Rim light') as THREE.SpotLight | undefined;
  const lampHome = lamp && {
    at: lamp.position.clone(),
    aim: lamp.target.position.clone(),
    intensity: lamp.intensity
  };
  const framing = createFraming(context, {
    center: new THREE.Vector3(...thing.at),
    direction: new THREE.Vector3(...thing.toward),
    width: thing.size[0],
    height: thing.size[1],
    distance: thing.distance,
    aperture: 1.1,
    clear: true
  });
  const { forward, right, up, subject } = framing;
  const life = thing.life?.(object, still) ?? {};

  const upright = new THREE.Vector3(0, 1, 0);
  const facing = new THREE.Quaternion()
    .setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, forward.clone().negate()))
    .multiply(new THREE.Quaternion().setFromAxisAngle(upright, thing.turn ?? 0));
  const goal = start.turn.clone();
  const shown = start.turn.clone();
  const last = start.turn.clone();
  const change = new THREE.Quaternion();
  const spin = new THREE.Vector2();
  const nudge = new THREE.Vector2();
  const keys = new Set<string>();
  const spot = new THREE.Vector3();
  const lift = start.at.clone().add(middle.clone().applyQuaternion(start.turn));
  const pan = new THREE.Vector2();
  const panGoal = new THREE.Vector2();
  const eye = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const pressed = new THREE.Vector2();
  const point = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  raycaster.firstHitOnly = true;
  const sight = raycaster.ray;
  const motion: Motion = {
    down: new THREE.Vector3(),
    rate: new THREE.Vector3(),
    toward: new THREE.Vector3()
  };
  let raised = 0;
  let touched = false;
  let zoom = 1;
  let closer = 1;
  let sharp = thing.distance - half.z;
  let focus = sharp;
  let sinceLook = 1;
  let shade = 0;
  let clock = 0;
  let turning: THREE.Vector2 | undefined;
  let tapping = false;
  let pinched = false;
  let over = false;

  const pose = (at: THREE.Vector3, turn: THREE.Quaternion) => {
    object.quaternion.copy(turn);
    object.position.copy(middle).applyQuaternion(turn).negate().add(at);
  };
  const carry = (from: THREE.Vector3, to: THREE.Vector3, t: number) => {
    spot.set(
      lerp(from.x, to.x, smootherstep(t, 0, 0.7)),
      lerp(from.y, to.y, smootherstep(t, 0.15, 1)),
      lerp(from.z, to.z, smootherstep(t, 0.2, 1))
    );
    return spot;
  };
  const turnBy = (x: number, y: number) => {
    goal.premultiply(change.setFromAxisAngle(upright, x));
    goal.premultiply(change.setFromAxisAngle(right, y));
    goal.normalize();
  };
  const hitAt = (ndc: THREE.Vector2) => {
    raycaster.setFromCamera(ndc, camera);
    const [hit] = raycaster.intersectObject(object, true);
    return hit && object.worldToLocal(point.copy(hit.point));
  };
  const onScreen = (x: number, y: number) => {
    const tall = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * thing.distance;
    return [x * tall * camera.aspect, y * tall];
  };
  const keepNear = () => {
    const loose = clamp((1 - zoom) * 1.25, 0, 1);
    panGoal.x = clamp(panGoal.x, -half.x * loose, half.x * loose);
    panGoal.y = clamp(panGoal.y, -half.y * loose, half.y * loose);
  };
  const come = (factor: number, x = 0, y = 0) => {
    const next = clamp(zoom * factor, nearest, farthest);
    const [acrossBy, upBy] = onScreen(x, y);
    panGoal.x += (zoom - next) * acrossBy;
    panGoal.y += (zoom - next) * upBy;
    zoom = next;
    keepNear();
  };
  const unwatch = watchZoom({
    zoom: (factor, x, y) =>
      come(factor, (2 * x) / window.innerWidth - 1, 1 - (2 * y) / window.innerHeight),
    slide(x, y) {
      const [acrossBy, upBy] = onScreen((2 * x) / window.innerWidth, (2 * y) / window.innerHeight);
      panGoal.x -= acrossBy * zoom;
      panGoal.y += upBy * zoom;
      keepNear();
    },
    pinching(on) {
      pinched = on;
      turning = undefined;
      tapping = false;
    }
  });
  const letKeysGo = () => keys.clear();
  window.addEventListener('blur', letKeysGo);

  const control = (sign: string, label: string, act: () => void) => {
    const node = button(sign, act);
    node.setAttribute('aria-label', label);
    node.title = label;
    node.classList.add('room-play-sign');
    return node;
  };
  const push = (x: number, y: number) => () => {
    touched = true;
    nudge.x += x * step;
    nudge.y += y * step;
  };
  controls.append(
    control('←', copy.left, push(-1, 0)),
    control('→', copy.right, push(1, 0)),
    control('↑', copy.up, push(0, -1)),
    control('↓', copy.down, push(0, 1)),
    control('+', copy.closer, () => come(1 / 1.3)),
    control('−', copy.farther, () => come(1.3))
  );

  const steerBy = (dt: number) => {
    if (turning) return;
    for (const key of keys) {
      const [x, y] = steer[key];
      spin.x += x * 9 * dt;
      spin.y += y * 9 * dt;
    }
    const eased = still ? 1 : 1 - Math.exp(-7 * dt);
    turnBy(spin.x * dt + nudge.x * eased, spin.y * dt + nudge.y * eased);
    nudge.multiplyScalar(1 - eased);
    spin.multiplyScalar(Math.exp(-(still ? 12 : 1.9) * dt));
  };
  const feel = (dt: number) => {
    change.copy(last).invert().premultiply(shown);
    if (change.w < 0) change.set(-change.x, -change.y, -change.z, -change.w);
    last.copy(shown);
    motion.rate.set(change.x, change.y, change.z).multiplyScalar(2 / Math.max(dt, 0.004));
    change.copy(shown).invert();
    motion.rate.applyQuaternion(change);
    motion.down.set(0, -1, 0).applyQuaternion(change);
    motion.toward.copy(eye).sub(spot).normalize().applyQuaternion(change);
  };
  const sharpen = (dt: number) => {
    sinceLook += dt;
    if (sinceLook > lookEvery) {
      sinceLook = 0;
      sight.set(
        eye,
        point
          .copy(subject.center)
          .addScaledVector(right, pan.x)
          .addScaledVector(up, pan.y)
          .sub(eye)
          .normalize()
      );
      const [hit] = raycaster.intersectObject(object, true);
      if (hit) sharp = clamp(hit.distance, 0.05, 2);
    }
    focus = still || raised < 1 ? sharp : damp(focus, sharp, 9, dt);
  };
  const look = () => {
    const { lookAt } = framing.pose;
    aim.copy(lookAt).sub(subject.center).multiplyScalar(closer).add(subject.center);
    aim.addScaledVector(right, pan.x).addScaledVector(up, pan.y);
    eye.copy(aim).addScaledVector(forward, -thing.distance * closer);
    aim.copy(eye).addScaledVector(forward, focus);
  };
  if (lamp) {
    lamp.position
      .copy(subject.center)
      .addScaledVector(forward, -0.62)
      .addScaledVector(right, -0.42)
      .addScaledVector(up, 0.5);
    lamp.target.position.copy(subject.center);
    lamp.intensity = 0.45;
  }
  look();
  playBrush(0.18, 0.04);
  playTone(260, 0.12, 0.04, 0, 360);

  return {
    intro: touchy
      ? (thing.words?.touchIntro ?? copy.touchIntro)
      : (thing.words?.intro ?? copy.intro),
    eager: true,
    get cursor() {
      if (turning) return 'grabbing';
      return over ? 'pointer' : 'grab';
    },
    get pose() {
      const { fov, aperture } = framing.pose;
      return {
        position: eye,
        lookAt: aim,
        fov,
        aperture: (aperture ?? 1) * Math.min(1, 0.25 + 0.75 * closer),
        dim: shade
      };
    },
    update(dt) {
      framing.tick(dt);
      clock += dt;
      raised = still ? 1 : Math.min(1, raised + dt / rising);
      const eased = smootherstep(raised, 0, 1);
      if (raised < 1 && !touched) goal.slerpQuaternions(start.turn, facing, eased);
      else if (still && !touched) goal.copy(facing);
      else steerBy(dt);
      if (raised < 1 && !touched) shown.copy(goal);
      else shown.slerp(goal, still ? 1 : 1 - Math.exp((-26 / (1 + thing.weight)) * dt));
      carry(lift, subject.center, raised);
      if (!still) spot.y += Math.sin(clock * 1.6) * 0.0012 * eased;
      pose(spot, shown);
      closer = still ? zoom : damp(closer, zoom, 9, dt);
      pan.x = still ? panGoal.x : damp(pan.x, panGoal.x, 9, dt);
      pan.y = still ? panGoal.y : damp(pan.y, panGoal.y, 9, dt);
      look();
      sharpen(dt);
      feel(dt);
      life.tick?.(dt, motion);
      shade = damp(shade, 0.78 * raised, still ? 60 : 4, dt);
    },
    pointerDown(ndc) {
      if (pinched) return;
      touched = true;
      tapping = true;
      turning = ndc.clone();
      pressed.copy(ndc);
      spin.set(0, 0);
      nudge.set(0, 0);
    },
    pointerMove(ndc) {
      pointer.copy(ndc);
      if (!turning) {
        const at = !touchy && life.over && hitAt(ndc);
        over = Boolean(at && life.over?.(at));
        return;
      }
      if (tapping && pressed.distanceTo(ndc) < tapReach) return;
      tapping = false;
      const x = (ndc.x - turning.x) * camera.aspect * 2.3;
      const y = (turning.y - ndc.y) * 2.3;
      turnBy(x, y);
      spin.set(spin.x + (x * 60 - spin.x) * 0.35, spin.y + (y * 60 - spin.y) * 0.35);
      turning.copy(ndc);
    },
    pointerUp(ndc) {
      turning = undefined;
      if (!tapping) return;
      tapping = false;
      const at = life.touch && hitAt(ndc);
      if (at) life.touch?.(at);
    },
    keyDown(event) {
      if (chord(event)) return false;
      if (event.key === '+' || event.key === '=') come(1 / 1.12);
      else if (event.key === '-') come(1.12);
      else if (steer[event.key]) {
        touched = true;
        keys.add(event.key);
      } else return false;
      return true;
    },
    keyUp: (event) => keys.delete(event.key),
    probe: () => ({ raised, zoom, closer, turn: shown.toArray(), at: object.position.toArray() }),
    dispose() {
      unwatch();
      window.removeEventListener('blur', letKeysGo);
      framing.dispose();
      if (lamp && lampHome) {
        lamp.position.copy(lampHome.at);
        lamp.target.position.copy(lampHome.aim);
        lamp.intensity = lampHome.intensity;
      }
      const from = spot.clone();
      const turned = shown.clone();
      const shelf = home.at.clone().add(middle.clone().applyQuaternion(home.turn));
      let t = still ? 1 : 0;
      let landed = false;
      const land = () => {
        if (landed) return;
        landed = true;
        landings.delete(object);
        life.rest?.();
        putBack();
        object.updateWorldMatrix(true, true);
        playTone(180, 0.08, 0.05, 0, 95);
      };
      landings.set(object, land);
      later((dt) => {
        if (landed) return false;
        t = Math.min(1, t + dt / settling);
        carry(shelf, from, 1 - t);
        shown.slerpQuaternions(turned, home.turn, smootherstep(t, 0, 0.9));
        pose(spot, shown);
        feel(dt);
        life.tick?.(dt, motion);
        if (t === 1) land();
        return !landed;
      });
    }
  };
};
