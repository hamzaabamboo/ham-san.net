import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Point } from './parts';
import { cellsOf, paintSpines, type Binding } from './spines';
import { dice } from './stands';

type Size = { tall: number; deep: number; thick: [number, number]; vary?: number };

const sizes: Record<Exclude<Binding, 'pages' | 'blank' | 'note'>, Size> = {
  monthly: { tall: 0.297, deep: 0.21, thick: [0.0085, 0.0095], vary: 0.002 },
  photobook: { tall: 0.297, deep: 0.215, thick: [0.011, 0.012], vary: 0.004 },
  mook: { tall: 0.29, deep: 0.21, thick: [0.007, 0.009], vary: 0.006 },
  headed: { tall: 0.292, deep: 0.21, thick: [0.012, 0.014], vary: 0.004 },
  slim: { tall: 0.29, deep: 0.21, thick: [0.004, 0.0065], vary: 0.014 },
  bold: { tall: 0.285, deep: 0.21, thick: [0.008, 0.014], vary: 0.04 },
  mixed: { tall: 0.232, deep: 0.17, thick: [0.015, 0.024], vary: 0.032 },
  paperback: { tall: 0.186, deep: 0.13, thick: [0.012, 0.022], vary: 0.036 },
  disc: { tall: 0.125, deep: 0.142, thick: [0.0102, 0.0108], vary: 0 },
  album: { tall: 0.125, deep: 0.142, thick: [0.0104, 0.0112], vary: 0 },
  binder: { tall: 0.308, deep: 0.25, thick: [0.03, 0.036], vary: 0.004 },
  pastel: { tall: 0.302, deep: 0.23, thick: [0.024, 0.026], vary: 0.002 },
  starry: { tall: 0.308, deep: 0.23, thick: [0.022, 0.024], vary: 0.002 },
  tagged: { tall: 0.304, deep: 0.25, thick: [0.036, 0.038], vary: 0.002 },
  sleeve: { tall: 0.3, deep: 0.22, thick: [0.01, 0.02], vary: 0.02 }
};

export type Run = {
  kind: keyof typeof sizes;
  count: number;
  pick?: number;
  lean?: number;
  settle?: number;
  tint?: number;
};

const corner = (cell: number, u: number, v: number): [number, number] => [
  ((cell % 32) + u) / 32,
  1 - (Math.floor(cell / 32) + 1 - v) / 2
];

export const bookbinder = () => {
  const volumes: THREE.BufferGeometry[] = [];
  const random = dice(11);
  const [blank] = cellsOf('blank');
  const [pages] = cellsOf('pages');

  const volume = (
    [deep, tall, thick]: Point,
    at: THREE.Matrix4,
    cell: number,
    tint: THREE.Color,
    bound: boolean
  ) => {
    const geometry = new THREE.BoxGeometry(deep, tall, thick);
    const { uv, position } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      const spine = i >= 4 && i < 8;
      const paged = bound && i >= 8 && i < 16;
      const [u, v] = spine
        ? [0.05 + uv.getX(i) * 0.9, 0.004 + uv.getY(i) * 0.992]
        : [0.06, bound ? 0.55 : 0.5];
      uv.setXY(i, ...corner(paged ? pages : cell, u, v));
    }
    const colours = new Float32Array(position.count * 3);
    for (let i = 0; i < colours.length; i += 3) colours.set(tint.toArray(), i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    geometry.clearGroups();
    volumes.push(geometry.applyMatrix4(at));
  };

  const block = (
    color: number,
    center: Point,
    size: Point,
    [tilt, turn, roll]: Point = [0, 0, 0]
  ) => {
    const at = new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(tilt, turn, roll, 'YXZ'))
      .setPosition(...center);
    volume(size, at, blank, new THREE.Color(color), false);
  };

  const panel = (color: number, at: THREE.Matrix4, size: Point) =>
    volume(size, at.clone(), blank, new THREE.Color(color), false);

  const tag = (binding: Binding, center: Point, size: Point) =>
    volume(
      size,
      new THREE.Matrix4().makeTranslation(...center),
      cellsOf(binding)[0],
      new THREE.Color(0xffffff),
      false
    );

  const row = (y: number, front: number, from: number, runs: Run[]) => {
    let z = from;
    for (const { kind, count, pick, lean = 0, settle = lean, tint = 0xffffff } of runs) {
      const { tall, deep, thick, vary = 0 } = sizes[kind];
      const cells = cellsOf(kind);
      for (let i = 0; i < count; i++) {
        const angle = THREE.MathUtils.lerp(lean, settle, count > 1 ? i / (count - 1) : 0);
        const wide = THREE.MathUtils.lerp(...thick, random());
        const high = tall - random() * vary;
        const reach = deep - random() * 0.006;
        const step = wide / Math.cos(angle) + 0.0006;
        const pivot = angle > 0 ? z + step : z;
        const at = new THREE.Matrix4()
          .makeTranslation(front + random() * 0.006 + reach / 2, y, pivot)
          .multiply(new THREE.Matrix4().makeRotationX(angle))
          .multiply(
            new THREE.Matrix4().makeTranslation(0, high / 2, angle > 0 ? -wide / 2 : wide / 2)
          );
        volume(
          [reach, high, wide],
          at,
          pick === undefined ? cells[Math.floor(random() * cells.length)] : cells[pick],
          new THREE.Color(tint).multiplyScalar(0.92 + random() * 0.08),
          true
        );
        z += step;
      }
    }
    return z;
  };

  const flat = (kind: Run['kind'], pick: number, center: Point, turn = 0) => {
    const { tall, deep, thick } = sizes[kind];
    const at = new THREE.Matrix4()
      .makeRotationY(turn)
      .setPosition(...center)
      .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    volume([deep, tall, thick[1]], at, cellsOf(kind)[pick], new THREE.Color(0xffffff), true);
  };

  const mesh = () => {
    const books = new THREE.Mesh(
      mergeGeometries(volumes),
      new THREE.MeshStandardMaterial({ map: paintSpines(), vertexColors: true, roughness: 0.5 })
    );
    volumes.forEach((geometry) => geometry.dispose());
    books.castShadow = books.receiveShadow = true;
    books.name = 'Books';
    books.userData.roomTarget = 'hobbies';
    return books;
  };

  return { block, panel, tag, row, flat, mesh };
};

export type Books = ReturnType<typeof bookbinder>;
