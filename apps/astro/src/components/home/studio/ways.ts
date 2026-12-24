import type { Bounds, Solid } from './world';

export type Spot = { x: number; z: number };
export const girth = 0.14;
const cell = 0.05;
const besideGap = 0.03;

const hits = (solid: Solid, x: number, z: number, reach: number) => {
  if (solid.round) {
    const [cx, cz] = [(solid.minX + solid.maxX) / 2, (solid.minZ + solid.maxZ) / 2];
    return (
      Math.hypot((x - cx) / (solid.maxX - cx + reach), (z - cz) / (solid.maxZ - cz + reach)) < 1
    );
  }
  const dx = Math.max(solid.minX - x, 0, x - solid.maxX);
  const dz = Math.max(solid.minZ - z, 0, z - solid.maxZ);
  return Math.hypot(dx, dz) < reach;
};

export const clearAt = (solids: Solid[], x: number, z: number) =>
  !solids.some((solid) => hits(solid, x, z, girth));

export const inside = ({ minX, maxX, minZ, maxZ }: Bounds, x: number, z: number) =>
  x >= minX + girth - 1e-9 &&
  x <= maxX - girth + 1e-9 &&
  z >= minZ + girth - 1e-9 &&
  z <= maxZ - girth + 1e-9;

const straight = (solids: Solid[], from: Spot, to: Spot) => {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.02);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!clearAt(solids, from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t)) return false;
  }
  return true;
};

export const wayTo = (bounds: Bounds, solids: Solid[], from: Spot, to: Spot): Spot[] => {
  if (inside(bounds, to.x, to.z) && straight(solids, from, to)) return [to];
  const columns = Math.floor((bounds.maxX - bounds.minX) / cell) + 1;
  const rows = Math.floor((bounds.maxZ - bounds.minZ) / cell) + 1;
  const spotOf = (index: number): Spot => ({
    x: bounds.minX + (index % columns) * cell,
    z: bounds.minZ + Math.floor(index / columns) * cell
  });
  const open = (index: number) => {
    const { x, z } = spotOf(index);
    return inside(bounds, x, z) && clearAt(solids, x, z);
  };
  const cameFrom = new Int32Array(columns * rows).fill(-1);
  const queue: number[] = [];
  const middle = {
    column: Math.round((from.x - bounds.minX) / cell),
    row: Math.round((from.z - bounds.minZ) / cell)
  };
  for (let row = middle.row - 2; row <= middle.row + 2; row++)
    for (let column = middle.column - 2; column <= middle.column + 2; column++) {
      const index = row * columns + column;
      if (row < 0 || column < 0 || row >= rows || column >= columns || !open(index)) continue;
      if (!straight(solids, from, spotOf(index))) continue;
      cameFrom[index] = index;
      queue.push(index);
    }
  let best = -1;
  let nearest = Math.hypot(to.x - from.x, to.z - from.z) - cell / 2;
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    const { x, z } = spotOf(index);
    const away = Math.hypot(to.x - x, to.z - z);
    if (away < nearest) [best, nearest] = [index, away];
    const column = index % columns;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1]
    ]) {
      const next = index + dx + dz * columns;
      if (column + dx < 0 || column + dx >= columns || next < 0 || next >= cameFrom.length)
        continue;
      if (cameFrom[next] >= 0 || !open(next)) continue;
      cameFrom[next] = index;
      queue.push(next);
    }
  }
  if (best < 0) return [];
  const steps: Spot[] = [];
  for (let index = best; ; index = cameFrom[index]) {
    steps.unshift(spotOf(index));
    if (cameFrom[index] === index) break;
  }
  const way: Spot[] = [];
  let here = from;
  for (let i = 0; i < steps.length; ) {
    let far = i;
    for (let k = steps.length - 1; k > i; k--)
      if (straight(solids, here, steps[k])) {
        far = k;
        break;
      }
    here = steps[far];
    way.push(here);
    i = far + 1;
  }
  return way;
};

export const beside = (
  bounds: Bounds,
  solids: Solid[],
  { minX, maxX, minZ, maxZ }: Bounds,
  toward: Spot
): Spot => {
  const gap = girth + besideGap;
  const [x, z] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
  const spots = [-gap, 0, gap]
    .flatMap((shift) => [
      { x: maxX + gap, z: z + shift },
      { x: minX - gap, z: z + shift },
      { x: x + shift, z: maxZ + gap },
      { x: x + shift, z: minZ - gap }
    ])
    .filter((spot) => inside(bounds, spot.x, spot.z) && clearAt(solids, spot.x, spot.z));
  const away = (spot: Spot) => Math.hypot(spot.x - toward.x, spot.z - toward.z);
  return spots.sort((a, b) => away(a) - away(b))[0] ?? toward;
};
