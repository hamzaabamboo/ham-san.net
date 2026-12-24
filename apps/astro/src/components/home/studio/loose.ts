import * as THREE from 'three';
import type { Point } from './parts';

export type Range = { start: number; count: number };
export type Limp = Range & {
  weight: Float32Array;
  lever: Point;
  stiff: number;
  drag: number;
  x: [number, number];
  z: [number, number];
};
export type Badge = { at: Point; lean: number; radius: number; cap: Range; rim: Range };
export type Kit = {
  plastic: THREE.MeshStandardMaterial;
  straps?: THREE.Mesh;
  limp?: Limp[];
  caps?: THREE.Mesh;
  rims?: THREE.Mesh;
  badges?: Badge[];
};

const kits = new WeakMap<THREE.Object3D, Kit>();
export const keepKit = (object: THREE.Object3D, kit: Kit) => kits.set(object, kit);
export const kitOf = (object: THREE.Object3D) => kits.get(object);

export const sizeOf = (pieces: THREE.BufferGeometry[]) =>
  pieces.reduce((sum, { index, attributes }) => sum + (index ?? attributes.position).count, 0);

export const weigh = (
  geometry: THREE.BufferGeometry,
  { start, count }: Range,
  heavy: (x: number, y: number, z: number) => number
) => {
  const { position } = geometry.attributes;
  return Float32Array.from({ length: count }, (_, i) =>
    heavy(position.getX(start + i), position.getY(start + i), position.getZ(start + i))
  );
};
