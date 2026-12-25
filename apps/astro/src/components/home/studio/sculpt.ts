import * as THREE from 'three';
import type { Point } from './parts';
import { leanShape, sidesFor } from './simplify';

const grid = (
  columns: number,
  rows: number,
  place: (u: number, v: number) => THREE.Vector3,
  closed = false
) => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns;
      const v = row / rows;
      positions.push(...place(u, v).toArray());
      uvs.push(u, v);
      if (row === rows || column === columns) continue;
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  if (closed) {
    const normals = geometry.attributes.normal;
    const joined = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const first = row * (columns + 1);
      joined
        .fromBufferAttribute(normals, first)
        .add(new THREE.Vector3().fromBufferAttribute(normals, first + columns))
        .normalize();
      normals.setXYZ(first, ...joined.toArray());
      normals.setXYZ(first + columns, ...joined.toArray());
    }
  }
  return geometry;
};

const scaleUv = (geometry: THREE.BufferGeometry, u: number, v: number) => {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return geometry;
};

export const pleats = (width: number, height: number, folds: number, depth: number) =>
  scaleUv(
    grid(folds * 10, 14, (u, v) => {
      const phase = u * folds * Math.PI * 2;
      const gather = 0.62 + 0.38 * (1 - v) ** 0.7;
      const drift = Math.sin(u * 17.3) * 0.25 + Math.sin(u * 7.1 + 1.4) * 0.3;
      return new THREE.Vector3(
        (u - 0.5) * width + Math.sin(phase * 2 + drift) * depth * 0.16,
        (v - 0.5) * height - Math.cos(phase) * 0.004 * (1 - v),
        (Math.sin(phase + drift * (1 - v)) + 0.2 * Math.sin(phase * 2)) * depth * gather
      );
    }),
    width * 9,
    height * 4
  );

export const slab = (outline: THREE.Shape, depth: number, bevel: number, segments = 4) => {
  const geometry = new THREE.ExtrudeGeometry(leanShape(outline), {
    depth: Math.max(0.0001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: Math.min(segments, 2),
    curveSegments: 1
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  geometry.clearGroups();
  return geometry;
};

export const outline = (points: [number, number][], smooth = 0.5) => {
  const vectors = points.map(([x, y]) => new THREE.Vector3(x, y, 0));
  const curve = new THREE.CatmullRomCurve3(vectors, true, 'catmullrom', smooth);
  return new THREE.Shape(
    curve.getPoints(points.length * 8).map(({ x, y }) => new THREE.Vector2(x, y))
  );
};

export const lathe = (points: [number, number][], segments = 64) =>
  new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    sidesFor(segments, Math.max(...points.map(([r]) => r)))
  );

export const tile = (width: number, height: number, radius: number) => {
  const [x, y] = [width / 2, height / 2];
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  for (const [cx, cy, from] of [
    [x - radius, -y + radius, -0.5],
    [x - radius, y - radius, 0],
    [-x + radius, y - radius, 0.5],
    [-x + radius, -y + radius, 1]
  ])
    shape.absarc(cx, cy, radius, from * Math.PI, (from + 0.5) * Math.PI, false);
  return shape;
};

export const surface = (columns: number, rows: number, place: (u: number, v: number) => Point) => {
  const positions: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= rows; row++)
    for (let column = 0; column < columns; column++) {
      positions.push(...place(column / columns, row / rows));
      if (row === rows) continue;
      const [a, b] = [row * columns + column, row * columns + ((column + 1) % columns)];
      index.push(a, a + columns, b, b, a + columns, b + columns);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2)
  );
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};
