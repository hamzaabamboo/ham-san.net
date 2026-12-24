import * as THREE from 'three';
import type { Point } from './parts';

export type Frame = {
  aspect: number;
  fov: number;
  near: number;
  far: number;
  x: number;
  y: number;
};

export type Shot = {
  eye: THREE.Vector3;
  aim: THREE.Vector3;
  roll: number;
  fov: number;
  aperture: number;
  offset: number;
  dim?: number;
  frame?: Frame;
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
  offset
});

export const entrance = () => shot([-1.06, 1.47, 1.38], [0.55, 1, -0.91], 65, 0, 0, 0);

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

export const mixShot = (a: Shot, b: Shot, t: number): Shot => {
  const blend = (from: number, to: number) => THREE.MathUtils.lerp(from, to, t);
  const eye = a.eye.clone().lerp(b.eye, t);
  const { aspect } = a.frame ?? b.frame ?? { aspect: 0 };
  const [from, to] = aspect ? [a, b].map((view) => framing(view, aspect, aspect < 1.05)) : [];
  return {
    ...(from && {
      frame: {
        aspect,
        fov: blend(from.fov, to.fov),
        near: blend(from.near, to.near),
        far: 40,
        x: blend(from.x, to.x),
        y: blend(from.y, to.y)
      }
    }),
    eye,
    aim: turned(heading(a), heading(b), t).add(eye),
    roll: blend(a.roll, b.roll),
    fov: blend(a.fov, b.fov),
    aperture: blend(a.aperture, b.aperture),
    offset: blend(a.offset, b.offset),
    dim: blend(a.dim ?? 0, b.dim ?? 0)
  };
};

export const framing = (view: Shot, aspect: number, portrait: boolean): Frame => {
  if (view.frame) return view.frame;
  const { offset } = view;
  return {
    aspect,
    fov: portrait && offset > 0 ? Math.min(85, view.fov + Math.max(0, 1 - aspect) * 58) : view.fov,
    near: 0.024,
    far: 25,
    x: portrait ? 0 : -offset * aspect,
    y: portrait ? 0.215 * Math.min(1, offset / 0.07) : 0
  };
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
  const { fov, near, far, x, y } = framing(view, aspect, portrait);
  Object.assign(camera, { fov, near, far });
  camera.setViewOffset(aspect, 1, x, y, aspect, 1);
  camera.updateMatrixWorld();
  return view.eye.distanceTo(view.aim);
};
