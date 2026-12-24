import type { Vec } from './plush-body';

export type Contact = { normal: Vec; depth: number };
export type Collider = (x: number, y: number, z: number, radius: number) => Contact | undefined;

export const floorAt =
  (height: number): Collider =>
  (_x, y, _z, radius) =>
    y - radius < height ? { normal: [0, 1, 0], depth: height - y + radius } : undefined;

export const wall =
  (normal: Vec, distance: number): Collider =>
  (x, y, z, radius) => {
    const depth = distance + radius - (x * normal[0] + y * normal[1] + z * normal[2]);
    return depth > 0 ? { normal, depth } : undefined;
  };

export const block =
  (low: Vec, high: Vec): Collider =>
  (x, y, z, radius) => {
    if (x + radius < low[0] || x - radius > high[0]) return undefined;
    if (y + radius < low[1] || y - radius > high[1]) return undefined;
    if (z + radius < low[2] || z - radius > high[2]) return undefined;
    const spot = [x, y, z];
    const near = spot.map((value, k) => Math.min(high[k], Math.max(low[k], value)));
    const away = spot.map((value, k) => value - near[k]) as Vec;
    const apart = Math.hypot(...away);
    if (apart >= radius) return undefined;
    if (apart > 1e-6)
      return { normal: away.map((value) => value / apart) as Vec, depth: radius - apart };
    const exits = spot.flatMap((value, k) => [value - low[k], high[k] - value]);
    const least = exits.indexOf(Math.min(...exits));
    const normal: Vec = [0, 0, 0];
    normal[least >> 1] = least % 2 ? 1 : -1;
    return { normal, depth: exits[least] + radius };
  };

export const mound =
  (middle: Vec, size: Vec): Collider =>
  (x, y, z, radius) => {
    if (Math.abs(x - middle[0]) > size[0] + radius) return undefined;
    if (Math.abs(y - middle[1]) > size[1] + radius) return undefined;
    if (Math.abs(z - middle[2]) > size[2] + radius) return undefined;
    const way = [x - middle[0], y - middle[1], z - middle[2]];
    const reach = Math.hypot(...way.map((value, k) => value / (size[k] + radius)));
    if (reach >= 1 || reach < 1e-6) return undefined;
    const slope = way.map((value, k) => value / (size[k] + radius) ** 2);
    const steep = Math.hypot(...slope);
    const normal = slope.map((value) => value / steep) as Vec;
    return { normal, depth: Math.min(0.03, Math.hypot(...way) * (1 / reach - 1)) };
  };
