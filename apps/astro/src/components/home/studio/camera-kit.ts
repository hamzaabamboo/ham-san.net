import * as THREE from 'three';
import { blower, lensCap, teleLens } from './camera-lens';
import { count, pad, type Bins } from './camera-tools';
import { dye, strap } from './dye';
import type { Point } from './parts';

const neckStrap = (bin: Bins, from: Point, to: Point) => {
  const path: [Point, Point][] = [
    [from, [0, 0, 1]],
    [
      [from[0] + 22, from[1] - 14, from[2] + 7],
      [0, 0.2, 1]
    ],
    [
      [from[0] + 52, 24, from[2] - 6],
      [0.5, 0.5, 0.8]
    ],
    [
      [104, 2.6, 62],
      [1, 0.1, 0.5]
    ],
    [
      [112, 1.6, 12],
      [1, 0, 0]
    ],
    [
      [108, 1.6, -70],
      [1, 0, 0]
    ],
    [
      [99, 1.6, -150],
      [1, 0, 0]
    ],
    [
      [95, 1, -192],
      [1, 0, 0]
    ],
    [
      [93, -9, -202.5],
      [1, 0, 0]
    ],
    [
      [86, -50, -205],
      [0.9, 0, -0.35]
    ],
    [
      [62, -96, -211],
      [0.55, 0.3, -0.8]
    ],
    [
      [26, -112, -214],
      [0, 0.2, -1]
    ],
    [
      [-14, -92, -211],
      [-0.55, 0.3, -0.8]
    ],
    [
      [-36, -48, -205],
      [-0.9, 0, -0.35]
    ],
    [
      [-42, -9, -202.5],
      [-1, 0, 0]
    ],
    [
      [-44, 1, -192],
      [-1, 0, 0]
    ],
    [
      [-52, 1.6, -150],
      [-1, 0, -0.2]
    ],
    [
      [-82, 1.6, -96],
      [-0.8, 0, -0.6]
    ],
    [
      [-118, 2, -50],
      [-0.8, 0, -0.6]
    ],
    [
      [to[0] - 44, 12, to[2] - 34],
      [-0.8, 0.3, 0.2]
    ],
    [
      [to[0] - 14, to[1] - 24, to[2] - 9],
      [0, 0.4, 1]
    ],
    [to, [0, 0, 1]]
  ];
  const webbing = (from: number, to: number, wide: number, thick: number, tint: number) => {
    const run = path.slice(from, to);
    const points = run.map(([point]) => point);
    const lengths = [0];
    points.slice(1).forEach((point, i) => {
      lengths.push(lengths[i] + Math.hypot(...point.map((n, axis) => n - points[i][axis])));
    });
    const whole = lengths[lengths.length - 1];
    const across = (t: number): Point => {
      const next = Math.max(
        1,
        lengths.findIndex((length) => length / whole >= t)
      );
      const span = (t * whole - lengths[next - 1]) / (lengths[next] - lengths[next - 1]);
      return run[next - 1][1].map((n, axis) =>
        THREE.MathUtils.lerp(n, run[next][1][axis], span)
      ) as Point;
    };
    bin.satin.push(dye(strap(points, wide, thick, across, count(Math.max(6, whole / 11))), tint));
  };
  const last = path.length;
  webbing(0, 4, 9, 1.7, 0x1c1d20);
  webbing(last - 4, last, 9, 1.7, 0x1c1d20);
  webbing(3, last - 3, 26, 1.8, 0x24262b);
  webbing(3, last - 3, 3.4, 2.4, 0xc99232);
  webbing(2, 5, 13, 2.8, 0x15161a);
  webbing(last - 5, last - 2, 13, 2.8, 0x15161a);
};

const memoryCard = (tint: number, seat: THREE.Matrix4) => {
  const card = new THREE.Shape(
    [
      [-12, -16],
      [12, -16],
      [12, 16],
      [-7.6, 16],
      [-12, 11.6]
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const label = new THREE.Shape(
    [
      [-10, -13],
      [10, -13],
      [10, 8],
      [-10, 8]
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const stripe = new THREE.PlaneGeometry(20, 5);
  return [
    dye(pad(card, 2.1, 0.35), 0x1d1e21),
    dye(new THREE.ShapeGeometry(label), tint, { at: [0, 0, 1.12] }),
    dye(stripe, 0xf1ede2, { at: [0, -7.5, 1.18] }),
    dye(new THREE.PlaneGeometry(11, 1.4), 0x1d1e21, { at: [-3.5, 3.6, 1.18] })
  ].map((piece) => piece.applyMatrix4(seat));
};

const seated = (at: Point, turn: Point) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, 'YXZ')),
    new THREE.Vector3(1, 1, 1)
  );

export const cameraKit = [
  (bin: Bins) => teleLens(bin, [-150, 0, 106]),
  neckStrap,
  (bin: Bins) => blower(bin, [124, 0, 128]),
  (bin: Bins) => {
    bin.satin.push(
      lensCap().applyMatrix4(seated([-170, 35.6, 49], [-0.27, Math.PI - 0.3, -0.35])),
      ...memoryCard(0x3f6f8f, seated([2, 1.2, -88], [-Math.PI / 2, 2.75, 0])),
      ...memoryCard(0xd79a2e, seated([-21, 3.4, -74], [-Math.PI / 2 + 0.07, 3.5, 0]))
    );
  }
];
