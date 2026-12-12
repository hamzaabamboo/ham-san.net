import * as THREE from 'three';
import type { Point } from './parts';
import { keyCenter, keyPitch } from './workbench';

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
  aperture = 0.77,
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
    -0.075 + 0.017 * Math.cos(time * 0.42),
    1,
    0.19
  );
  result.aim.y += 0.38 * keyPitch;
  result.eye.setLength(distance).add(result.aim);
  result.macro = 1;
  return result;
};

export const entrance = () => shot([-1.06, 1.47, 1.38], [0.55, 1, -0.91], 65, 0, 0, 0);

const takes: Record<string, Shot> = {
  'home-work': shot([-0.22, 1.356, -0.29], [-1.49, 0.987, -0.872], 46, -0.041, 0.73),
  'home-builds': shot([-0.987, 0.931, -0.659], [-1.438, 0.93, -0.787], 47, 0.062, 0.94),
  'home-crowd': shot([2.839, 1.598, 0.837], [3.214, 1.604, 1.115], 40, -0.106, 1.32),
  'home-practice': shot([0.35, 1.42, -0.805], [0.795, 1.526, -1.718], 45, -0.059, 0.89),
  'home-notes': shot([-0.825, 1.217, -1.017], [-1.766, 1.393, -1.547], 48, 0.053, 0.82),
  'home-photos': shot([0.541, 0.865, 1.294], [0.393, 0.789, 1.7], 37, -0.073, 1.4),
  'home-outro': shot([-0.914, 1.45, 1.392], [1.35, 1.08, -0.61], 64, -0.004, 0.27, 0.078)
};

const beats: Record<string, [number, Shot][]> = {
  'home-work': [
    [0.22, shot([-1.121, 0.893, -0.872], [-1.28, 0.739, -0.961], 38, -0.08, 1.08)],
    [0.55, shot([-0.802, 1.079, -0.482], [-1.391, 0.846, -0.907], 48, -0.055)]
  ],
  'home-crowd': [
    [0.47, shot([0.519, 1.416, 0.007], [2.168, 1.106, -0.54], 59, -0.045, 0.34, 0.065)],
    [0.76, shot([2.019, 1.33, 0.474], [3.11, 1.255, 0.736], 55, -0.076, 0.61)]
  ],
  'home-practice': [
    [0.34, shot([2.19, 1.375, 1.18], [3.033, 1.548, -0.21], 55, 0.021, 0.6)],
    [0.66, shot([1.205, 1.482, 0.404], [0.812, 1.411, -1.721], 60, 0.031, 0.48)]
  ],
  'home-notes': [[0.53, shot([-0.288, 1.472, -0.476], [-1.376, 1.149, -1.371], 54)]],
  'home-photos': [
    [0.36, shot([-0.56, 1.28, 0.38], [-1.434, 0.805, 0.625], 51, -0.075, 0.97)],
    [0.59, shot([-0.83, 0.997, 0.922], [-1.394, 0.817, 0.582], 42, 0.056, 1.05)],
    [0.81, shot([-0.372, 1.18, 0.984], [0.36, 0.914, 1.733], 58, 0.046)]
  ],
  'home-outro': [[0.47, shot([-0.348, 1.225, 1.135], [1.808, 1.22, 0.51], 57, 0.057, 0.55)]]
};

export const mixShot = (a: Shot, b: Shot, t: number): Shot => {
  const blend = (from: number, to: number) => THREE.MathUtils.lerp(from, to, t);
  return {
    eye: a.eye.clone().lerp(b.eye, t),
    aim: a.aim.clone().lerp(b.aim, t),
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
  const next = chapters[index + 1];
  let from = index <= 0 ? opening(aspect, time, pointer) : takes[chapters[index]];
  if (!from || !takes[next]) return entrance();
  let start = 0;
  const fraction = progress - index;
  let to = takes[next];
  let end = 1;
  for (const [at, frame] of beats[next] ?? []) {
    if (fraction < at) {
      to = frame;
      end = at;
      break;
    }
    start = at;
    from = frame;
  }
  const t = THREE.MathUtils.smoothstep(fraction, start, end);
  const view = mixShot(from, to, t);
  const depth = view.eye.distanceTo(view.aim);
  const movement = Math.min(0.04, depth * 0.026) * (1 - view.macro);
  view.eye.x += (pointer.x + 0.42 * Math.sin(time * 0.32)) * movement;
  view.eye.y += (pointer.y + 0.41 * Math.sin(time * 0.52)) * movement;
  view.eye.z += (0.6 * pointer.x + 0.39 * Math.sin(time * 0.45)) * movement;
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
