import * as THREE from 'three';
import { atlasTile, cord, dye, sheet } from './dye';
import type { Point } from './parts';
import { surface, tile } from './sculpt';

type Cut = {
  wide: number;
  tall: number;
  deep: number;
  taper: number;
  lean: number;
  dip: number;
  crease?: number;
};

const corner = 0.36;

export const tote = ({ wide, tall, deep, taper, lean, dip, crease: rumple = 0.004 }: Cut) => {
  const across = (high: number) => wide * (1 - 0.035 * high ** 2 + 0.02 * Math.sin(Math.PI * high));
  const through = (high: number) => deep * (1 - taper * high ** 1.6);
  const skin = (u: number, high: number, inset: number): Point => {
    const angle = u * Math.PI * 2;
    const soft = (n: number) => Math.sign(n) * Math.abs(n) ** corner;
    const x = soft(Math.cos(angle)) * (across(high) - inset);
    const side = Math.abs(Math.cos(angle)) ** 3;
    const crease = rumple * Math.sin(high * 17 + angle * 2) * side * Math.sin(Math.PI * high);
    return [
      x + crease,
      high * tall - dip * high ** 5 * (1 - (x / wide) ** 2),
      soft(Math.sin(angle)) * (through(high) - inset) - lean * high ** 2
    ];
  };
  const on = (x: number, y: number, lift = 0): Point => {
    const high = THREE.MathUtils.clamp(y / tall, 0, 1);
    const reach = Math.min(1, Math.abs(x / across(high))) ** (2 / corner);
    return [x, y, through(high) * (1 - reach) ** (corner / 2) - lean * high ** 2 + lift];
  };
  const behind = (x: number, y: number, lift = 0): Point => {
    const high = THREE.MathUtils.clamp(y / tall, 0, 1);
    const [, , front] = on(x, y);
    return [x, y, -front - 2 * lean * high ** 2 - lift];
  };
  const tilt = (y: number) => Math.atan2(on(0, y + 0.01)[2] - on(0, y - 0.01)[2], 0.02);
  const shell = (cloth: number, inside: number, trim: number) => {
    const outer = surface(200, 48, (u, v) => {
      const curl = Math.min(1, v / 0.1);
      const high = Math.max(0, (v - 0.1) / 0.9);
      const point = skin(u, high, 0.018 * (1 - Math.sin((curl * Math.PI) / 2)));
      point[1] += 0.012 * (1 - Math.cos((curl * Math.PI) / 2)) * (1 - high) ** 6 + 0.001;
      return point;
    });
    const loop = (high: number, inset: number) =>
      Array.from({ length: 120 }, (_, i) => skin(i / 120, high, inset));
    return [
      dye(outer, cloth),
      dye(
        surface(200, 20, (u, v) => skin(u, 1 - v * 0.6, 0.004 + 0.004 * v)),
        inside
      ),
      dye(
        surface(80, 5, (u, v) => {
          const [x, y, z] = skin(u, 0.42, 0.007);
          return [x * v, y, z * v];
        }),
        inside
      ),
      dye(
        surface(200, 3, (u, v) => {
          const [x, y, z] = skin(u, 0, 0.018);
          return [x * (1 - v), y + 0.001, z * (1 - v)];
        }),
        cloth
      ),
      dye(cord(loop(1, 0.002), 0.0036, 260, 8, true), cloth),
      dye(cord(loop(0.945, -0.0004), 0.0008, 260, 5, true), trim)
    ];
  };
  return { skin, on, behind, tilt, shell };
};

export type Tote = ReturnType<typeof tote>;

export const pane = (
  bag: Tote,
  [halfWide, halfTall, middle]: [number, number, number],
  lift: number,
  bulge: number
) =>
  sheet(28, 20, (u, v) => {
    const [a, b] = [2 * u - 1, 2 * v - 1];
    return bag.on(
      a * halfWide,
      middle + b * halfTall,
      lift + bulge * (1 - a ** 4) * (1 - b ** 4) + bulge * 0.12 * Math.sin(a * 5 + b * 3)
    );
  });

const drawSheen = () => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = 'rgb(255 255 255 / .06)';
  pen.fillRect(0, 0, size, size);
  for (const [from, width, strength] of [
    [0.16, 0.2, 0.8],
    [0.41, 0.045, 0.6],
    [0.74, 0.1, 0.45]
  ])
    for (const wrap of [-1, 0, 1]) {
      pen.setTransform(1, 0, -0.34, 1, (from + wrap) * size + size * 0.17, 0);
      const band = pen.createLinearGradient(0, 0, width * size, 0);
      for (const [stop, share] of [
        [0, 0],
        [0.14, 1],
        [0.8, 0.55],
        [1, 0]
      ])
        band.addColorStop(stop, `rgb(255 255 255 / ${share * strength})`);
      pen.fillStyle = band;
      pen.fillRect(0, 0, width * size, size);
    }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
};

export const plastic = (
  bag: Tote,
  [halfWide, halfTall, middle]: [number, number, number],
  lift: number,
  bulge = 0
) => ({
  sheet: sheet(28, 22, (u, v) => {
    const [a, b] = [2 * u - 1, 2 * v - 1];
    const puff = (1 - a ** 8) * (1 - b ** 8);
    return bag.on(a * halfWide, middle + b * halfTall, lift + bulge * puff);
  }),
  look: new THREE.MeshStandardMaterial({
    map: drawSheen(),
    roughness: 0.12,
    transparent: true,
    opacity: 0.2,
    depthWrite: false
  })
});

export const border = (halfWide: number, halfTall: number, radius: number, count: number) => {
  const outline = tile(halfWide * 2, halfTall * 2, radius);
  outline.closePath();
  const points = outline.getSpacedPoints(count);
  return (t: number) => {
    const at = t * count;
    const from = points[Math.floor(at) % count];
    const to = points[(Math.floor(at) + 1) % count];
    const step = to.clone().sub(from).normalize();
    return { point: from.clone().lerp(to, at % 1), out: new THREE.Vector2(step.y, -step.x) };
  };
};

export const printed = (
  cell: [number, number, number, number],
  width: number,
  height: number,
  at: Point,
  turn: Point
) => {
  const card = atlasTile(new THREE.PlaneGeometry(width, height), cell);
  return card
    .rotateZ(turn[2])
    .rotateX(turn[0])
    .rotateY(turn[1])
    .translate(...at);
};
