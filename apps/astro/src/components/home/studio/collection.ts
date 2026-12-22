import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Books } from './books';
import { pause, type Parts, type Point } from './parts';
import type { Picture, Pictures } from './pictures';
import { oblong, place, type Acrylics } from './stands';

type Kit = { books: Books; acrylic: Acrylics; art: Pictures; sheet: THREE.Texture };

const span = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, index) => from + index);
const glass = { color: 0xe6eff4, face: 0.04, edge: 0.5 };
const vivid = [0xe04a55, 0x4fc4c2, 0x5b7fe0, 0xef9dbd, 0xb7a5ea, 0xf2d64e, 0xeef4f7, 0x8fd6ea];

const card = (
  { books, acrylic, art }: Kit,
  at: THREE.Matrix4,
  [width, height]: [number, number],
  face: number | Picture,
  color = 0xfbfaf7,
  holder = true
) => {
  books.panel(color, at, [width, height, 0.002]);
  if (typeof face === 'number') acrylic.crop(face, at, [width * 0.88, height * 0.9], 0.0016, 1.35);
  else art.hang(face, at, [width * 0.95, height * 0.95], 0.0016);
  if (holder)
    acrylic.pane(oblong(width + 0.014, height + 0.014, 0.003), 0.008, at, { ...glass, edge: 0.6 });
};

const collage = (
  { books, acrylic }: Kit,
  at: THREE.Matrix4,
  [width, height]: [number, number],
  [columns, rows]: [number, number],
  first: number,
  color: number
) => {
  books.panel(color, at, [width, height, 0.002]);
  const [w, h] = [(width / columns) * 0.94, (height / rows) * 1.16];
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const shift = new THREE.Matrix4().makeTranslation(
        ((column + 0.5) / columns - 0.5) * width * 0.98,
        height / 2 - h / 2 - row * ((height - h) / Math.max(1, rows - 1)) - 0.001,
        0
      );
      acrylic.crop(
        (first + (row * columns + column) * 5) % 108,
        at.clone().multiply(shift),
        [w, h],
        0.0014 + row * 0.0002,
        2.1
      );
    }
};

const leftCrowd = (kit: Kit) => {
  const { books, acrylic, art } = kit;
  const y = 1.47;
  books.panel(0x23252c, place([3.222, y + 0.3, -1.235], 0, -0.05), [0.4, 0.25, 0.006]);
  art.hang('midnight', place([3.222, y + 0.3, -1.235], 0, -0.05), [0.396, 0.246], 0.0036);
  for (let i = 0; i < 9; i++) {
    const z = -1.5 + i * 0.058;
    for (const roll of [-0.62, 0.62])
      books.block(0x1d1e22, [3.212, y + 0.183, z], [0.006, 0.05, 0.005], [roll, 0, 0]);
  }
  for (const height of [0.16, 0.206])
    books.block(0x1d1e22, [3.212, y + height, -1.268], [0.008, 0.006, 0.52]);
  card(kit, place([3.185, y + 0.235, -1.12], 0.06, -0.08), [0.115, 0.16], 88, 0x8e78c4);
  card(kit, place([3.175, y + 0.225, -1.5], -0.08, -0.08), [0.12, 0.14], 56, 0xe9b4da);
  acrylic.crowd({
    y,
    from: -1.64,
    to: -0.985,
    pool: [
      ...span(48, 72),
      2,
      5,
      13,
      16,
      20,
      22,
      26,
      30,
      36,
      40,
      44,
      47,
      76,
      79,
      83,
      91,
      95,
      97,
      100,
      103
    ],
    vary: 0.2,
    rows: [
      { x: 3.186, count: 8, tall: 0.18, lift: 0.125 },
      { x: 3.134, count: 8, tall: 0.17, lift: 0.092 },
      { x: 3.082, count: 9, tall: 0.16, lift: 0.06 },
      { x: 3.03, count: 9, tall: 0.155, lift: 0.028 },
      { x: 2.962, count: 9, tall: 0.145 }
    ]
  });
};

const standShelves = (kit: Kit) => {
  const people = span(72, 108);
  [1.165, 0.88].forEach((y, level) => {
    card(
      kit,
      place([3.215, y + 0.13, -0.66 + level * 0.05], 0, -0.06),
      [0.13, 0.17],
      'stage',
      0x2a2530
    );
    kit.acrylic.crowd({
      y,
      from: -0.92,
      to: -0.44,
      pool: people.filter((_, i) => i % 2 === level),
      vary: 0.09,
      tints: vivid,
      rows: [
        { x: 3.185, count: 6, tall: 0.19, lift: 0.05 },
        { x: 3.09, count: 6, tall: 0.17, lift: 0.02 },
        { x: 2.965, count: 6, tall: 0.142 }
      ]
    });
  });
};

const cases = (kit: Kit) => {
  const { books, acrylic } = kit;
  const [width, height, depth] = [0.356, 0.281, 0.225];
  const x = 3.122;
  const heroine = span(0, 48);
  for (let level = 0; level < 2; level++)
    for (let column = 0; column < 3; column++) {
      const index = level * 3 + column;
      const z = -0.2242 + column * 0.3617;
      const y = 1.122 + level * 0.284;
      acrylic.block(
        [x + depth / 2, y + height / 2, z],
        [0.003, height, width],
        glass,
        [0.003, 0.003]
      );
      acrylic.pane(
        oblong(width - 0.01, depth - 0.01),
        0.004,
        place([x, y + 0.003, z]).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)),
        { ...glass, face: 0.3 }
      );
      const [tint, side, up, roll] = [
        [0xf2a9bd, 0.06, 0.13, 0],
        [0xf0a23c, -0.03, 0.14, 0],
        [0xe9b23f, 0.1, 0.1, 0.05],
        [0xf6c3d0, 0.02, 0.15, 0],
        [0xf3b04a, 0.05, 0.13, 0],
        [0x9ccfe2, 0.03, 0.15, 0]
      ][index];
      books.panel(tint, place([3.222, y + up, z + side], 0, 0, roll), [0.17, 0.19, 0.003]);
      books.panel(0xfbf6ec, place([3.2195, y + up, z + side], 0, 0, roll), [0.13, 0.03, 0.003]);
      card(
        kit,
        place(
          [3.03, y + 0.052, z + [0.1, -0.12, 0.09, -0.11, 0.02, -0.1][index]],
          0.1,
          -0.2,
          index % 2 ? 0.5 : -0.45
        ),
        [0.05, 0.075],
        index * 7 + 3,
        [0xf6f1e4, 0xf5d36a, 0x3f62b4, 0xf3b9c8, 0xf7ead0, 0xe58a4a][index],
        false
      );
      acrylic.crowd({
        y: y + 0.005,
        from: z - width / 2 + 0.02,
        to: z + width / 2 - 0.02,
        pool: heroine.filter((_, i) => i % 4 !== index % 4),
        vary: 0.09,
        tints: [0xf0c14d, 0xf4b8c6, 0xeef4f7, 0xf2a05a, 0xf6e3a0],
        rows: [
          { x: 3.19, count: 6, tall: 0.185, lift: 0.05 },
          { x: 3.09, count: 6, tall: 0.15 }
        ]
      });
      const centre: Point = [x, y + height / 2, z];
      acrylic.pane(
        oblong(width, height, 0.008),
        depth,
        place(centre),
        { ...glass, color: 0xd9d6e6, face: 0.01, edge: 0.6, shine: 0.75 },
        [0.0042, 0.0034]
      );
      acrylic.pane(
        oblong(width - 0.022, height - 0.022, 0.006),
        0.006,
        place([x - depth / 2 - 0.003, y + height / 2, z]),
        { ...glass, color: 0xd9d6e6, face: 0.01, edge: 0.7, shine: 0.9 },
        [0.0026, 0.0024]
      );
      const slash = (shift: number, thick: number) =>
        acrylic.pane(
          [
            new THREE.Vector2(shift, -height * 0.36),
            new THREE.Vector2(shift + thick, -height * 0.36),
            new THREE.Vector2(shift + thick + 0.09, height * 0.36),
            new THREE.Vector2(shift + 0.09, height * 0.36)
          ],
          0.0004,
          place([x - depth / 2 - 0.0066, y + height / 2, z]),
          { color: 0xffffff, face: 0.07, edge: 0, shine: 0.07 },
          [0.0004, 0.0004]
        );
      slash(-0.14 + column * 0.03, 0.045);
      slash(-0.075 + column * 0.03, 0.012);
    }
};

const caseTops = (kit: Kit) => {
  const { books, acrylic } = kit;
  const y = 1.69;
  for (let i = 0; i < 3; i++) {
    const z = -0.2242 + i * 0.3617;
    acrylic.block(
      [3.19, y + 0.058, z],
      [0.085, 0.112, 0.34],
      { ...glass, face: 0.12 },
      [0.002, 0.003]
    );
    acrylic.block(
      [3.1, y + 0.029, z],
      [0.09, 0.054, 0.34],
      { ...glass, face: 0.12 },
      [0.002, 0.003]
    );
  }
  card(kit, place([3.075, y + 0.093, -0.21], 0.06, -0.12), [0.1, 0.07], 8, 0xf7d94c, false);
  collage(kit, place([3.08, y + 0.106, -0.1], -0.04, -0.12), [0.115, 0.1], [4, 2], 50, 0xf3a35c);
  card(
    kit,
    place([3.085, y + 0.118, 0.085], 0.03, -0.1),
    [0.09, 0.118],
    'polaroid',
    0xfbfaf7,
    false
  );
  card(kit, place([3.075, y + 0.108, 0.2], -0.05, -0.1), [0.125, 0.1], 84, 0xe9b94d, false);
  card(kit, place([3.165, y + 0.18, 0.31], 0, -0.1), [0.1, 0.13], 31, 0x7fc48f, false);
  card(kit, place([3.18, y + 0.19, 0.03], 0.05, -0.1), [0.1, 0.14], 47, 0x3f7fc0, false);
  acrylic.crowd({
    y: y + 0.114,
    from: -0.09,
    to: 0.33,
    pool: [2, 8, 11, 16, 38, 41, 45],
    rows: [{ x: 3.165, count: 5, tall: 0.145 }],
    tints: [0xf2d64e, 0xeef4f7]
  });
  books.block(0xf4efe2, [3.17, y + 0.215, 0.645], [0.03, 0.2, 0.04], [0.06, 0.2, 0]);
  books.block(0x8a6a48, [3.17, y + 0.32, 0.65], [0.032, 0.016, 0.042], [0.06, 0.2, 0]);
};

const ledge = (kit: Kit) => {
  const { books, acrylic, art } = kit;
  const y = 1.121;
  card(kit, place([2.955, y + 0.058, -0.345], 0.12, -0.16), [0.075, 0.102], 28, 0x9a90b4);
  books.block(0xf6efdc, [2.95, y + 0.016, -0.265], [0.05, 0.032, 0.055], [0, 0.2, 0]);
  books.block(0xf39a3e, [2.955, y + 0.04, -0.15], [0.055, 0.08, 0.122], [0, -0.08, 0]);
  const scene = place([2.927, y + 0.04, -0.1478], -0.08);
  art.hang('idols', scene, [0.118, 0.07], 0.0012);
  for (let i = 0; i < 7; i++)
    acrylic.crop(
      48 + i * 7,
      scene.clone().multiply(new THREE.Matrix4().makeTranslation(-0.048 + i * 0.016, -0.003, 0)),
      [0.034, 0.051],
      0.0016 + (i % 2) * 0.0003
    );
  books.block(0xd6b48a, [2.945, y + 0.002, 0.03], [0.07, 0.002, 0.14], [0, 0.18, 0]);
  card(
    kit,
    place([2.972, y + 0.058, 0.265], 0.04, -0.12),
    [0.135, 0.112],
    'letter',
    0xfbfaf6,
    false
  );
  books.panel(0xf3c3ae, place([2.985, y + 0.085, 0.485], -0.1, -0.06), [0.115, 0.165, 0.004]);
  art.hang('booklet', place([2.985, y + 0.085, 0.485], -0.1, -0.06), [0.115, 0.165], 0.0026);
  card(kit, place([2.955, y + 0.056, 0.36], 0.05, -0.14), [0.05, 0.105], 0, 0xf2c83e, false);
  card(kit, place([2.94, y + 0.06, 0.462], 0.08, -0.12), [0.074, 0.104], 81, 0xf6d5dc);
  card(kit, place([2.942, y + 0.06, 0.572], -0.1, -0.12), [0.074, 0.104], 9, 0x8c86b8);
  acrylic.stand(33, [2.93, y, 0.17], 0.075, 0.2, 'round', 0xf0c14d);
};

const cubeCrowd = (kit: Kit) => {
  const { books } = kit;
  const y = 0.8;
  for (const [i, tint] of [0x2a2329, 0xc23f63, 0x4a3b66, 0xd8d3ca].entries())
    books.block(tint, [3.08, y + 0.105, -0.374 + i * 0.011], [0.21, 0.21, 0.006], [0.04, 0, 0]);
  card(kit, place([3.2, y + 0.14, -0.2], 0, -0.06), [0.2, 0.2], 'midnight', 0x9fc3d6);
  card(kit, place([2.99, y + 0.062, -0.09], -0.15, -0.14), [0.07, 0.1], 75, 0xf5c94e);
  kit.acrylic.crowd({
    y,
    from: -0.32,
    to: -0.06,
    pool: [21, 33, 35, 42, 48, 50, 59, 66, 81, 93],
    vary: 0.12,
    rows: [
      { x: 3.13, count: 4, tall: 0.19, lift: 0.02 },
      { x: 2.98, count: 3, tall: 0.14 }
    ]
  });
  for (const [cell, at, size, holder] of [
    [59, place([2.95, 0.54 + 0.068, -0.235], 0.05, -0.1), [0.09, 0.125], true],
    [17, place([2.902, 0.69, 0.11], 0.05, 0, 0.35), [0.06, 0.08], false]
  ] as const) {
    card(kit, at, [...size], 'gingham', 0xf3c4cf, holder);
    kit.acrylic.crop(cell, at, [size[0] * 0.8, size[1] * 0.86], 0.0024, 1.3);
  }
  card(kit, place([2.935, 0.54 + 0.05, -0.13], -0.1, -0.1), [0.09, 0.085], 53, 0xe9f4f6);
  const pack = place([2.93, 0.29 + 0.095, -0.21], 0.04, -0.06);
  collage(kit, pack, [0.17, 0.18], [4, 3], 49, 0x8a4a76);
  kit.acrylic.pane(oblong(0.182, 0.192, 0.003), 0.008, pack, { ...glass, edge: 0.6 });
  card(kit, place([2.9, 0.685, 0.165], 0, 0, -0.2), [0.065, 0.088], 3, 0xd9cfe8, false);
  card(kit, place([2.94, 0.54, 0.6], 0, 0), [0.06, 0.03], 65, 0xf3c4cf, false);
};

const middleTop = (kit: Kit) => {
  const { books, acrylic, art } = kit;
  const y = 1.45;
  const poster = place([3.2, y + 0.232, -0.67], 0, -0.075);
  books.panel(0x2b2620, poster, [0.36, 0.45, 0.008]);
  art.hang('concert', poster, [0.345, 0.435], 0.0045);
  const frame = (side: number, up: number, size: Point) =>
    books.panel(
      0x8a5631,
      poster.clone().multiply(new THREE.Matrix4().makeTranslation(side, up, 0.004)),
      size
    );
  for (const side of [-1, 1]) {
    frame(side * 0.183, 0, [0.024, 0.476, 0.02]);
    frame(0, side * 0.226, [0.342, 0.024, 0.02]);
  }
  card(kit, place([3.13, y + 0.1, -0.79], 0.08, -0.14), [0.14, 0.2], 'signed', 0x1d1e25, false);
  card(kit, place([3.07, y + 0.088, -0.84], 0.12, -0.16), [0.105, 0.155], 'stage', 0x2a2530);
  card(kit, place([3.115, y + 0.12, -0.505], -0.12, -0.12, 0.3), [0.17, 0.085], 'ticket', 0x8c2f3f);
  card(kit, place([3.06, y + 0.062, -0.55], -0.08, -0.14), [0.07, 0.1], 'polaroid');
  card(kit, place([3.055, y + 0.062, -0.468], -0.14, -0.14), [0.07, 0.1], 'bouquet');
  acrylic.stand(103, [3.055, y + 0.004, -0.675], 0.125, 0, 'tile', 0xeef4f7);
  books.block(0xf1e2ba, [2.938, y + 0.004, -0.775], [0.05, 0.006, 0.075], [0, 0.4, 0]);
  books.block(0xe59ab0, [2.935, y + 0.0035, -0.69], [0.05, 0.004, 0.075], [0, -0.25, 0]);
  books.block(0x7fb9d6, [2.932, y + 0.006, -0.585], [0.045, 0.009, 0.062], [0, 0.12, 0]);
  books.block(0xf6f0dc, [2.94, y + 0.02, -0.475], [0.052, 0.04, 0.052], [0, 0.15, 0]);
  books.block(0x6b3f3a, [2.94, y + 0.0385, -0.475], [0.036, 0.005, 0.036], [0, 0.15, 0]);
  books.block(0xf6f0dc, [2.971, y + 0.056, -0.471], [0.004, 0.05, 0.052], [0, 0.15, -0.2]);
};

const portrait = ({ books, art, acrylic }: Kit) => {
  const at = place([3.0, 0.69 + 0.157, -1.515], 0.22, -0.14);
  books.panel(0xf2ece0, at, [0.225, 0.305, 0.006]);
  art.hang('pillow', at, [0.215, 0.29], 0.0035);
  const strip = (side: number, up: number, size: Point) =>
    books.panel(
      0xc49468,
      at.clone().multiply(new THREE.Matrix4().makeTranslation(side, up, 0.003)),
      size
    );
  for (const side of [-1, 1]) {
    strip(side * 0.113, 0, [0.014, 0.312, 0.016]);
    strip(0, side * 0.149, [0.214, 0.014, 0.016]);
  }
  acrylic.pane(
    oblong(0.212, 0.284),
    0.001,
    at.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.006)),
    {
      ...glass,
      face: 0.02,
      edge: 0,
      shine: 0
    }
  );
};

const printSheet = (shelves: Parts, { books, sheet }: Kit) => {
  const [columns, rows, size] = [4, 3, 0.092];
  books.panel(0xf9f7f1, place([3.2455, 2.03, -0.2]), [
    columns * size + 0.012,
    rows * size + 0.012,
    0.002
  ]);
  const tiles: THREE.BufferGeometry[] = [];
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const print = new THREE.PlaneGeometry(size - 0.006, size - 0.018);
      const { uv } = print.attributes;
      for (let i = 0; i < uv.count; i++) uv.setY(i, 0.16 + uv.getY(i) * 0.84);
      tiles.push(
        print.applyMatrix4(
          place([
            3.243,
            2.03 + (1 - row) * size - 0.004,
            -0.2 + (column - (columns - 1) / 2) * size
          ])
        )
      );
    }
  const mesh = shelves.mesh(
    mergeGeometries(tiles),
    new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.3 }),
    [0, 0, 0]
  );
  mesh.name = 'Square prints';
  mesh.castShadow = false;
  tiles.forEach((tile) => tile.dispose());
};

export const collection = async (shelves: Parts, kit: Kit) => {
  portrait(kit);
  leftCrowd(kit);
  await pause();
  middleTop(kit);
  await pause();
  standShelves(kit);
  await pause();
  cubeCrowd(kit);
  await pause();
  cases(kit);
  caseTops(kit);
  ledge(kit);
  printSheet(shelves, kit);
};
