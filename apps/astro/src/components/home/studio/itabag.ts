import * as THREE from 'three';
import { clear } from './mattes';
import type { Parts, Point } from './parts';
import { atlasTile, cord, dye, sew, sheet, strap, type Dyes } from './dye';
import { lathe } from './sculpt';
import { border, gleam, pane, printed, tote } from './tote';

const canvas = 0xf6f2e8;
const stitch = 0xd8d1c0;
const yellow = 0xffd21f;
const silver = 0xc9ced4;
const badgeSize = 0.0272;
const pitch = 0.0562;
const middle = 0.155;
const opening: [number, number, number] = [0.146, 0.113, middle];
const bag = tote({ wide: 0.19, tall: 0.335, deep: 0.078, taper: 0.5, lean: 0.016, dip: 0.022 });

const badge = (design: number, at: Point, lean: number) => {
  const r = badgeSize;
  const cap = lathe(
    [
      [r * 0.95, 0],
      [r, 0.0006],
      [r * 0.985, 0.0016],
      [r * 0.9, 0.0032],
      [r * 0.7, 0.0046],
      [r * 0.4, 0.0055],
      [0.00001, 0.0059]
    ],
    40
  );
  const { position, uv } = cap.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + (position.getX(i) / r) * 0.49, 0.5 - (position.getZ(i) / r) * 0.49);
  atlasTile(cap, [(design % 6) * 170, Math.floor(design / 6) * 170, 170, 170]);
  return cap
    .rotateX(Math.PI / 2)
    .rotateX(lean)
    .translate(...at);
};

const ruffle = () => {
  const edge = border(0.1575, 0.1245, 0.034, 400);
  return sheet(1100, 8, (u, v) => {
    const { point, out } = edge(u);
    const side = 2 * v - 1;
    const spread = u * Math.PI * 2;
    const phase = 104 * spread + 2.6 * Math.sin(spread * 17) + 1.7 * Math.sin(spread * 41 + 1);
    const full = 0.75 + 0.4 * Math.sin(spread * 29 + 2 * Math.sin(spread * 7));
    const curl = phase + side * (1.2 + Math.sin(spread * 23));
    const reach =
      side * (0.014 + 0.003 * full * Math.sin(phase * 0.5 + side)) +
      0.0012 * Math.cos(phase) * Math.abs(side);
    return bag.on(
      point.x + out.x * reach,
      middle + point.y + out.y * reach,
      0.0045 +
        0.0085 * (1 - side ** 2) * (0.8 + 0.3 * full) +
        full * (0.0014 + 0.003 * Math.abs(side)) * Math.sin(curl)
    );
  });
};

const rosette = (at: Point, lean: number) => {
  const pleat = (inner: number, outer: number, folds: number, lift: number) =>
    sheet(folds * 6, 3, (u, v) => {
      const angle = u * Math.PI * 2;
      const wave = Math.asin(Math.sin(angle * folds)) / (Math.PI / 2);
      const r = inner + (outer - inner) * v;
      return [Math.cos(angle) * r, Math.sin(angle) * r, lift + 0.0022 * wave * v];
    });
  const tail = (side: number) =>
    sheet(6, 14, (u, v) => {
      const t = 1 - v;
      const notch = 0.008 * t ** 10 * (1 - Math.abs(2 * u - 1));
      return [
        side * (0.007 + 0.013 * t) + (u - 0.5) * 0.017,
        -0.022 - 0.05 * t + notch,
        0.0005 + 0.002 * Math.sin(t * 6)
      ];
    });
  return [
    dye(tail(-1), 0xf58a1f),
    dye(tail(1), 0xffb347),
    dye(pleat(0.02, 0.0405, 30, 0.002), 0xf58a1f),
    dye(pleat(0.02, 0.0345, 26, 0.0055), 0xfff4df)
  ].map((piece) => piece.rotateX(lean).translate(...at));
};

const bow = (at: Point) => {
  const loop = (side: number) =>
    sheet(36, 8, (u, v) => {
      const open = Math.sin(Math.PI * u);
      const width = 0.011 + 0.03 * open ** 0.9;
      return [
        side * (0.004 + 0.05 * open ** 0.85),
        (v - 0.5) * width - 0.005 * open + 0.0014 * Math.sin(v * 15 + u * 4) * (1 - open),
        0.014 * Math.sin(2 * Math.PI * u) + 0.0012 * Math.sin(v * 12) * (1 - open)
      ];
    });
  const tail = (side: number) =>
    sheet(8, 18, (u, v) => {
      const t = 1 - v;
      return [
        side * (0.004 + 0.021 * t) + (u - 0.5) * (0.011 + 0.02 * t),
        -0.004 - 0.06 * t + 0.011 * t ** 9 * (1 - Math.abs(2 * u - 1)),
        0.002 + 0.005 * Math.sin(t * 5 + side) + 0.0016 * Math.sin(u * 9) * (1 - t)
      ];
    });
  return [
    ...[-1, 1].flatMap((side) => [
      dye(loop(side), side < 0 ? yellow : 0xffd838),
      dye(tail(side), side < 0 ? 0xfbca12 : yellow)
    ]),
    dye(new THREE.SphereGeometry(0.01, 20, 14), 0xffdc45, { scale: [0.85, 1.05, 0.8] })
  ].map((piece) => piece.rotateZ(0.1).translate(...at));
};

const shoulderStraps = () => {
  const twist = (t: number, slant: number): Point => {
    const turn = THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0.02, 0.16);
    return [1 - turn * (1 - slant), 0, turn];
  };
  const front: Point[] = [
    bag.on(-0.088, 0.29, 0.002),
    bag.on(-0.088, 0.315, 0.004),
    [-0.093, 0.352, 0.022],
    [-0.066, 0.396, 0],
    [0.01, 0.408, -0.022],
    [0.084, 0.388, -0.008],
    [0.112, 0.352, 0.014],
    bag.on(0.088, 0.312, 0.004),
    bag.on(0.088, 0.29, 0.002)
  ];
  const back: Point[] = [
    [-0.088, 0.27, -0.066],
    [-0.09, 0.32, -0.062],
    [-0.13, 0.352, -0.05],
    [-0.184, 0.33, -0.022],
    [-0.213, 0.27, 0.002],
    [-0.219, 0.19, 0.014],
    [-0.223, 0.125, 0.008],
    [-0.227, 0.098, -0.02],
    [-0.225, 0.13, -0.052],
    [-0.221, 0.2, -0.062],
    [-0.215, 0.28, -0.062],
    [-0.18, 0.345, -0.064],
    [-0.09, 0.378, -0.072],
    [0.02, 0.37, -0.072],
    [0.082, 0.342, -0.066],
    [0.088, 0.27, -0.066]
  ];
  return [front, back].map((path, i) =>
    dye(
      strap(path, 0.027, 0.0036, (t) => twist(t, i * 0.75), 150),
      canvas
    )
  );
};

export const itabag = (
  room: Parts,
  dyes: Dyes,
  art: THREE.MeshStandardMaterial,
  at: Point,
  turn: number
) => {
  const item = room.group('Itabag');
  item.root.position.set(...at);
  item.root.rotation.y = turn;
  const prints: THREE.BufferGeometry[] = [];
  const shiny: THREE.BufferGeometry[] = [];
  const award = bag.on(0, middle + 0.108 - pitch * 2.5, 0.007);
  let design = 0;
  for (let row = 0; row < 3; row++)
    for (let column = 0; column < 5; column++) {
      const y = middle + 0.108 - pitch * (row + 0.5);
      const spot = bag.on((column - 2) * pitch, y, 0.003);
      const lean = bag.tilt(y);
      if (row === 2 && column === 2) spot[2] = award[2] + 0.006;
      prints.push(badge(design++, spot, lean));
      shiny.push(
        dye(new THREE.TorusGeometry(badgeSize - 0.0002, 0.0007, 6, 40), silver, {
          at: spot,
          turn: [lean, 0, 0]
        })
      );
    }
  [-0.122, -0.086, -0.05, 0.05, 0.086, 0.122].forEach((x, i) => {
    const y = 0.0705;
    prints.push(
      printed([i * 128, 872, 128, 152], 0.0388, 0.046, bag.on(x, y, 0.006 + (i % 2) * 0.0015), [
        bag.tilt(y),
        0,
        0
      ])
    );
    shiny.push(
      dye(new THREE.TorusGeometry(0.0026, 0.0005, 6, 18), 0xe0b24c, {
        at: bag.on(x, 0.0935, 0.007)
      })
    );
  });
  const clasp = bag.on(-0.17, 0.1, 0.02);
  const ribbon: Point = [clasp[0], 0.08, clasp[2] + 0.006];
  shiny.push(
    dye(new THREE.TorusGeometry(0.0055, 0.0011, 8, 26), silver, { at: clasp }),
    dye(new THREE.TorusGeometry(0.0032, 0.0008, 8, 20), silver, {
      at: [clasp[0], clasp[1] - 0.0085, clasp[2] + 0.002],
      turn: [0, 1.2, 0]
    })
  );
  const seams = [-1, 1].map((side) =>
    dye(
      cord(
        Array.from({ length: 12 }, (_, i) => bag.on(side * 0.181, 0.03 + i * 0.026, 0.0004)),
        0.0008,
        60,
        5
      ),
      stitch
    )
  );
  item.mesh(
    sew([
      ...bag.shell(canvas, 0xe9e2d2, stitch),
      ...seams,
      ...shoulderStraps(),
      dye(pane(bag, opening, 0.0014, 0), 0xfff0cf),
      dye(ruffle(), yellow),
      ...rosette(award, bag.tilt(award[1])),
      ...bow(ribbon),
      dye(new THREE.BoxGeometry(0.25, 0.17, 0.005), 0xf3e98d, {
        at: [0.01, 0.222, -0.012],
        turn: [-0.05, 0, 0.03]
      }),
      dye(new THREE.BoxGeometry(0.22, 0.17, 0.008), 0x8ecbd6, {
        at: [-0.03, 0.212, -0.026],
        turn: [-0.05, 0, -0.04]
      })
    ]),
    dyes.soft,
    [0, 0, 0]
  );
  item.mesh(sew(shiny), dyes.gloss, [0, 0, 0]);
  item.mesh(sew(prints), art, [0, 0, 0]);
  item.mesh(gleam(bag, [0.138, 0.098, middle + 0.002], 0.0185), clear(0xffffff, 0.13), [0, 0, 0]);
};
