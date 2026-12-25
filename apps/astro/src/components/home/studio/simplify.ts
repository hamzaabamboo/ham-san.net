import * as THREE from 'three';

export const simplified = (points: THREE.Vector2[], slack: number): THREE.Vector2[] => {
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

const slack = 0.0008;
const lean = (path: THREE.Path) => {
  const points = path.getPoints(20);
  const size = new THREE.Box2().setFromPoints(points).getSize(new THREE.Vector2());
  const kept = simplified(points, Math.max(size.x, size.y) * slack);
  return kept.length > 3 ? kept : points;
};

export const leanShape = (shape: THREE.Shape) => {
  const next = new THREE.Shape(lean(shape));
  next.holes = shape.holes.map((hole) => new THREE.Path(lean(hole)));
  return next;
};

export const sidesFor = (sides: number, radius: number) =>
  Math.min(sides, radius < 0.004 ? 14 : radius < 0.012 ? 22 : radius < 0.03 ? 32 : 48);
