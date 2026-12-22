import * as THREE from 'three';
import { box, button, count, knurl, pad, turned, upright, type Bins } from './camera-tools';
import { cord, dye, sheet } from './dye';
import type { Point } from './parts';
import { surface, tile } from './sculpt';

const ease = THREE.MathUtils.smoothstep;
const [floor, roof] = [-44, 45];
const ink = 0x1d1e21;
const [forward, back]: Point[] = [
  [-Math.PI / 2, 0, 0],
  [Math.PI / 2, 0, 0]
];

const outline = (points: [number, number][], smooth: number) =>
  new THREE.Shape(
    new THREE.CatmullRomCurve3(
      points.map(([x, y]) => new THREE.Vector3(x, y, 0)),
      true,
      'catmullrom',
      smooth
    )
      .getPoints(points.length * 3)
      .slice(0, -1)
      .map(({ x, y }) => new THREE.Vector2(x, y))
  );

type Rail = { x: number; z: number; nx: number; nz: number }[];

const rail = (points: [number, number][], samples: number): Rail => {
  const line = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.42
  ).getSpacedPoints(samples);
  return line.slice(0, samples).map(({ x, z }, i) => {
    const [a, b] = [line[(i + samples - 1) % samples], line[(i + 1) % samples]];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    return { x, z, nx: (b.z - a.z) / length, nz: -(b.x - a.x) / length };
  });
};

const plan: [number, number][] = [
  [-20, 27],
  [-43, 26.5],
  [-50.5, 20],
  [-51.5, 4],
  [-51.5, -8],
  [-48, -15],
  [-38, -17.5],
  [0, -18],
  [26, -18],
  [35, -18.5],
  [43, -21.5],
  [50, -29],
  [59, -36],
  [69, -36.5],
  [77, -30],
  [80.5, -14],
  [80.7, 10],
  [78, 21],
  [70, 26],
  [30, 27.5]
];

const hull =
  (outer: Rail) =>
  (i: number, y: number, lift: number): Point => {
    const { x, z, nx, nz } = outer[((i % outer.length) + outer.length) % outer.length];
    const low = Math.max(0, floor + 5 - y) / 5;
    const high = Math.max(0, y - (roof - 6)) / 6;
    const inset =
      5 * (1 - Math.sqrt(1 - Math.min(1, low) ** 2)) +
      6 * (1 - Math.sqrt(1 - Math.min(1, high) ** 2));
    const grip = ease(x, 38, 52) * ease(-z, 14, 24);
    const lean = 1 - 0.2 * grip * ease(y, 14, 45);
    const sag =
      0.42 *
      Math.max(0, -z * lean - 8) *
      ease(x, 32, 50) *
      THREE.MathUtils.clamp((y - 12) / 33, 0, 1);
    return [x + nx * (lift - inset), y - sag, z * lean + nz * (lift - inset)];
  };

const closest = (outer: Rail, [x, z]: [number, number]) =>
  outer.reduce(
    (best, p, i) =>
      Math.hypot(p.x - x, p.z - z) < Math.hypot(outer[best].x - x, outer[best].z - z) ? i : best,
    0
  );

const shell = (bin: Bins) => {
  const outer = rail(plan, count(104));
  const place = hull(outer);
  const levels = [
    ...[0, 0.35, 1.1, 2.4, 5].map((n) => floor + n),
    ...Array.from({ length: 8 }, (_, i) => floor + 12 + i * 8.6),
    ...[6, 3.6, 2, 0.9, 0.25, 0].map((n) => roof - n)
  ];
  const caps = [0, 0.35, 0.7];
  const rows = [
    ...caps.map((t) => [levels[0], t]),
    ...levels.map((y) => [y, 1]),
    ...[...caps].reverse().map((t) => [roof, t])
  ];
  bin.paint.push(
    surface(outer.length, rows.length - 1, (u, v) => {
      const [y, t] = rows[Math.round(v * (rows.length - 1))];
      const [px, py, pz] = place(Math.round(u * outer.length), y, 0);
      const spine = THREE.MathUtils.clamp(px, -40, 66);
      return [THREE.MathUtils.lerp(spine, px, t), py, pz * t];
    })
  );
  const skin = (
    from: [number, number],
    to: [number, number],
    span: (t: number) => [number, number],
    lift: number | ((t: number, v: number) => number),
    rows = 8
  ) => {
    const [a, b] = [closest(outer, from), closest(outer, to)];
    return sheet(b - a, rows, (u, v) => {
      const [low, high] = span(u);
      const edge = u === 0 || u === 1 || v === 0 || v === 1;
      const rise = typeof lift === 'number' ? lift : lift(u, v);
      return place(
        a + Math.round(u * (b - a)),
        THREE.MathUtils.lerp(low, high, v),
        edge ? 0.05 : rise
      );
    });
  };
  bin.rubber.push(
    skin([44, -22], [80.7, 12], () => [-41, 23.2], 0.65, 12),
    skin([-49, 22], [-37, -17.5], () => [-41, 25], 0.6, 10),
    skin(
      [79.5, 16],
      [51, 27],
      () => [-14, 23],
      (u, v) => 0.6 + 3 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) ** 0.8
    )
  );
  bin.satin.push(
    dye(
      skin(
        [42, -21],
        [78, -28],
        (u) => [
          24.6 - 0.6 - 8.4 * Math.max(0, 1 - Math.abs(u - 0.58) / (u < 0.58 ? 0.58 : 0.42)) ** 1.35,
          24.6
        ],
        1.1,
        2
      ),
      0xd9222d
    )
  );
};

const housing = (bin: Bins) => {
  const plate = outline(
    [
      [-26, 46],
      [-30, 28],
      [-35.5, 2],
      [-33.5, -28],
      [-26, -39.5],
      [0, -41],
      [27, -39.5],
      [33.5, -28],
      [36, 2],
      [30, 28],
      [26, 46],
      [0, 50]
    ],
    0.45
  );
  bin.paint.push(pad(plate, 13, 2.4, 2).translate(0, 0, -17));
  bin.satin.push(
    dye(
      turned([
        [31, 22],
        [34.2, 23.2],
        [34.4, 24.6],
        [33.4, 25.4],
        [30, 25.6]
      ]),
      ink
    )
  );
  bin.metal.push(
    turned([
      [29, 25.4],
      [31.6, 25.5],
      [31.6, 26.6],
      [29, 26.7]
    ])
  );
  const pod = pad(
    outline(
      [
        [-46, 7],
        [-34, 8],
        [-33, -7],
        [-46, -7],
        [-49, 0]
      ],
      0.5
    ),
    9,
    2.6,
    3
  );
  bin.paint.push(pod.translate(0, 0, -20.5));
  bin.satin.push(
    button(0x26272a, [-40.5, 0, -24.4], 4.6, 3.2, forward),
    button(0x26272a, [39, 13.5, -20.4], 4.1, 3, forward),
    button(0x26272a, [26.5, -31, -23], 3.8, 1.4, forward),
    button(0x2b2c30, [-37.5, -23.5, -20], 6, 5.4, forward),
    box(0xf2f0ea, [-37.5, -19.6, -25.2], [1.1, 3.4, 0.6], 0.2),
    button(0x2b2c30, [-37.5, 34.5, -17], 4, 1.3, forward),
    button(0xf4f1e8, [-32.2, 18, -22.6], 1.5, 1.5, forward),
    ...[0, 1, 2].map((i) => button(0x08090a, [-38 - i * 2.4, 16, -17.6], 0.6, 0.7, forward)),
    ...[
      [-29.5, 38],
      [-31.6, 28]
    ].map(([x, y]) => button(0x2b2c30, [x, y, -21.6], 2.6, 1.8, forward)),
    box(0xefeee9, [-29.5, 38, -23.6], [0.7, 2.6, 0.3], 0.1, [0, 0, 0.3]),
    box(0xefeee9, [-31.6, 28, -23.6], [2.2, 0.7, 0.3], 0.1)
  );
  for (const side of [-1, 1]) {
    bin.metal.push(button(0, [side * 20.6, 36.8, -23.2], 1.35, 0.8, forward));
    bin.satin.push(box(0x101113, [side * 20.6, 36.8, -24.1], [1.8, 0.34, 0.3], 0.1, [0, 0, 0.7]));
  }
  bin.metal.push(
    new THREE.LatheGeometry(
      [
        [0.01, 0],
        [3.6, 0.6],
        [4.8, 3.4],
        [5.2, 4.2],
        [5.3, 3]
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      count(32)
    )
      .rotateX(-Math.PI / 2)
      .translate(37, 34, -19.6)
  );
};

const hood = (bin: Bins) => {
  const levels: [number, number, number, number][] = [
    [34, 29.5, -21, 27],
    [41, 28.6, -23, 27.4],
    [45, 27.4, -27, 27.6],
    [47.4, 26.6, -33.5, 27.6],
    [49.6, 26, -36.2, 27.6],
    [53, 25.2, -37, 27.4],
    [56.4, 24, -35.4, 27],
    [58.8, 22.6, -31, 26.4],
    [61, 20.6, -23.5, 25.4],
    [62.8, 18.4, -14.5, 23.6],
    [64, 16.6, -7, 21.8],
    [64.6, 15, -2.5, 20.4]
  ];
  const rows = [...levels, [64.7, 0.1, 8, 8.2]];
  const ring = ([, half, front, rear]: number[]): [number, number][] => [
    [-half, 14],
    [-half, -10],
    [-half * 0.95, front + 8],
    [-half * 0.78, front + 1.6],
    [0, front - 0.8],
    [half * 0.78, front + 1.6],
    [half * 0.95, front + 8],
    [half, -10],
    [half, 14],
    [half * 0.93, rear - 4],
    [half * 0.75, rear],
    [0, rear + 0.6],
    [-half * 0.75, rear],
    [-half * 0.93, rear - 4]
  ];
  const samples = count(72);
  const rings = rows.map((level) => rail(ring(level), samples));
  bin.paint.push(
    surface(samples, rows.length - 1, (u, v) => {
      const row = Math.round(v * (rows.length - 1));
      const { x, z } = rings[row][Math.round(u * samples) % samples];
      return [x, rows[row][0], z];
    })
  );
  const seam = rings[3]
    .filter(({ z }) => z < 9)
    .map(
      ({ x, z, nx, nz }): Point => [x + nx * 0.05, 47.4 + 0.12 * Math.max(0, z + 20), z + nz * 0.05]
    );
  const start = seam.findIndex(
    (p, i) => i && Math.hypot(p[0] - seam[i - 1][0], p[2] - seam[i - 1][2]) > 12
  );
  const path = start > 0 ? [...seam.slice(start), ...seam.slice(0, start)] : seam;
  bin.satin.push(dye(cord(path, 0.42, count(70), 5), 0x0a0b0c));
  bin.paint.push(
    cord(
      [
        [-13, 64.4, -2],
        [-9, 62.8, -16],
        [0, 60.6, -26.5],
        [9, 62.8, -16],
        [13, 64.4, -2]
      ],
      0.5,
      count(36),
      6
    )
  );
  bin.satin.push(box(0x17181a, [0, 65.2, 9], [21, 1.8, 20], 0.5));
  for (const side of [-1, 1])
    bin.metal.push(
      box(0, [side * 10, 66.6, 9], [1.6, 3.2, 19], 0.4),
      box(0, [side * 8.4, 67.9, 9], [4.6, 0.9, 19], 0.35)
    );
  bin.metal.push(
    box(0, [0, 66.3, 10], [4.2, 0.5, 6], 0.2),
    box(0, [0, 66.2, 18.4], [16, 1, 1], 0.3)
  );
};

const topside = (bin: Bins) => {
  const tilt: Point = [-0.4, 0, 0];
  bin.satin.push(
    box(0x111214, [61, 45.2, 9], [34, 1.6, 23], 0.8),
    button(0x232427, [62, 38.2, -23.6], 9.6, 2, tilt),
    button(0x2e2f33, [62, 39.8, -24.3], 6, 3.4, tilt),
    box(0x232427, [62, 35.4, -33], [5.2, 2.2, 4.4], 0.9, tilt),
    box(0xf0efe9, [66.6, 40.2, -17.4], [0.9, 0.4, 2.8], 0.15, [-0.4, 0.5, 0]),
    button(0x2b2c30, [71.5, 42.6, -11.4], 3.9, 2, tilt),
    button(0x2b2c30, [52.5, 42.8, -11.4], 3.9, 2, tilt),
    box(0xd4452f, [47, 45.2, -6], [4.2, 0.3, 1.6], 0.1),
    box(0xf0efe9, [71.5, 44.7, -11.9], [2.4, 0.3, 0.7], 0.1, tilt),
    box(0xf0efe9, [52.5, 44.9, -11.9], [0.7, 0.3, 2.4], 0.1, tilt),
    dye(
      knurl(7.4, 24, 0.8, -8.6, 8.6)
        .rotateY(Math.PI / 2)
        .translate(62.5, 27.4, -29.3),
      0x1b1c1f
    ),
    dye(
      knurl(7.6, 26, 0.8, -8.6, 8.6)
        .rotateY(Math.PI / 2)
        .translate(62, 33, 21.6),
      0x1b1c1f
    )
  );
  bin.glass.push(
    box(0x8d988a, [61, 46, 9], [29, 0.5, 18.4], 0.2),
    ...[-9, -3, 3, 9].map((x, i) =>
      box(0x3c443e, [61 + x, 46.24, 6.5 + (i % 2) * 5], [3.4, 0.12, 4.2 - (i % 3)], 0.05)
    )
  );
  const [x, z, lean] = [-36, 5, 0.09];
  const spin = (geometry: THREE.BufferGeometry) => upright(geometry, [x, 0, z], lean);
  bin.paint.push(
    spin(
      turned([
        [15.4, 42],
        [14.2, 46],
        [13, 47.4],
        [0.1, 47.4]
      ])
    )
  );
  bin.satin.push(
    dye(spin(knurl(12.4, 44, 0.75, 47, 51)), 0x222326),
    dye(spin(knurl(11.6, 40, 0.75, 51.4, 57.2, [54.2])), 0x26272b),
    dye(
      spin(
        turned([
          [11, 57],
          [10.3, 58],
          [9.9, 57.8],
          [0.1, 57.8]
        ])
      ),
      0x17181b
    )
  );
  const mark = (tint: number, angle: number, reach: number, size: Point) => {
    const [mx, mz] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
    const piece = box(tint, [mx, 58, mz], size, 0.1, [0, -angle, 0]);
    bin.satin.push(piece.rotateZ(lean).translate(x, 0, z));
  };
  for (let i = 0; i < 10; i++)
    mark(i === 7 ? 0x55c46a : 0xeeede7, i * 0.6 + 0.2, 7.8, [
      i % 3 ? 2.3 : 1.2,
      0.24,
      i % 2 ? 0.8 : 1.5
    ]);
  for (let i = 0; i < 9; i++) mark(0xcfcec9, i * 0.2 + 0.4, 5.2, [0.35, 0.2, 1.06]);
  bin.satin.push(box(0xf4f2ec, [-24.4, 46.6, 2], [3.2, 0.5, 0.9], 0.2, [0, 0, 0.25]));
};

const rear = (bin: Bins) => {
  bin.satin.push(
    box(0x141517, [-3, -9.5, 27.8], [69, 57, 4], 1.8),
    ...[
      [-46, 11],
      [-46, -3],
      [-46, -17],
      [-46, -31],
      [-45, 29.5],
      [-34, 30],
      [33.5, 34],
      [43, -35.5]
    ].map(([x, y]) => button(0x2b2c30, [x, y, 26.4], 3.6, 2, back)),
    ...[11, -3, -17, -31].map((y, i) =>
      box(0xe9e8e2, [-46, y, 28.5], [i % 2 ? 1 : 2.8, i % 2 ? 2.8 : 0.8, 0.3], 0.1)
    ),
    button(0x202124, [45.5, -5, 26.6], 9.6, 2.4, back),
    button(0x2e2f33, [45.5, -5, 28.6], 3.6, 1.6, back),
    button(0x2b2c30, [43, 16.5, 26.6], 5.6, 3, back),
    button(0xe2582e, [43, 16.5, 29.4], 1.6, 0.6, back),
    box(0x2b2c30, [45, -22, 28], [10, 3.4, 3], 1.4, [0, 0, 0.35])
  );
  bin.glass.push(
    box(0x10151d, [-3, -9, 29.9], [63, 48, 0.8], 0.3),
    box(0x1b2836, [0, 32, 27.8], [15, 11, 1], 0.4)
  );
  const cup = tile(38, 27, 8);
  cup.holes.push(tile(20, 14, 4));
  bin.rubber.push(pad(cup, 8.5, 1.8, 2).translate(0, 33, 32));
  const doors: [number, number][] = [
    [6.5, 27],
    [-26.5, 25]
  ];
  for (const [y, tall] of doors) {
    bin.rubber.push(
      pad(tile(23, tall, 2.4), 2.6, 0.9, 2)
        .rotateY(-Math.PI / 2)
        .translate(-52, y, 5)
    );
    for (const step of [-1, 0, 1])
      bin.rubber.push(
        pad(tile(12, 4.2, 1.6), 1.6, 0.5, 2)
          .rotateY(-Math.PI / 2)
          .translate(-53.4, y + step * tall * 0.27, 5)
      );
  }
};

const lugs = (bin: Bins) => {
  for (const [x, y, z, side] of [
    [80.4, 38.5, 3, 1],
    [-52, 35.5, 4, -1]
  ]) {
    bin.metal.push(
      new THREE.CylinderGeometry(3.4, 4, 4, count(24)).rotateZ(Math.PI / 2).translate(x, y, z),
      new THREE.TorusGeometry(3.1, 1.15, 6, count(18)).translate(x + side * 4.4, y + 1, z)
    );
    const link: Point[] = [
      [0, 3.4, 0],
      [side * 5, 1.4, 3.2],
      [side * 13, -4, 7],
      [side * 13.4, -4.6, -7],
      [side * 5, 1.4, -3.2]
    ];
    bin.metal.push(
      cord(
        link.map(([a, b, c]): Point => [x + side * 4.4 + a, y - 1 + b, z + c]),
        0.75,
        count(32),
        6,
        true
      )
    );
  }
};

export const lugAt = { grip: [98, 34, 3] as Point, far: [-69.5, 31, 4] as Point };

export const cameraBody = [shell, housing, hood, lugs, topside, rear];
