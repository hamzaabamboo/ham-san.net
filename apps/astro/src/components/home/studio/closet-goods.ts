import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cord, dye, sheet } from './dye';
import type { Point } from './parts';
import { slab } from './sculpt';

const block = (tint: number, at: Point, size: Point, radius = 0.004, bevel = 1, turn = 0) =>
  dye(new RoundedBoxGeometry(...size, bevel, Math.min(radius, ...size.map((n) => n / 2))), tint, {
    at,
    turn: [0, turn, 0]
  });

const crate = (tint: number, lid: number, at: Point, turn: number) => {
  const [x, y, z] = at;
  return [
    block(tint, [x, y + 0.095, z], [0.33, 0.19, 0.27], 0.012, 2, turn),
    block(lid, [x, y + 0.2, z], [0.345, 0.046, 0.285], 0.01, 2, turn),
    block(0xf3eddf, [x, y + 0.1, z - 0.1355], [0.09, 0.05, 0.004], 0.002, 1, turn),
    block(0x8d8a84, [x, y + 0.066, z - 0.1365], [0.07, 0.007, 0.006], 0.002, 1, turn)
  ];
};

const knits = (tints: number[], x: number, y: number, z: number) =>
  tints.flatMap((tint, i) => {
    const wide = 0.27 - (i % 2) * 0.012;
    const turn = 0.05 * Math.sin(i * 2.4 + x * 9);
    return [0, 1].map((layer) => {
      const fold = new RoundedBoxGeometry(wide, 0.032, 0.25, 2, 0.0155);
      const { position } = fold.attributes;
      for (let k = 0; k < position.count; k++) {
        const [px, pz] = [position.getX(k), position.getZ(k)];
        position.setY(
          k,
          position.getY(k) + 0.0035 * Math.sin(px * 31 + i * 2) - 0.09 * px * px + 0.002 * pz
        );
      }
      return dye(fold, new THREE.Color(tint).multiplyScalar(layer ? 1 : 0.86).getHex(), {
        at: [x + 0.004 * Math.sin(i * 5), y + 0.018 + i * 0.062 + layer * 0.029, z - layer * 0.004],
        turn: [0, turn, 0]
      });
    });
  });

const cap = (tint: number, at: Point, turn: number) => {
  const crown = sheet(24, 9, (u, v) => {
    const angle = u * Math.PI * 2;
    const rise = v * 1.5;
    const seam = 1 - 0.018 * Math.abs(Math.cos(angle * 3)) ** 8;
    return [
      Math.cos(angle) * Math.cos(rise) * 0.086 * seam,
      Math.sin(rise) * 0.098,
      Math.sin(angle) * Math.cos(rise) * 0.096 * seam
    ];
  });
  const brim = sheet(16, 5, (u, v) => {
    const angle = Math.PI * (1.08 + 0.84 * u);
    const reach = 1 + 0.82 * v * Math.sin((u * 0.8 + 0.1) * Math.PI) ** 0.7;
    return [
      Math.cos(angle) * 0.087 * (1 + 0.05 * v),
      0.012 - 0.02 * v - 0.016 * v * (2 * u - 1) ** 2,
      Math.sin(angle) * 0.094 * reach
    ];
  });
  const where = { at, turn: [0, turn, 0] as Point };
  return [
    dye(crown, tint, where),
    dye(brim, 0xe0a02f, where),
    dye(new THREE.SphereGeometry(0.0065, 10, 6), tint, { at: [at[0], at[1] + 0.098, at[2]] })
  ];
};

const drawers = (x: number, z: number) => {
  const shell = 0xe9e4d8;
  const parts = [
    block(shell, [x, 0.315, z + 0.01], [0.46, 0.56, 0.36], 0.006, 2),
    block(0x3b3833, [x, 0.315, z - 0.171], [0.436, 0.532, 0.004], 0.001)
  ];
  for (let i = 0; i < 3; i++) {
    const y = 0.138 + i * 0.177;
    parts.push(
      block(0xf5f1e7, [x, y, z - 0.18], [0.432, 0.169, 0.02], 0.005, 2),
      block(0xb98a55, [x, y + 0.045, z - 0.196], [0.11, 0.013, 0.016], 0.005, 2)
    );
  }
  return parts;
};

const suitcase = (
  tint: number,
  trim: number,
  [x, y, z]: Point,
  [wide, tall, deep]: Point,
  turn: number
) => {
  const local: THREE.BufferGeometry[] = [];
  const add = (hue: number, at: Point, size: Point, radius: number, bevel = 1) =>
    local.push(block(hue, at, size, radius, bevel));
  add(tint, [0, tall / 2 + 0.045, 0], [wide, tall, deep], 0.045, 3);
  add(trim, [0, tall / 2 + 0.045, 0], [wide + 0.004, tall + 0.004, 0.012], 0.046, 1);
  const shade = new THREE.Color(tint).multiplyScalar(0.72).getHex();
  for (let i = 0; i < 7; i++) {
    const at = (i - 3) * ((wide - 0.1) / 6);
    add(shade, [at, tall / 2 + 0.045, -deep / 2], [0.016, tall - 0.1, 0.009], 0.004);
  }
  add(trim, [0, tall + 0.055, 0], [0.13, 0.012, 0.026], 0.005, 2);
  for (const side of [-1, 1]) {
    add(trim, [side * 0.06, tall + 0.048, 0], [0.014, 0.018, 0.024], 0.004);
    add(0x9a9da1, [side * 0.1, tall + 0.05, 0.05], [0.018, 0.03, 0.012], 0.003);
    for (const back of [-1, 1])
      local.push(
        dye(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), 0x1b1c1e, {
          at: [side * (wide / 2 - 0.05), 0.024, back * (deep / 2 - 0.045)],
          turn: [0, 0, Math.PI / 2]
        })
      );
  }
  const seat = new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z);
  return local.map((piece) => piece.applyMatrix4(seat));
};

type Shoe = { upper: number; sole: number; lace: number; ankle: number; lift: number };

const shoe = ({ upper, sole, lace, ankle, lift }: Shoe, side: number) => {
  const width = (t: number) =>
    0.0365 + 0.0125 * Math.sin(Math.min(1, Math.max(0, t - 0.2) / 0.62) * Math.PI);
  const end = (t: number) =>
    Math.min(1, (t / 0.09) ** 0.5) * Math.min(1, Math.max(0, (1 - t) / 0.2) ** 0.5);
  const high = (t: number) =>
    THREE.MathUtils.lerp(ankle, 0.044, THREE.MathUtils.smoothstep(t, 0.28, 0.8)) *
    (0.55 + 0.45 * end(t));
  const shell = sheet(14, 18, (u, v) => {
    const angle = Math.PI * u;
    const w = width(v) * end(v);
    const lean = 0.004 * side * Math.sin(v * Math.PI);
    return [
      Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.7 * w + lean,
      lift + Math.sin(angle) ** 0.62 * high(v),
      0.135 - v * 0.27
    ];
  });
  const outline = Array.from({ length: 28 }, (_, i) => {
    const t = i / 14;
    const v = t <= 1 ? t : 2 - t;
    return new THREE.Vector2(
      (t <= 1 ? 1 : -1) * (width(v) * end(v) + 0.003) + 0.004 * side * Math.sin(v * Math.PI),
      v * 0.276 - 0.138
    );
  });
  const base = slab(new THREE.Shape(outline), lift, 0.002, 1).rotateX(-Math.PI / 2);
  const pieces = [
    dye(shell, upper),
    dye(base, sole, { at: [0, lift / 2, 0] }),
    dye(new THREE.CircleGeometry(0.03, 18), 0x191715, {
      at: [0, lift + ankle * 0.985, 0.075],
      turn: [-Math.PI / 2 - 0.16, 0, 0],
      scale: [0.86, 1.35, 1]
    })
  ];
  if (lace)
    for (let i = 0; i < 4; i++) {
      const v = 0.42 + i * 0.075;
      pieces.push(
        dye(new RoundedBoxGeometry(0.036 - i * 0.002, 0.005, 0.008, 1, 0.002), lace, {
          at: [0, lift + high(v) * 1.005, 0.135 - v * 0.27],
          turn: [-0.42, 0, 0]
        })
      );
    }
  return pieces;
};

const pairs = (z: number) =>
  (
    [
      [2.19, { upper: 0xf0ede4, sole: 0xf7f5ef, lace: 0xd9853b, ankle: 0.072, lift: 0.026 }],
      [2.38, { upper: 0x4a2f20, sole: 0x1d1916, lace: 0, ankle: 0.068, lift: 0.017 }],
      [2.565, { upper: 0x34496a, sole: 0xf1ece0, lace: 0xf1ece0, ankle: 0.104, lift: 0.024 }]
    ] as [number, Shoe][]
  ).flatMap(([x, look], i) =>
    [-1, 1].flatMap((side) => {
      const seat = new THREE.Matrix4()
        .makeRotationY(side * -0.06 + 0.05 * Math.sin(i * 3))
        .setPosition(x + side * 0.05, 0.026, z + (side > 0 ? 0.008 : 0) * (i + 1));
      return shoe(look, side).map((piece) => piece.applyMatrix4(seat));
    })
  );

export const goods = [
  () => [
    block(0xd9c3a0, [2.31, 1.8, 2.225], [1.8, 0.022, 0.385], 0.003, 1),
    block(0xc9ae86, [2.31, 1.775, 2.4], [1.8, 0.05, 0.02], 0.002),
    ...crate(0xd8c8ac, 0xe6dac3, [1.67, 1.812, 2.235], 0.03),
    ...crate(0x5f7280, 0x74889a, [2.06, 1.812, 2.24], -0.04)
  ],
  () => [
    ...knits([0xd9c9ad, 0x2f4262, 0x5c7358], 2.47, 1.812, 2.21),
    ...knits([0xb55f3c, 0x9ea3a6], 2.8, 1.812, 2.215),
    ...cap(0x26304a, [2.81, 1.936, 2.21], 0.35)
  ],
  () => drawers(2.9, 2.2),
  () => [
    ...suitcase(0x2b2e35, 0x8d9196, [1.66, 0.024, 2.2], [0.42, 0.62, 0.25], 0.05),
    ...suitcase(0xe8e5dc, 0xb9b5aa, [2.0, 0.024, 2.27], [0.33, 0.47, 0.2], -0.12)
  ],
  () => pairs(1.985)
];

export const hanger = (tint: number, bar: boolean) => {
  const arms = cord(
    [
      [0, -0.128, -0.17],
      [0, -0.098, -0.09],
      [0, -0.06, 0],
      [0, -0.098, 0.09],
      [0, -0.128, 0.17]
    ],
    0.0052,
    14,
    6
  );
  if (!bar) return [dye(arms, tint)];
  const base = cord(
    [
      [0, -0.128, -0.17],
      [0, -0.146, -0.15],
      [0, -0.146, 0.15],
      [0, -0.128, 0.17]
    ],
    0.005,
    14,
    6
  );
  return [dye(arms, tint), dye(base, tint)];
};
