import type { Point } from './parts';
import { skin, type Coat, type Mason } from './mason';

type Face = 'f' | 'l' | 'r';
const washing = [0xf4f1ea, 0x9cc3d8, 0xe9b7a4, 0xf0d58c, 0x7f93b8, 0xd7e3c4, 0xe7e2f0];
const frame = 0xe9ebea;

const chance = (seed: number) => {
  let state = (seed * 7919 + 13) % 2147483647;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
};

const pane = (
  m: Mason,
  face: Face,
  along: number,
  y: number,
  wall: number,
  w: number,
  h: number,
  id: number,
  color = frame
) => {
  if (face !== 'f' && !m.sees(face, wall)) return;
  const at = (u: number, v: number): Point =>
    face === 'f' ? [along + u, y + v, wall] : [wall, y + v, along + (face === 'l' ? u : -u)];
  m.face(
    [at(-w / 2, 0), at(w / 2, 0), at(w / 2, h), at(-w / 2, h)],
    { color, skin: skin.glass, seed: id >> 8, extra: id },
    [1, 1]
  );
};

const laundry = (m: Mason, x: number, y: number, z: number, width: number, seed: number) => {
  const random = chance(seed);
  m.tube(
    [
      [x - width / 2, y, z],
      [x + width / 2, y, z]
    ],
    0.02,
    { color: 0xd8dcdc }
  );
  let at = x - width / 2 + 0.2;
  while (at < x + width / 2 - 0.3) {
    const w = 0.32 + random() * 0.4;
    const color = washing[Math.floor(random() * washing.length)];
    m.cloth(at + w / 2, y, z + 0.03, w, 0.55 + random() * 0.45, color, Math.floor(random() * 200));
    at += w + 0.08 + random() * 0.25;
  }
};

const cooler = (m: Mason, x: number, y: number, z: number) => {
  m.block([x, y, z], [0.8, 0.58, 0.32], { color: 0xe6e6e1 }, 'lrt');
  m.face(
    [
      [x - 0.4, y, z + 0.16],
      [x + 0.4, y, z + 0.16],
      [x + 0.4, y + 0.58, z + 0.16],
      [x - 0.4, y + 0.58, z + 0.16]
    ],
    { color: 0xe6e6e1, skin: skin.fan },
    [1, 1]
  );
};

const antenna = (m: Mason, x: number, y: number, z: number, tall = 1.9) => {
  const coat = { color: 0x9a9da0 };
  m.tube(
    [
      [x, y, z],
      [x, y + tall, z]
    ],
    0.025,
    coat
  );
  m.tube(
    [
      [x - 0.5, y + tall, z + 0.35],
      [x + 0.5, y + tall, z - 0.35]
    ],
    0.018,
    coat
  );
  for (let i = 0; i < 6; i++) {
    const [along, half] = [-0.45 + i * 0.18, 0.34 - i * 0.03];
    m.tube(
      [
        [x + along - half * 0.57, y + tall, z - along * 0.7 - half * 0.82],
        [x + along + half * 0.57, y + tall, z - along * 0.7 + half * 0.82]
      ],
      0.011,
      coat
    );
  }
};

const dish = (m: Mason, x: number, y: number, z: number) => {
  const rim = Array.from({ length: 9 }, (_, i): Point => {
    const angle = (i / 8) * Math.PI * 2;
    return [x + Math.cos(angle) * 0.24, y + Math.sin(angle) * 0.24, z + Math.sin(angle) * 0.07];
  });
  for (let i = 0; i < 8; i++)
    m.face([[x, y, z - 0.07], rim[i], rim[i + 1]], { color: 0xeeeeea, shade: 0.96 });
};

const tank = (m: Mason, x: number, y: number, z: number, color = 0xd9d8cf) => {
  for (const [dx, dz] of [
    [-0.7, -0.6],
    [0.7, -0.6],
    [-0.7, 0.6],
    [0.7, 0.6]
  ])
    m.block([x + dx, y, z + dz], [0.1, 0.9, 0.1], { color: 0x8b8f90 }, 'flr');
  m.block([x, y + 0.9, z], [2, 1.5, 1.7], { color, skin: skin.siding }, 'flrtb');
  m.block([x, y + 2.4, z], [0.6, 0.14, 0.6], { color }, 'flrt');
};

const roof = (
  m: Mason,
  shape: 'side' | 'front' | 'hip',
  [w, y, d]: Point,
  rise: number,
  color: number,
  wall: Coat
) => {
  const coat = { color, skin: skin.kawara };
  const over = 0.45;
  const [l, r, f, k] = [-w / 2 - over, w / 2 + over, over, -d - over];
  const [middle, top] = [-d / 2, y + rise];
  const trim = { color: 0xeae6dc, shade: 0.9 };
  if (shape === 'front') {
    m.face(
      [
        [l, y, k],
        [l, y, f],
        [0, top, f],
        [0, top, k]
      ],
      coat,
      [d + over * 2, Math.hypot(rise, w / 2)]
    );
    m.face(
      [
        [r, y, f],
        [r, y, k],
        [0, top, k],
        [0, top, f]
      ],
      coat,
      [d + over * 2, Math.hypot(rise, w / 2)]
    );
    m.face(
      [
        [-w / 2, y, 0],
        [w / 2, y, 0],
        [0, top - 0.2, 0]
      ],
      wall
    );
    for (const side of [-1, 1])
      m.face(
        [
          [side * r, y - 0.2, f],
          [0, top - 0.2, f],
          [0, top + 0.04, f],
          [side * r, y + 0.04, f]
        ],
        trim
      );
  } else {
    const inset = shape === 'hip' ? Math.min(w, d) * 0.42 : 0;
    m.face(
      [
        [l, y, f],
        [r, y, f],
        [r - inset, top, middle],
        [l + inset, top, middle]
      ],
      coat,
      [w + over * 2, Math.hypot(rise, d / 2)]
    );
    for (const [x, to] of [
      [l, l + inset],
      [r, r - inset]
    ])
      m.face(
        [
          [x, y, x < 0 ? k : f],
          [x, y, x < 0 ? f : k],
          [to, top, middle]
        ],
        inset ? coat : wall
      );
    m.tube(
      [
        [l + inset, top + 0.03, middle],
        [r - inset, top + 0.03, middle]
      ],
      0.13,
      { color, shade: 0.86 },
      5
    );
    m.block([0, y - 0.2, f], [w + over * 2, 0.22, 0.06], trim, 'fb');
  }
};

export const house = (
  m: Mason,
  spec: {
    w: number;
    d: number;
    wall: number;
    tiles: number;
    shape: 'side' | 'front' | 'hip';
    seed: number;
    veranda?: boolean;
    shop?: boolean;
    simple?: boolean;
  }
) => {
  const { w, d, wall, seed, simple } = spec;
  const random = chance(seed);
  const height = 5.7;
  const coat = { color: wall, skin: skin.siding };
  m.block([0, 0, -d / 2], [w, height, d], coat, 'flr', undefined, [0.86, 1]);
  if (!simple) {
    m.block([0, 0, -d / 2], [w + 0.06, 0.4, d + 0.06], { color: 0xb5b1a8 }, 'flr');
    m.block([0, 2.85, 0.01], [w + 0.04, 0.12, 0.06], { color: 0xf0ede4 }, 'ft');
  }
  const columns = Math.max(2, Math.floor(w / 2.6));
  for (let i = 0; i < columns; i++) {
    const x = (i + 0.5 - columns / 2) * (w / columns);
    const low = i === 0 || spec.shop;
    if (!spec.shop)
      if (low) {
        m.block([x, 0.1, 0.03], [0.95, 2.15, 0.08], { color: 0x7a5a42 }, 'flr');
        m.block([x, 2.4, 0.45], [1.7, 0.1, 0.9], { color: 0x8d9296 }, 'flrt');
        m.block([x, 0, 0.4], [1.5, 0.16, 0.8], { color: 0xc6c1b6 }, 'flrt');
      } else pane(m, 'f', x, 0.75, 0.05, 1.6, 1.35, seed * 17 + i);
    pane(m, 'f', x, 3.45, 0.05, 1.55, spec.veranda ? 1.9 : 1.25, seed * 31 + i);
    if (!simple && !spec.veranda)
      m.block([x, 3.36, 0.08], [1.75, 0.08, 0.16], { color: 0xf0ede4 }, 'flrt');
  }
  for (const side of ['l', 'r'] as const)
    for (const [z, y] of [
      [-d * 0.3, 3.6],
      [-d * 0.7, 3.6],
      [-d * 0.45, 0.9]
    ])
      pane(m, side, z, y, side === 'l' ? -w / 2 - 0.05 : w / 2 + 0.05, 1.1, 1, seed * 41 + z * 9);
  if (spec.veranda) {
    const wide = w * 0.8;
    m.block([0, 2.95, 0.55], [wide, 0.14, 1.1], { color: 0xd9d5cb }, 'flrt');
    m.block([0, 3.05, 1.05], [wide, 0.95, 0.08], { color: 0xf2efe6 }, 'flrt');
    for (const side of [-1, 1])
      m.block([(side * wide) / 2, 3.05, 0.55], [0.08, 0.95, 1.06], { color: 0xf2efe6 }, 'flrt');
    if (!simple) laundry(m, 0, 4.95, 0.75, wide * 0.8, seed);
  }
  if (spec.shop) {
    m.block([0, 0.1, 0.02], [w * 0.86, 2.4, 0.06], { color: 0x6b4a34 }, 'flr');
    for (let i = 0; i < 4; i++) pane(m, 'f', (i - 1.5) * w * 0.2, 0.2, 0.09, w * 0.19, 2, 900 + i);
    m.block([0, 2.55, 0.5], [w * 0.94, 0.1, 1.05], { color: 0x55606a, skin: skin.kawara }, 'flrt');
    for (let i = 0; i < 5; i++)
      m.cloth((i - 2) * 0.62, 2.42, 0.36, 0.58, 0.82, i % 2 ? 0x2f4b77 : 0x34527f, 40);
  }
  roof(m, spec.shape, [w, height, d], simple ? 1.7 : 1.9, spec.tiles, coat);
  if (simple) return;
  antenna(m, w * 0.22, height + 1.5, -d * 0.45);
  cooler(m, w / 2 - 0.7, random() > 0.5 ? 0 : 0.02, 0.45);
};

export const flats = (
  m: Mason,
  spec: {
    w: number;
    d: number;
    floors: number;
    bays: number;
    wall: Coat;
    parapet: number;
    seed: number;
    simple?: boolean;
  }
) => {
  const { w, d, floors, bays, wall, seed, simple } = spec;
  const random = chance(seed);
  const [storey, bay] = [2.85, w / bays];
  const top = floors * storey + 0.9;
  m.block([0, 0, -d / 2], [w, top, d], wall, 'lrt');
  const parapet = { color: spec.parapet };
  for (const side of ['l', 'r'] as const)
    for (let floor = 0; floor < floors; floor++)
      for (const z of [-d * 0.3, -d * 0.68])
        pane(
          m,
          side,
          z,
          floor * storey + 0.9,
          side === 'l' ? -w / 2 - 0.06 : w / 2 + 0.06,
          0.9,
          1.2,
          seed * 23 + floor * 7 + Math.round(z)
        );
  for (let floor = 0; floor < floors; floor++) {
    const y = floor * storey;
    m.block([0, y, -0.1], [w, storey, 0.2], wall, 'f', undefined, [1, 0.66]);
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * bay;
      pane(m, 'f', x, y + 0.2, 0.06, bay * 0.66, 2, seed * 67 + floor * 13 + i);
      if (simple || !floor) continue;
      if (random() > 0.35) cooler(m, x - bay * 0.26, y + 0.12, 0.5);
      const mood = random();
      if (mood > 0.6) laundry(m, x + bay * 0.08, y + 2.15, 0.85, bay * 0.66, seed + floor * 9 + i);
      else if (mood > 0.42) dish(m, x + bay * 0.3, y + 1.4, 1.32);
    }
    if (!floor) continue;
    m.block([0, y - 0.06, 0.6], [w, 0.18, 1.2], { color: 0xdedbd2 }, 'flrtb');
    m.block([0, y + 0.1, 1.17], [w, 0.95, 0.09], parapet, 'flrt');
    if (!simple) m.block([0, y + 1.05, 1.17], [w, 0.05, 0.13], { color: 0xf3f1ea }, 'flrt');
    for (let i = 0; i <= bays; i++)
      m.block([(i - bays / 2) * bay, y, 0.58], [0.1, storey - 0.15, 1.12], parapet, 'flr');
  }
  m.block([0, top - 0.2, 0.55], [w + 0.1, 0.2, 1.3], { color: spec.parapet }, 'flrtb');
  m.block([-w * 0.24, top, -d * 0.5], [w * 0.26, 2.5, d * 0.36], wall, 'flrt');
  pane(m, 'f', -w * 0.24, top + 0.2, -d * 0.32 + 0.05, 0.9, 1.9, seed * 5, 0x8f7763);
  if (simple) return;
  tank(m, w * 0.2, top, -d * 0.45);
  antenna(m, -w * 0.05, top, -d * 0.3, 2.6);
};

export const brickBlock = (m: Mason, w: number, d: number, floors: number, seed: number) => {
  const brick = { color: 0xc48f6c, skin: skin.brick };
  const stone = { color: 0xece4d8 };
  const storey = 2.9;
  const top = floors * storey + 0.7;
  m.block([0, 0, -d / 2], [w, top, d], brick, 'flrt', undefined, [0.92, 1]);
  m.block([0, 0, -d / 2], [w + 0.1, 0.9, d + 0.1], { color: 0x9c8d80 }, 'flrt');
  m.block([0, top - 0.12, -d / 2], [w + 0.16, 0.3, d + 0.16], stone, 'flrtb');
  for (let floor = 0; floor < floors; floor++) {
    const y = floor * storey + 0.9;
    if (floor) m.block([0, y - 0.62, 0], [w + 0.05, 0.09, 0.08], stone, 'flrt');
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * w * 0.31;
      pane(m, 'f', x, y + 0.1, 0.05, 1.8, 1.4, seed * 71 + floor * 5 + i);
      m.block([x, y + 1.5, 0.11], [2.1, 0.14, 0.24], stone, 'flrtb');
      m.block([x, y, 0.07], [1.95, 0.09, 0.16], stone, 'flrt');
    }
    for (const side of ['l', 'r'] as const)
      for (const z of [-d * 0.28, -d * 0.68])
        pane(
          m,
          side,
          z,
          y + 0.1,
          side === 'l' ? -w / 2 - 0.05 : w / 2 + 0.05,
          1.3,
          1.3,
          floor * 9 + 7
        );
  }
  m.block([-w * 0.12, top + 0.15, -d * 0.45], [w * 0.36, 2.4, d * 0.4], brick, 'flrt');
  for (let i = 0; i <= 14; i++)
    m.block(
      [(i / 14 - 0.5) * w, top + 0.15, -0.12],
      [0.05, 0.95, 0.05],
      { color: 0xdfe2e2 },
      'flr'
    );
  m.block([0, top + 1.08, -0.12], [w, 0.06, 0.07], { color: 0xdfe2e2 }, 'flrtb');
  tank(m, w * 0.28, top + 0.15, -d * 0.55, 0xc9d3d6);
};

export const tower = (
  m: Mason,
  w: number,
  d: number,
  floors: number,
  color: number,
  style: number,
  seed: number
) => {
  const storey = 3.1;
  const height = floors * storey;
  const cells = Math.max(2, Math.round(w / (style === 2 ? 2.4 : 3.2)));
  const coat = { color, skin: skin.grid, extra: style, seed };
  m.block([0, 0, -d / 2], [w, height, d], coat, 'flrt', [cells, floors]);
  m.block([0, height, -d / 2], [w * 0.98, 1, d * 0.98], { color, shade: 0.92 }, 'flr');
  m.block([w * 0.18, height + 0.6, -d * 0.5], [w * 0.3, 3, d * 0.4], { color, shade: 0.96 }, 'flr');
  return height;
};
