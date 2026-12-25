import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Point } from './parts';
import { surface } from './sculpt';

type Hue = number | ((u: number, v: number) => number);
type Place = { at?: Point; turn?: Point; scale?: Point };
export type Dyes = ReturnType<typeof dyeworks>;

export const dyeworks = () => {
  const look = (roughness: number) =>
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness, side: THREE.DoubleSide });
  return { soft: look(0.86), gloss: look(0.28) };
};

export const place = (
  source: THREE.BufferGeometry,
  { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1] }: Place
) =>
  source.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),
      new THREE.Vector3(...scale)
    )
  );

export const dye = (source: THREE.BufferGeometry, hue: Hue, where: Place = {}) => {
  const geometry = source.index ? source.toNonIndexed() : source;
  const { position, uv } = geometry.attributes;
  const colours = new Float32Array(position.count * 3);
  const tint = new THREE.Color();
  if (typeof hue === 'number') {
    tint.set(hue);
    for (let i = 0; i < colours.length; i += 3) tint.toArray(colours, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    return place(geometry, where);
  }
  for (let face = 0; face < position.count; face += 3) {
    const middle = (axis: 'getX' | 'getY') =>
      (uv[axis](face) + uv[axis](face + 1) + uv[axis](face + 2)) / 3;
    tint.set(hue(middle('getX'), middle('getY')));
    for (let i = face; i < face + 3; i++) tint.toArray(colours, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return place(geometry, where);
};

export const sew = (pieces: THREE.BufferGeometry[]) => {
  const flat = pieces.map((piece) => (piece.index ? piece.toNonIndexed() : piece));
  flat.forEach((piece) => piece.clearGroups());
  const whole = mergeGeometries(flat);
  if (!whole) throw new Error('These pieces cannot be sewn together');
  [...pieces, ...flat].forEach((piece) => piece.dispose());
  return whole;
};

export const sheet = (columns: number, rows: number, at: (u: number, v: number) => Point) => {
  const geometry = new THREE.PlaneGeometry(1, 1, columns, rows);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) position.setXYZ(i, ...at(uv.getX(i), uv.getY(i)));
  geometry.computeVertexNormals();
  return geometry;
};

const curve = (path: Point[], closed = false) =>
  new THREE.CatmullRomCurve3(
    path.map((point) => new THREE.Vector3(...point)),
    closed,
    'centripetal'
  );

const cordSides = (radius: number) => (radius < 0.0015 ? 5 : radius < 0.004 ? 6 : 8);
export const cord = (path: Point[], radius: number, steps = 60, sides = 8, closed = false) =>
  new THREE.TubeGeometry(
    curve(path, closed),
    Math.ceil(steps * 0.62),
    radius,
    Math.min(sides, cordSides(radius)),
    closed
  );

export const strap = (
  path: Point[],
  width: number,
  thick: number,
  across: (t: number) => Point,
  steps = 90
) => {
  const line = curve(path);
  const round = (n: number) => Math.sign(n) * Math.abs(n) ** 0.5;
  return surface(10, Math.ceil(steps * 0.6), (u, t) => {
    const along = line.getTangentAt(t);
    const side = new THREE.Vector3(...across(t));
    side.addScaledVector(along, -side.dot(along)).normalize();
    const angle = u * Math.PI * 2;
    return line
      .getPointAt(t)
      .addScaledVector(side, round(Math.cos(angle)) * (width / 2))
      .addScaledVector(along.cross(side), round(Math.sin(angle)) * (thick / 2))
      .toArray();
  });
};

export const atlasTile = (
  geometry: THREE.BufferGeometry,
  [left, top, width, height]: [number, number, number, number],
  size = 1024
) => {
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (left + uv.getX(i) * width) / size, 1 - (top + (1 - uv.getY(i)) * height) / size);
  return geometry;
};
