import * as THREE from 'three';
import type { Point } from './parts';

export type Pen = CanvasRenderingContext2D;
export type Coat = keyof typeof coats;
export const tableTop = 0.36;
export const origin: Point = [0, 0, 0];
const coats = { gloss: [0.2, 0], satin: [0.42, 0], matte: [0.86, 0], metal: [0.24, 1] };

export const range = <T>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index));

export const scatter = (seed: number, count: number, drop: (next: () => number) => void) => {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) drop(next);
};

export const fill = (pen: Pen, colour: string, ...box: [number, number, number, number]) => {
  pen.fillStyle = colour;
  pen.fillRect(...box);
};

export const print = (width: number, height: number, draw: (pen: Pen) => void) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
};

export const finish = (look: THREE.MeshStandardMaterialParameters) =>
  new THREE.MeshStandardMaterial(look);

export const toyPaint = () => {
  const texels = Object.values(coats).flatMap(([rough, metal]) => [0, rough * 255, metal * 255, 0]);
  const map = new THREE.DataTexture(Uint8Array.from(texels), 4, 1);
  map.needsUpdate = true;
  return finish({ vertexColors: true, metalness: 1, roughnessMap: map, metalnessMap: map });
};

export const paint = (
  source: THREE.BufferGeometry,
  colour: THREE.ColorRepresentation,
  coat: Coat
) => {
  const geometry = source.index ? source.toNonIndexed() : source;
  const { count } = geometry.attributes.position;
  const tint = new THREE.Color(colour).toArray();
  const colours = Float32Array.from({ length: count * 3 }, (_, i) => tint[i % 3]);
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const column = (Object.keys(coats).indexOf(coat) + 0.5) / 4;
  for (let i = 0; i < count; i++) geometry.attributes.uv.setXY(i, column, 0.5);
  return geometry;
};

export const pairs = (flat: number[]) =>
  range(flat.length / 2, (i) => new THREE.Vector2(flat[i * 2], flat[i * 2 + 1]));

export const turned = (profile: number[], sides = 28) =>
  new THREE.LatheGeometry(pairs(profile.map((value) => value * 0.0001)), sides);

export const eased = (profile: number[], steps: number) => {
  const points = new THREE.SplineCurve(pairs(profile)).getPoints(steps);
  return points.flatMap(({ x, y }) => [Math.max(0, x), y]);
};

export const cable = (
  flat: number[],
  steps: number,
  radius: number,
  sides: number,
  closed = false
) => {
  const points = range(flat.length / 3, (i) => new THREE.Vector3().fromArray(flat, i * 3));
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.TubeGeometry(
    curve,
    Math.ceil(steps * 0.7),
    radius,
    Math.min(sides, radius < 0.002 ? 5 : 8),
    closed
  );
};

export const rounded = (halfWidth: number, halfHeight: number, radius: number) => {
  const shape = new THREE.Shape();
  for (let turn = 0; turn < 4; turn++) {
    const x = (turn % 3 ? -1 : 1) * (halfWidth - radius);
    const y = (turn < 2 ? 1 : -1) * (halfHeight - radius);
    shape.absarc(x, y, radius, (turn * Math.PI) / 2, ((turn + 1) * Math.PI) / 2);
  }
  return new THREE.Shape(shape.getPoints(5));
};
