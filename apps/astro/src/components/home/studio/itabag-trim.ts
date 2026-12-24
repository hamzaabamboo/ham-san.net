import * as THREE from 'three';
import type { Point } from './parts';
import { dye, sheet } from './dye';
import { border, type Tote } from './tote';

const yellow = 0xffd21f;

export const ruffle = (bag: Tote, middle: number) => {
  const edge = border(0.1575, 0.1245, 0.034, 400);
  return sheet(1000, 12, (u, v) => {
    const { point, out } = edge(u);
    const side = 2 * v - 1;
    const spread = u * Math.PI * 2;
    const phase = 92 * spread + 2.4 * Math.sin(spread * 17) + 1.5 * Math.sin(spread * 41 + 1);
    const full = 0.8 + 0.3 * Math.sin(spread * 29 + 2 * Math.sin(spread * 7));
    const free = Math.max(0, (Math.abs(side) - 0.62) / 0.38);
    const gather = Math.exp(-(((Math.abs(side) - 0.62) / 0.1) ** 2));
    const reach =
      side * (0.0148 + 0.0011 * full * Math.sin(phase * 0.5)) + 0.0009 * free * Math.cos(phase);
    return bag.on(
      point.x + out.x * reach,
      middle + point.y + out.y * reach,
      0.0042 +
        0.0082 * (1 - side ** 2) * (0.85 + 0.2 * full) -
        0.0022 * gather +
        full * (0.0011 + 0.0021 * free) * Math.sin(phase + side * 0.5)
    );
  });
};

export const ruffleSeams = (bag: Tote, middle: number) => {
  const edge = border(0.1575, 0.1245, 0.034, 400);
  return [-1, 1].map((side) =>
    Array.from({ length: 141 }, (_, i): Point => {
      const { point, out } = edge((i % 140) / 140);
      const reach = side * 0.62 * 0.0148;
      return bag.on(point.x + out.x * reach, middle + point.y + out.y * reach, 0.0076);
    })
  );
};

export const rosette = (at: Point, lean: number) => {
  const pleat = (inner: number, outer: number, folds: number, lift: number) =>
    sheet(folds * 8, 3, (u, v) => {
      const angle = u * Math.PI * 2;
      const wave = Math.asin(Math.sin(angle * folds)) / (Math.PI / 2);
      const r = inner + (outer - inner) * v;
      return [Math.cos(angle) * r, Math.sin(angle) * r, lift + 0.0022 * wave * v];
    });
  const tail = (side: number) =>
    sheet(8, 16, (u, v) => {
      const t = 1 - v;
      const notch = 0.008 * t ** 10 * (1 - Math.abs(2 * u - 1));
      return [
        side * (0.007 + 0.013 * t) + (u - 0.5) * 0.017,
        -0.022 - 0.05 * t + notch,
        0.0009 + 0.002 * Math.sin(t * 6)
      ];
    });
  const edged = (body: number, trim: number) => (u: number) =>
    Math.abs(u - 0.5) > 0.37 ? trim : body;
  const set = (piece: THREE.BufferGeometry) => piece.rotateX(lean).translate(...at);
  return {
    frill: [
      dye(pleat(0.02, 0.0405, 30, 0.002), (_, v) => (v > 0.66 ? 0xe07412 : 0xf58a1f)),
      dye(pleat(0.02, 0.0345, 26, 0.0055), (_, v) => (v > 0.66 ? 0xf7dfae : 0xfff4df))
    ].map(set),
    tails: [dye(tail(-1), edged(0xf58a1f, 0xffc069)), dye(tail(1), edged(0xffb347, 0xf58a1f))].map(
      set
    )
  };
};

export const bow = (at: Point) => {
  const loop = (side: number) =>
    sheet(40, 10, (u, v) => {
      const open = Math.sin(Math.PI * u);
      const width = 0.011 + 0.03 * open ** 0.9;
      return [
        side * (0.004 + 0.05 * open ** 0.85),
        (v - 0.5) * width - 0.005 * open + 0.0014 * Math.sin(v * 15 + u * 4) * (1 - open),
        0.014 * Math.sin(2 * Math.PI * u) + 0.0012 * Math.sin(v * 12) * (1 - open)
      ];
    });
  const tail = (side: number) =>
    sheet(10, 20, (u, v) => {
      const t = 1 - v;
      return [
        side * (0.004 + 0.021 * t) + (u - 0.5) * (0.011 + 0.02 * t),
        -0.004 - 0.06 * t + 0.011 * t ** 9 * (1 - Math.abs(2 * u - 1)),
        0.002 + 0.005 * Math.sin(t * 5 + side) + 0.0016 * Math.sin(u * 9) * (1 - t)
      ];
    });
  const hem = (body: number) => (_: number, v: number) =>
    Math.abs(v - 0.5) > 0.4 ? 0xf0b90c : body;
  const side = (body: number) => (u: number) => (Math.abs(u - 0.5) > 0.4 ? 0xe9b00a : body);
  const knot = sheet(24, 14, (u, v) => {
    const angle = u * Math.PI * 2;
    const round = Math.sin(Math.PI * (0.08 + 0.84 * v)) ** 0.5;
    const fold = 1 + 0.07 * Math.sin(angle * 5 + v * 2);
    return [
      Math.cos(angle) * 0.0084 * round * fold,
      (v - 0.5) * 0.021,
      Math.sin(angle) * 0.0078 * round * fold
    ];
  });
  return [
    ...[-1, 1].flatMap((way) => [
      dye(loop(way), hem(way < 0 ? yellow : 0xffd838)),
      dye(tail(way), side(way < 0 ? 0xfbca12 : yellow))
    ]),
    dye(knot, 0xffdc45)
  ].map((piece) => piece.rotateZ(0.1).translate(...at));
};
