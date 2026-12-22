import * as THREE from 'three';
import type { Point } from './parts';
import { keyCenter, keyPitch } from './keyboard';

export type Shot = {
  eye: THREE.Vector3;
  aim: THREE.Vector3;
  roll: number;
  fov: number;
  aperture: number;
  macro: number;
  offset: number;
};

export const shot = (
  eye: Point,
  aim: Point,
  fov: number,
  roll = 0,
  aperture = 0.6,
  offset = 0.178
): Shot => ({
  eye: new THREE.Vector3(...eye),
  aim: new THREE.Vector3(...aim),
  roll,
  fov,
  aperture,
  macro: 0,
  offset
});

export const opening = (aspect: number, time: number, pointer: THREE.Vector2) => {
  const portrait = aspect < 1.05;
  const distance =
    (portrait ? Math.max(3.4, 3.77 / aspect) : Math.max(2.72, 5.4 / aspect)) * keyPitch;
  const result = shot(
    [1.04, 1.04 - pointer.y * 0.09, 0.44 - 0.09 * pointer.x - 0.045 * Math.sin(time * 0.49)],
    keyCenter.toArray(),
    31,
    0,
    1,
    0.19
  );
  result.aim.y += 0.38 * keyPitch;
  result.eye.setLength(distance).add(result.aim);
  result.macro = 1;
  return result;
};

export const entrance = () => shot([-1.06, 1.47, 1.38], [0.55, 1, -0.91], 65, 0, 0, 0);

type Stop = Shot & { retreat: number };
const lens = 45;
const stop = (eye: Point, aim: Point, retreat: number, aperture?: number, fov = lens): Stop => ({
  ...shot(eye, aim, fov, 0, aperture),
  retreat
});

const stops: Record<string, Stop> = {
  'home-work': stop([-0.3, 1.32, -0.5], [-1.5, 0.98, -0.82], 0.35),
  'home-builds': stop([-0.79, 1.17, -0.84], [-1.66, 1.155, -0.84], 0.75),
  'home-practice': stop([0.8, 1.47, -0.42], [0.795, 1.44, -1.72], 0.7),
  'home-notes': stop([1.68, 0.7, -0.38], [1.95, 0.37, -0.745], 0.6, 0.8),
  'home-crowd': stop([2.02, 1.42, 1.1], [3.21, 1.34, 1.14], 0.7),
  'home-photos': stop([0.6, 0.905, 1.24], [0.41, 0.775, 1.67], 0.6, 1, 36),
  'home-outro': stop([-1.02, 1.5, 1.36], [1.35, 1.05, -0.61], 0, 0.2, 60)
};

const heading = ({ eye, aim }: Shot) => {
  const way = aim.clone().sub(eye);
  const reach = way.length();
  return { way: way.divideScalar(reach), reach };
};

type Heading = ReturnType<typeof heading>;

const sweepBetween = (a: Heading, b: Heading) => {
  const sweep = Math.atan2(b.way.x, -b.way.z) - Math.atan2(a.way.x, -a.way.z);
  return THREE.MathUtils.euclideanModulo(sweep + Math.PI, Math.PI * 2) - Math.PI;
};

const turned = (a: Heading, b: Heading, turn: number) => {
  const { lerp } = THREE.MathUtils;
  const pitch = lerp(Math.asin(a.way.y), Math.asin(b.way.y), turn);
  const yaw = Math.atan2(a.way.x, -a.way.z) + sweepBetween(a, b) * turn;
  return new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  ).multiplyScalar(lerp(a.reach, b.reach, turn));
};

export const effort = (from: Shot, to: Shot) =>
  from.eye.distanceTo(to.eye) + Math.abs(sweepBetween(heading(from), heading(to))) * 0.7;

const curve = new THREE.CubicBezierCurve3();

const walk = (from: Shot, to: Stop, t: number): Shot => {
  const { smootherstep, lerp } = THREE.MathUtils;
  const a = heading(from);
  const b = heading(to);
  const leave = 'retreat' in from ? (from as Stop).retreat : 0.3;
  curve.v0.copy(from.eye);
  curve.v1.copy(from.eye).addScaledVector(a.way, -leave);
  curve.v2.copy(to.eye).addScaledVector(b.way, -to.retreat);
  curve.v3.copy(to.eye);
  const cruise = Math.max(1.3, from.eye.y, to.eye.y);
  for (const point of [curve.v1, curve.v2]) point.y = lerp(point.y, cruise, 0.7);
  const eye = curve.getPoint(smootherstep(t, 0, 1), new THREE.Vector3());

  const aim = turned(a, b, smootherstep(t, 0.14, 0.86)).add(eye);
  const calm = 1 - Math.sin(Math.PI * t);
  return {
    eye,
    aim,
    roll: 0,
    fov: lerp(from.fov, to.fov, smootherstep(t, 0, 1)),
    aperture: lerp(from.aperture, to.aperture, t) * (0.12 + 0.88 * calm),
    macro: lerp(from.macro, to.macro, smootherstep(t, 0, 0.5)),
    offset: lerp(from.offset, to.offset, smootherstep(t, 0, 1))
  };
};

export const mixShot = (a: Shot, b: Shot, t: number): Shot => {
  const blend = (from: number, to: number) => THREE.MathUtils.lerp(from, to, t);
  const eye = a.eye.clone().lerp(b.eye, t);
  return {
    eye,
    aim: turned(heading(a), heading(b), t).add(eye),
    roll: blend(a.roll, b.roll),
    fov: blend(a.fov, b.fov),
    aperture: blend(a.aperture, b.aperture),
    macro: blend(a.macro, b.macro),
    offset: blend(a.offset, b.offset)
  };
};

export const track = (
  chapters: string[],
  progress: number,
  aspect: number,
  time: number,
  pointer: THREE.Vector2
) => {
  const index = Math.min(chapters.length - 2, Math.floor(progress));
  const to = stops[chapters[index + 1]];
  const from = index <= 0 ? opening(aspect, time, pointer) : stops[chapters[index]];
  if (!from || !to) return entrance();
  const t = progress - index;
  const view = t <= 0 ? mixShot(from, from, 0) : walk(from, to, t);
  const depth = view.eye.distanceTo(view.aim);
  const lean = Math.min(0.022, depth * 0.016) * (1 - view.macro);
  const { way } = heading(view);
  view.eye.x += -way.z * pointer.x * lean;
  view.eye.z += way.x * pointer.x * lean;
  view.eye.y += pointer.y * lean * 0.6;
  return view;
};

export const frameShot = (
  camera: THREE.PerspectiveCamera,
  view: Shot,
  aspect: number,
  portrait: boolean
) => {
  camera.position.copy(view.eye);
  camera.lookAt(view.aim);
  camera.rotateZ(view.roll);
  const closeness = view.macro;
  const offset = view.offset;
  const shift = portrait ? 0.215 * Math.min(1, offset / 0.07) : 0.015 * closeness;
  const width = portrait ? -0.028 * closeness : -offset;
  const lens =
    portrait && offset > 0
      ? Math.min(85, view.fov + Math.max(0, 1 - aspect) * 58 * (1 - closeness))
      : view.fov;
  camera.fov = lens;
  camera.near = THREE.MathUtils.lerp(0.024, 0.0012, closeness);
  camera.setViewOffset(aspect, 1, width * aspect, shift, aspect, 1);
  camera.updateMatrixWorld();
  return view.eye.distanceTo(view.aim) - 0.125 * keyPitch * closeness;
};
