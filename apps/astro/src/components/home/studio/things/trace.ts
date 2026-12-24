import * as THREE from 'three';
import { face } from './paper';

const size = 170;
const margin = 6;
const turns: Record<number, [number, number][]> = {
  1: [[3, 2]],
  2: [[2, 1]],
  3: [[3, 1]],
  4: [[1, 0]],
  5: [
    [3, 0],
    [1, 2]
  ],
  6: [[2, 0]],
  7: [[3, 0]],
  8: [[0, 3]],
  9: [[0, 2]],
  10: [
    [0, 1],
    [2, 3]
  ],
  11: [[0, 1]],
  12: [[1, 3]],
  13: [[1, 2]],
  14: [[2, 3]]
};

const simplified = (points: THREE.Vector2[], slack: number): THREE.Vector2[] => {
  const keep = new Uint8Array(points.length);
  const last = points.length - 1;
  keep[0] = keep[last] = 1;
  const stack = [[0, last]];
  while (stack.length) {
    const [from, to] = stack.pop()!;
    const [a, b] = [points[from], points[to]];
    const long = a.distanceTo(b);
    let worst = slack;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const p = points[i];
      const off = long
        ? Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / long
        : p.distanceTo(a);
      if (off > worst) [worst, at] = [off, i];
    }
    if (at < 0) continue;
    keep[at] = 1;
    stack.push([from, at], [at, to]);
  }
  return points.filter((_, i) => keep[i]);
};

const loopsOf = (alpha: Uint8ClampedArray, wide: number, tall: number) => {
  const level = (x: number, y: number) => alpha[(y * wide + x) * 4 + 3] / 255 - 0.5;
  const next = new Map<number, number>();
  const spots = new Map<number, THREE.Vector2>();
  const vertical = wide * tall;
  for (let y = 0; y < tall - 1; y++)
    for (let x = 0; x < wide - 1; x++) {
      const [a, b, c, d] = [level(x, y), level(x + 1, y), level(x + 1, y + 1), level(x, y + 1)];
      const code = Number(a > 0) * 8 + Number(b > 0) * 4 + Number(c > 0) * 2 + Number(d > 0);
      const paths = turns[code];
      if (!paths) continue;
      const edges = [
        y * wide + x,
        vertical + y * wide + x + 1,
        (y + 1) * wide + x,
        vertical + y * wide + x
      ];
      const place = (edge: number) => {
        if (spots.has(edges[edge])) return;
        spots.set(
          edges[edge],
          [
            () => new THREE.Vector2(x + a / (a - b), y),
            () => new THREE.Vector2(x + 1, y + b / (b - c)),
            () => new THREE.Vector2(x + d / (d - c), y + 1),
            () => new THREE.Vector2(x, y + a / (a - d))
          ][edge]()
        );
      };
      for (const [from, to] of paths) {
        place(from);
        place(to);
        next.set(edges[from], edges[to]);
      }
    }
  const loops: THREE.Vector2[][] = [];
  while (next.size) {
    const loop: THREE.Vector2[] = [];
    const start: number = next.keys().next().value!;
    let edge: number | undefined = start;
    while (edge !== undefined && next.has(edge)) {
      loop.push(spots.get(edge)!);
      const following: number = next.get(edge)!;
      next.delete(edge);
      edge = following;
    }
    if (loop.length > 8) loops.push(loop);
  }
  return loops;
};

const shapesOf = (loops: THREE.Vector2[][]) => {
  const sorted = loops
    .map((loop) => ({ loop, area: THREE.ShapeUtils.area(loop) }))
    .sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
  const facing = Math.sign(sorted[0]?.area ?? 1);
  const shapes: { shape: THREE.Shape; loop: THREE.Vector2[] }[] = [];
  const inside = (point: THREE.Vector2, ring: THREE.Vector2[]) => {
    let within = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = [ring[i], ring[j]];
      if (
        a.y > point.y !== b.y > point.y &&
        point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
      )
        within = !within;
    }
    return within;
  };
  for (const { loop, area } of sorted) {
    if (Math.sign(area) === facing) shapes.push({ shape: new THREE.Shape(loop), loop });
    else
      shapes
        .findLast((outer) => inside(loop[0], outer.loop))
        ?.shape.holes.push(new THREE.Path(loop));
  }
  return shapes.map(({ shape }) => shape);
};

export type Glyph = { shapes: THREE.Shape[]; left: number };

export const traceWords = (words: string) => {
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  const dense = /\p{Script=Han}/u.test(words);
  const style = () => {
    face(pen, size, dense ? 600 : 800, dense ? 0 : 0.045);
    pen.textBaseline = 'alphabetic';
  };
  style();
  const parts = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(words)];
  const base = size * 1.05;
  const glyphs: Glyph[] = [];
  let left = 0;
  for (const { segment } of parts) {
    style();
    const wide = pen.measureText(segment).width;
    canvas.width = Math.ceil(wide + size * 0.2 + margin * 2);
    canvas.height = Math.ceil(size * 1.5);
    style();
    pen.fillText(segment, margin + size * 0.1, base);
    const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
    const loops = loopsOf(data, canvas.width, canvas.height).map((loop) =>
      simplified(loop, 0.3).map(
        ({ x, y }) => new THREE.Vector2((x - margin - size * 0.1) / size, (base - y) / size)
      )
    );
    if (loops.length) glyphs.push({ shapes: shapesOf(loops), left: left / size });
    left += wide;
  }
  return { glyphs, width: left / size };
};
