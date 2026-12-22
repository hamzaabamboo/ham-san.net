import * as THREE from 'three';
import type { Point } from './parts';
import { ground, motion, skin, type Mason } from './mason';
import { shadowArea } from './scenery';

const pole = { color: 0xb9b4aa };
const metal = { color: 0x8c9194 };

export const road = (m: Mason, from: number, to: number) => {
  m.place(0, ground, 0);
  const strip = (near: number, deep: number, y: number, color: number) => {
    const steps = Math.max(1, Math.round((to - from) / 12));
    for (let i = 0; i < steps; i++) {
      const [a, b] = [i, i + 1].map((k) => from + ((to - from) * k) / steps);
      m.face(
        [
          [a, y, near],
          [b, y, near],
          [b, y, deep],
          [a, y, deep]
        ],
        { color, skin: skin.ground }
      );
    }
  };
  strip(-2, -6.1, 0.02, 0xc3bfb4);
  strip(-6.1, -6.9, 0.12, 0xd3cfc5);
  strip(-6.9, -7.25, 0.05, 0xa9a7a1);
  strip(-7.25, -12.35, 0, 0x77787c);
  strip(-12.35, -12.7, 0.05, 0xa9a7a1);
  strip(-12.7, -14, 0.12, 0xd3cfc5);
  strip(-14, -40, 0.02, 0xbab39f);
  for (const z of [-7.55, -12.05]) strip(z + 0.07, z - 0.07, 0.02, 0xf2f1ec);
  for (let x = Math.ceil(from / 5) * 5; x < to; x += 5)
    if (x !== 5)
      m.block([x, 0.03, -9.8], [2.2, 0.001, 0.13], { color: 0xf2f1ec, skin: skin.ground }, 't');
};

export const crossing = (m: Mason, x: number) => {
  m.place(x, ground + 0.03, 0);
  for (let i = 0; i < 6; i++)
    m.block(
      [0, 0, -7.95 - i * 0.74],
      [2.6, 0.001, 0.4],
      { color: 0xf4f3ee, skin: skin.ground },
      't'
    );
};

export const hedge = (m: Mason, from: number, to: number, z: number, wall = 0xcac5b9) => {
  m.place((from + to) / 2, ground, z);
  m.block([0, 0, 0], [to - from, 1.15, 0.18], { color: wall, skin: skin.siding }, 'flrt');
  m.block([0, 1.15, 0], [to - from + 0.06, 0.07, 0.26], { color: 0xe0dcd2 }, 'flrt');
};

export const tree = (m: Mason, x: number, z: number, tall: number, color: number, detail = 1) => {
  m.place(x, ground, z);
  m.drum([0, 0, 0], tall * 0.035, tall * 0.55, { color: 0x7c6350 }, 6, tall * 0.02);
  const crown = tall * 0.27;
  const puffs: [number, number, number, number][] = [
    [0, 0.72, 0, 1],
    [-0.75, 0.58, 0.2, 0.72],
    [0.72, 0.6, 0.1, 0.76],
    [0.15, 0.55, 0.62, 0.7],
    [-0.25, 0.9, 0.12, 0.66],
    [0.35, 0.84, -0.3, 0.62]
  ];
  for (const [i, [dx, y, dz, r]] of puffs.entries())
    m.blob(
      [dx * crown, y * tall, dz * crown],
      [r * crown, r * crown * 0.86, r * crown],
      { color, skin: skin.leaf, shade: 0.9 + 0.1 * (i % 2) },
      detail
    );
};

export const bush = (m: Mason, x: number, z: number, size: number, color: number) => {
  m.place(x, ground, z);
  for (const [dx, r] of [
    [-0.7, 0.8],
    [0.1, 1],
    [0.8, 0.75]
  ])
    m.blob([dx * size, r * size * 0.62, 0], [r * size, r * size * 0.8, r * size * 0.8], {
      color,
      skin: skin.leaf
    });
};

export const poleTop = 10.6;
export const utilityPole = (m: Mason, x: number, z: number, detailed: boolean) => {
  m.place(x, ground, z);
  m.drum([0, 0, 0], 0.17, poleTop + 0.9, pole, detailed ? 10 : 6, 0.11);
  for (const [i, y] of [poleTop, poleTop - 0.75].entries()) {
    m.block([0, y, 0.14], [i ? 1.5 : 1.9, 0.09, 0.09], metal, 'flrtb');
    for (const side of [-0.8, -0.35, 0.35, 0.8])
      if (!i || Math.abs(side) > 0.5)
        m.drum([side * (i ? 0.85 : 1), y + 0.09, 0.14], 0.045, 0.17, { color: 0xf0eee8 }, 5);
  }
  if (!detailed) return;
  m.drum([0.42, poleTop - 2.5, 0.12], 0.27, 0.85, { color: 0xa7abac }, 10);
  m.drum([0.42, poleTop - 1.66, 0.12], 0.05, 0.14, { color: 0xf0eee8 }, 5);
  m.block([-0.32, poleTop - 3.4, 0.1], [0.34, 0.5, 0.24], { color: 0xc9cbc8 }, 'flrt');
  for (let i = 0; i < 9; i++) m.block([0, 2.2 + i * 0.5, 0], [0.62, 0.035, 0.035], metal, 'ft');
  m.block([0, 0.9, 0], [0.37, 1.2, 0.37], { color: 0xe2b93b }, 'flr');
  for (let i = 0; i < 3; i++)
    m.block([0, 1.05 + i * 0.36, 0], [0.39, 0.16, 0.39], { color: 0x35373b }, 'flr');
};

export const lampAt = (x: number, z: number): Point => [x + 0.1, ground + 5.75, z + 1.45];
export const streetLamp = (m: Mason, x: number, z: number) => {
  m.place(x, ground, z);
  m.tube(
    [
      [0, 5.7, 0.1],
      [0.05, 5.98, 0.7],
      [0.1, 6, 1.3]
    ],
    0.04,
    metal,
    5
  );
  m.block([0.1, 5.9, 1.5], [0.24, 0.12, 0.62], { color: 0xd9dcdb }, 'flrt');
  m.block([0.1, 5.86, 1.5], [0.2, 0.045, 0.54], { color: 0xf8f1de, skin: skin.lamp }, 'flrb');
  m.face(
    [
      [0, 5.85, 1.23],
      [0.2, 5.85, 1.23],
      [0.2, 5.85, 1.77],
      [0, 5.85, 1.77]
    ],
    { color: 0xf8f1de, skin: skin.lamp }
  );
};

export const wires = (m: Mason, posts: [number, number][], phone: boolean) => {
  m.place(0, ground, 0);
  const runs = phone
    ? [
        [-0.8, poleTop + 0.26, 0.5],
        [0.8, poleTop + 0.26, 0.5],
        [0, poleTop - 2.9, 0.75]
      ]
    : [
        [-0.8, poleTop + 0.26, 0.5],
        [-0.3, poleTop + 0.26, 0.55],
        [0.8, poleTop + 0.26, 0.5],
        [-0.65, poleTop - 0.49, 0.62],
        [0.65, poleTop - 0.49, 0.6],
        [0, poleTop - 2.9, 0.8]
      ];
  for (let i = 1; i < posts.length; i++)
    for (const [side, y, sag] of runs) {
      const [[ax, az], [bx, bz]] = [posts[i - 1], posts[i]];
      const steps = phone ? 6 : 10;
      m.tube(
        Array.from({ length: steps + 1 }, (_, k): Point => {
          const t = k / steps;
          return [
            ax + (bx - ax) * t + side * 0.1,
            y - sag * 4 * t * (1 - t),
            az + (bz - az) * t + 0.14 + side * 0.55
          ];
        }),
        y < poleTop - 2 ? 0.024 : 0.013,
        { color: 0x33363b }
      );
    }
};

export const vendingMachine = (m: Mason, x: number, z: number, color: number) => {
  m.place(x, ground + 0.1, z);
  m.block([0, 0.06, -0.38], [1.05, 1.86, 0.76], { color }, 'lrt');
  m.face(
    [
      [-0.525, 0.06, 0],
      [0.525, 0.06, 0],
      [0.525, 1.92, 0],
      [-0.525, 1.92, 0]
    ],
    { color, skin: skin.vending },
    [1, 1]
  );
  m.block([0, 0, -0.38], [1, 0.08, 0.7], { color: 0x3a3c40 }, 'flr');
};

export const recycling = (m: Mason, x: number, z: number) => {
  m.place(x, ground + 0.1, z);
  m.block([0, 0, 0], [0.5, 0.95, 0.42], { color: 0x5d8fb8 }, 'flrt');
  m.block([0, 0.95, 0], [0.54, 0.14, 0.46], { color: 0xe9e9e4 }, 'flrt');
  m.drum([0, 1.03, 0.235], 0.07, 0.01, { color: 0x2b2d30 }, 8);
};

export const bicycle = (m: Mason, x: number, z: number, color: number, yaw: number) => {
  m.place(x, ground + 0.12, z, yaw);
  const tyre = { color: 0x34363a };
  const body = { color };
  for (const at of [-0.53, 0.53]) {
    m.tube(
      Array.from({ length: 17 }, (_, i): Point => {
        const angle = (i / 16) * Math.PI * 2;
        return [at + Math.cos(angle) * 0.32, 0.34 + Math.sin(angle) * 0.32, 0];
      }),
      0.022,
      tyre,
      4
    );
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI;
      m.tube(
        [
          [at - Math.cos(angle) * 0.31, 0.34 - Math.sin(angle) * 0.31, 0],
          [at + Math.cos(angle) * 0.31, 0.34 + Math.sin(angle) * 0.31, 0]
        ],
        0.006,
        { color: 0xc4c8ca }
      );
    }
  }
  const joints: [Point, Point, number][] = [
    [[-0.53, 0.34, 0], [-0.12, 0.33, 0], 0.018],
    [[-0.12, 0.33, 0], [-0.24, 0.82, 0], 0.022],
    [[-0.53, 0.34, 0], [-0.21, 0.7, 0], 0.016],
    [[-0.12, 0.33, 0], [0.36, 0.7, 0], 0.026],
    [[0.53, 0.34, 0], [0.33, 0.98, 0], 0.02],
    [[0.33, 0.98, -0.26], [0.33, 0.98, 0.26], 0.016],
    [[0.33, 0.98, 0.26], [0.16, 0.95, 0.27], 0.018],
    [[0.33, 0.98, -0.26], [0.16, 0.95, -0.27], 0.018]
  ];
  for (const [a, b, r] of joints) m.tube([a, b], r, body, 4);
  m.block([-0.26, 0.82, 0], [0.26, 0.07, 0.16], { color: 0x4a3a30 }, 'flrt');
  m.block([-0.55, 0.7, 0], [0.4, 0.025, 0.15], metal, 'flrtk');
  m.block([0.53, 0.72, 0], [0.3, 0.24, 0.34], { color: 0xa98a63 }, 'flrk');
};

export const crow = (m: Mason, seed: number) => {
  m.place(0, 0, 0);
  const coat = { color: 0x24272e, motion: motion.glide, seed };
  const wing = { ...coat, motion: motion.flap };
  m.blob([0, 0, 0], [0.11, 0.1, 0.27], coat, 0);
  m.blob([0, 0.04, -0.27], [0.07, 0.07, 0.11], coat, 0);
  m.face(
    [
      [-0.05, 0, 0.2],
      [0.05, 0, 0.2],
      [0.11, 0, 0.5],
      [-0.11, 0, 0.5]
    ],
    coat
  );
  for (const side of [-1, 1]) {
    m.face(
      [
        [side * 0.06, 0.02, 0.14],
        [side * 0.06, 0.02, -0.14],
        [side * 0.36, 0.02, -0.16],
        [side * 0.34, 0.02, 0.17]
      ],
      wing
    );
    m.face(
      [
        [side * 0.34, 0.02, 0.17],
        [side * 0.36, 0.02, -0.16],
        [side * 0.68, 0.02, 0.02],
        [side * 0.62, 0.02, 0.2]
      ],
      wing
    );
  }
};

type Shade = { x: number; z: number; w: number; d: number; tall: number };
export const shadowSheet = (size: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  return map;
};

export const castShadows = (map: THREE.CanvasTexture<HTMLCanvasElement>, shades: Shade[]) => {
  const canvas = map.image;
  const size = canvas.width;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#000';
  context.fillRect(0, 0, size, size / 2);
  const [sx, sz] = [size / shadowArea.width, size / 2 / shadowArea.depth];
  context.fillStyle = '#fff';
  context.filter = `blur(${size / 700}px)`;
  context.beginPath();
  for (const { x, z, w, d, tall } of shades) {
    const [dx, dz] = [tall * 0.62, tall * 0.1];
    const outline = [
      [x - w / 2, z + d / 2],
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2 + dx, z - d / 2 + dz],
      [x + w / 2 + dx, z + d / 2 + dz],
      [x - w / 2 + dx, z + d / 2 + dz]
    ];
    outline.forEach(([px, pz], i) => {
      const at = [(px - shadowArea.x) * sx, (pz - shadowArea.z) * sz] as const;
      if (i) context.lineTo(...at);
      else context.moveTo(...at);
    });
    context.closePath();
  }
  context.fill('nonzero');
  map.needsUpdate = true;
};
