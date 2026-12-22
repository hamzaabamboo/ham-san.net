import * as THREE from 'three';
import { onFabric, type Fabric } from './fabric';
import type { Point } from './parts';

export type Cut = {
  kind: 'tee' | 'shirt' | 'hoodie' | 'jacket' | 'happi' | 'trousers' | 'knit';
  fabric: Fabric;
  tint?: number;
  trim?: number;
  length: number;
  width: number;
  depth: number;
  sleeve: number;
  seed: number;
};

type Weave = {
  columns: number;
  rows: number;
  at: (u: number, v: number) => Point;
  fabric?: Fabric;
  tint?: number;
  shade?: (u: number, v: number) => number;
  lay?: (u: number, v: number) => [number, number];
};

export const weave = ({ columns, rows, at, fabric = 'plain', tint = 0xffffff, ...rest }: Weave) => {
  const { shade = () => 1, lay = (u, v) => [u, v] } = rest;
  const geometry = new THREE.PlaneGeometry(1, 1, columns, rows);
  const { position, uv } = geometry.attributes;
  const colours = new Float32Array(position.count * 3);
  const colour = new THREE.Color(tint);
  for (let i = 0; i < position.count; i++) {
    const [u, v] = [uv.getX(i), 1 - uv.getY(i)];
    position.setXYZ(i, ...at(u, v));
    const light = shade(u, v);
    colours.set([colour.r * light, colour.g * light, colour.b * light], i * 3);
    uv.setXY(i, ...onFabric(fabric, ...lay(u, v)));
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  return geometry;
};

const ease = THREE.MathUtils.smoothstep;
const power = (n: number, e: number) => Math.sign(n) * Math.abs(n) ** e;
const neck = 0.066;

const pattern = (cut: Cut) => {
  const slack = cut.kind === 'trousers';
  const dip = { tee: 0.066, knit: 0.056, hoodie: 0.05, shirt: 0.05 }[cut.kind as string] ?? 0.12;
  const crown = (across: number, front: boolean) => {
    if (slack) return -0.15;
    const reach = Math.abs(across);
    if (reach > neck) return -0.058 - (reach - neck) * 0.36;
    return -0.058 - (front ? dip : 0.014) * (1 - (reach / neck) ** 2);
  };
  const wave = (across: number, v: number) => {
    const fall = ease(v, 0.08, 0.9);
    const s = cut.seed;
    return (
      fall *
        (0.0085 * Math.sin(across * 34 + s + v * 1.4) +
          0.005 * Math.sin(across * 63 + s * 2.3 - v * 2)) +
      0.0042 *
        Math.sin(Math.abs(across) * 52 - v * 19 + s) *
        ease(v, 0.02, 0.16) *
        (1 - ease(v, 0.3, 0.8))
    );
  };
  const half = (v: number) => {
    if (slack) return cut.width * (1 - 0.12 * v);
    const chest = THREE.MathUtils.lerp(0.198, cut.width, ease(v, 0, 0.24));
    return chest * (1 + 0.05 * ease(v, 0.5, 1) * (cut.kind === 'jacket' ? 1 : 0));
  };
  const depth = (across: number, v: number) => {
    const open = slack ? 0 : 0.026 * (1 - ease(Math.abs(across), neck * 0.8, neck * 1.25));
    return Math.max(open * (1 - ease(v, 0, 0.2)), cut.depth * Math.min(1, v / 0.17) ** 0.55);
  };
  const place = (across: number, v: number, front: boolean, round = 1): Point => {
    const top = crown(across, front);
    const curve = cut.kind === 'shirt' ? 0.03 : 0.004;
    const hem = -cut.length + (slack ? 0 : curve * (across / cut.width) ** 4);
    const side = front ? 1 : -1;
    return [
      side * depth(across, v) * round + wave(across, v),
      THREE.MathUtils.lerp(top, hem, v),
      across
    ];
  };
  const down = (y: number, across: number) => {
    const top = crown(across, true);
    return THREE.MathUtils.clamp((top - y) / (top + cut.length), 0, 1);
  };
  const front = (across: number, y: number, lift: number): Point => {
    const v = down(y, across);
    const round = Math.max(0, 1 - Math.abs(across / half(v)) ** 2.7) ** 0.38;
    const [n] = place(across, v, true, round);
    return [n + lift, y, across];
  };
  return { half, place, front, wave };
};

const body = (cut: Cut, fine: number) => {
  const { half, place, wave } = pattern(cut);
  return weave({
    columns: Math.round((cut.kind === 'tee' ? 72 : 40) * fine),
    rows: Math.round(18 * fine),
    fabric: cut.fabric,
    tint: cut.tint,
    at(u, v) {
      const turn = u * Math.PI * 2;
      const drop = v ** 1.25;
      const across = power(Math.cos(turn), 0.9) * half(drop);
      return place(across, drop, Math.sin(turn) >= 0, Math.abs(Math.sin(turn)) ** 0.55);
    },
    shade(u, v) {
      const turn = u * Math.PI * 2;
      const across = power(Math.cos(turn), 0.9) * half(v);
      const fold = (wave(across, v) * Math.sign(Math.sin(turn))) / 0.012;
      return 0.86 + 0.24 * THREE.MathUtils.clamp(fold, -1.2, 0.6) - 0.1 * (across / 0.25);
    },
    lay(u, v) {
      const turn = u * Math.PI * 2;
      const side = power(Math.cos(turn), 0.9);
      const [, y] = place(side * half(v ** 1.25), v ** 1.25, Math.sin(turn) >= 0);
      return [0.5 + 0.5 * side, (y + 0.05) / (0.05 - cut.length)];
    }
  });
};

const sleeve = (cut: Cut, side: number, fine: number) => {
  const broad = cut.kind === 'happi';
  const long = cut.sleeve > 0.35;
  const spine = new THREE.CatmullRomCurve3(
    [
      [0, -0.148, 0.135],
      [0, -0.168, 0.187],
      [0.002, -0.232, broad ? 0.234 : 0.224],
      ...(long
        ? [
            [0.006, -0.13 - cut.sleeve * 0.55, 0.246],
            [0.018, -0.13 - cut.sleeve, 0.236]
          ]
        : [[0.003, -0.13 - cut.sleeve, broad ? 0.246 : 0.256]])
    ].map(([n, y, across]) => new THREE.Vector3(n, y, across * side))
  );
  const point = new THREE.Vector3();
  const along = new THREE.Vector3();
  const wide = broad ? 0.066 : long ? 0.054 : 0.058;
  const fold = (u: number, v: number) =>
    Math.sin(v * (long ? 30 : 11) + Math.sin(u * 6.3 + cut.seed) * 1.6 + cut.seed) *
    ease(v, 0.1, 0.35);
  return weave({
    columns: Math.round(14 * fine),
    rows: Math.round((long ? 18 : 7) * fine),
    fabric: cut.fabric,
    tint: cut.tint,
    at(u, v) {
      spine.getPointAt(v, point);
      spine.getTangentAt(v, along);
      const turn = u * Math.PI * 2 * side;
      const taper = long ? 1 - 0.34 * v : 1;
      const cuff = long && v > 0.93 && cut.kind !== 'jacket' ? 0.88 : 1;
      const crumple = 1 + (long ? 0.12 : 0.07) * fold(u, v);
      const seam = 0.88 + 0.12 * ease(v, 0, long ? 0.12 : 0.3);
      const flat = cut.depth * (0.4 + 0.5 * ease(v, 0, 0.45)) * (1 - 0.12 * v);
      const r = Math.cos(turn) * wide * taper * cuff * seam * (1 + 0.04 * fold(u, v));
      return [
        point.x + Math.sin(turn) * flat * cuff * crumple,
        point.y - along.z * r,
        point.z + along.y * r
      ];
    },
    shade: (u, v) => 0.88 + 0.16 * fold(u, v) - 0.14 * (1 - ease(v, 0, 0.1)),
    lay: (u, v) =>
      cut.fabric === 'encore' || cut.fabric === 'waves' || cut.fabric === 'burst'
        ? [0.04 + 0.05 * u, 0.86 + 0.1 * v]
        : cut.fabric === 'skyline' || cut.fabric === 'happi'
          ? [0.04 + 0.08 * u, 0.06 + 0.12 * v]
          : [0.2 + 0.6 * u, 0.05 + 0.85 * v * (long ? 1 : 0.4)]
  });
};

const patch = (
  cut: Cut,
  tint: number,
  edges: (v: number) => [number, number],
  [top, bottom]: [number, number],
  lift: number,
  options: { fabric?: Fabric; rows?: number; columns?: number } = {}
) => {
  const { front } = pattern(cut);
  return weave({
    columns: options.columns ?? 2,
    rows: options.rows ?? 12,
    fabric: options.fabric,
    tint,
    at(u, v) {
      const [a, b] = edges(v);
      const edge = u === 0 || u === 1 ? 0.35 : 1;
      return front(
        THREE.MathUtils.lerp(a, b, u),
        THREE.MathUtils.lerp(top, bottom, v),
        lift * edge
      );
    }
  });
};

const collarLine = (cut: Cut) => {
  const { place } = pattern(cut);
  return (angle: number): Point => {
    const facing = Math.cos(angle);
    const [n, y, across] = place(Math.sin(angle) * neck, 0, facing >= 0, 1);
    return [n * Math.abs(facing) ** 0.7, y, across];
  };
};

const neckband = (cut: Cut, tint: number, thick: number, tall: number) => {
  const line = collarLine(cut);
  return weave({
    columns: 24,
    rows: 6,
    tint,
    fabric: cut.kind === 'knit' ? 'rib' : 'plain',
    at(u, v) {
      const angle = u * Math.PI * 2 + Math.PI;
      const [n, y, across] = line(angle);
      const turn = v * Math.PI * 2;
      const out = Math.cos(turn) * thick;
      return [
        n + Math.cos(angle) * out,
        y + 0.001 + Math.sin(turn) * tall * 0.5,
        across + Math.sin(angle) * out
      ];
    }
  });
};

const collar = (cut: Cut, tint: number) => {
  const line = collarLine(cut);
  return weave({
    columns: 26,
    rows: 5,
    tint,
    fabric: cut.fabric,
    at(u, v) {
      const angle = 0.1 + u * (Math.PI * 2 - 0.2);
      const [n, y, across] = line(angle);
      const point = Math.max(0, Math.cos(angle)) ** 5;
      const over = ease(v, 0.2, 1);
      const out = 0.002 + 0.017 * over ** 0.7;
      return [
        n + Math.cos(angle) * out + 0.004 * point,
        y + 0.016 * Math.sin(Math.min(1, v * 2.6) * 1.57) - (0.036 + 0.03 * point) * over,
        across + Math.sin(angle) * out * 0.8 + Math.sign(Math.sin(angle)) * 0.012 * point * over
      ];
    },
    shade: (u, v) => 0.94 + 0.06 * v - 0.02 * Math.cos(u * 6.28),
    lay: (u, v) => [0.2 + 0.6 * u, 0.1 + 0.08 * v]
  });
};

const buttons = (cut: Cut, tint: number, from: number, count: number, gap: number) => {
  const { front } = pattern(cut);
  return Array.from({ length: count }, (_, i) =>
    weave({
      columns: 7,
      rows: 1,
      tint,
      at(u, v) {
        const [n, y, across] = front(0, from - i * gap, 0.0052);
        const turn = -u * Math.PI * 2;
        return [n, y + Math.sin(turn) * 0.0055 * v, across + Math.cos(turn) * 0.0055 * v];
      }
    })
  );
};

export const tailor = (cut: Cut, fine = 1) => {
  const pieces = [body(cut, fine)];
  const tint = cut.tint ?? 0xffffff;
  const trim = cut.trim ?? tint;
  if (cut.kind === 'trousers') {
    pieces.push(
      patch(cut, trim, () => [-0.004, 0.004], [-0.17, -cut.length + 0.01], 0.002, { columns: 1 })
    );
    return pieces;
  }
  pieces.push(sleeve(cut, 1, fine), sleeve(cut, -1, fine));
  if (cut.kind === 'tee') pieces.push(neckband(cut, trim, 0.0032, 0.016));
  if (cut.kind === 'knit') pieces.push(neckband(cut, trim, 0.005, 0.024));
  if (cut.kind === 'shirt') {
    pieces.push(
      collar(cut, cut.fabric === 'plain' ? trim : 0xffffff),
      patch(cut, trim, () => [-0.014, 0.014], [-0.125, -cut.length + 0.02], 0.004, {
        fabric: cut.fabric === 'plain' ? 'plain' : undefined
      }),
      patch(cut, trim, () => [0.055, 0.125], [-0.24, -0.32], 0.004, { rows: 3 }),
      ...buttons(cut, 0xf3eee2, -0.15, 7, 0.085)
    );
  }
  if (cut.kind === 'hoodie') {
    pieces.push(
      neckband(cut, trim, 0.0125, 0.036),
      weave({
        columns: 14,
        rows: 10,
        tint,
        at(u, v) {
          const [turn, rise] = [u * Math.PI * 2, v * Math.PI];
          const round = Math.sin(rise);
          return [
            -0.034 + 0.03 * round * Math.cos(turn),
            -0.105 + 0.092 * Math.cos(rise),
            0.1 * round * Math.sin(turn) * (1 - 0.35 * v)
          ];
        },
        shade: (u, v) => 0.94 + 0.08 * Math.sin(v * 13 + u * 5)
      }),
      patch(
        cut,
        trim,
        (v) => [-0.1 - 0.035 * v, 0.1 + 0.035 * v],
        [-cut.length + 0.24, -cut.length + 0.08],
        0.006,
        { columns: 6, rows: 4 }
      ),
      ...[-0.026, 0.026].map((across) =>
        patch(cut, 0xe9e4d8, () => [across - 0.0028, across + 0.0028], [-0.13, -0.29], 0.007)
      )
    );
  }
  if (cut.kind === 'jacket') {
    for (const side of [-1, 1])
      pieces.push(
        patch(
          cut,
          trim,
          (v) => [
            side * THREE.MathUtils.lerp(0.05, 0.003, v),
            side * THREE.MathUtils.lerp(0.082, 0.012, v) +
              side * 0.03 * Math.sin(v * Math.PI) ** 0.6
          ],
          [-0.085, -0.36],
          0.007,
          { columns: 3 }
        ),
        patch(cut, trim, () => [side * 0.075, side * 0.165], [-0.5, -0.525], 0.005, { rows: 2 })
      );
    pieces.push(
      patch(cut, 0xeef0ee, (v) => [-0.05 * (1 - v), 0.05 * (1 - v)], [-0.1, -0.35], 0.003),
      patch(cut, 0x15161a, () => [-0.0016, 0.0016], [-0.36, -cut.length + 0.004], 0.003, {
        columns: 1
      }),
      ...buttons(cut, 0x2a2622, -0.4, 3, 0.1)
    );
  }
  if (cut.kind === 'happi') {
    for (const side of [-1, 1])
      pieces.push(
        patch(
          cut,
          trim,
          (v) => [side * THREE.MathUtils.lerp(0.052, 0.006, v), side * (0.092 - 0.038 * v)],
          [-0.078, -cut.length + 0.004],
          0.007,
          { columns: 3 }
        )
      );
  }
  return pieces;
};
