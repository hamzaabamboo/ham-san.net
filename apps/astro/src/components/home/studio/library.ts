import * as THREE from 'three';
import { pause, type Parts, type Point } from './parts';
import { bookbinder, type Books } from './books';
import { collection } from './collection';
import { matte } from './mattes';
import { pictures } from './pictures';
import { acrylics, place, type Acrylics } from './stands';

const units = {
  left: { from: -1.67, to: -0.955, decks: [0.075, 0.69, 1.085, 1.47] },
  middle: { from: -0.945, to: -0.415, decks: [0.05, 0.31, 0.595, 0.88, 1.165, 1.45] },
  cubes: {
    from: -0.405,
    to: 0.68,
    decks: [
      [0.045, 0.29, 0.54, 0.8],
      [0.045, 0.375, 0.715],
      [0.045, 0.27, 0.51, 0.8]
    ],
    top: 1.12
  }
};
const front = 2.94;

const deckSurface = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const paint = canvas.getContext('2d')!;
  paint.fillStyle = '#f1f1ee';
  paint.fillRect(0, 0, 128, 128);
  paint.fillStyle = '#85888b';
  for (const [x, y] of [
    [32, 16],
    [96, 16],
    [0, 48],
    [64, 48],
    [128, 48],
    [32, 80],
    [96, 80],
    [0, 112],
    [64, 112],
    [128, 112]
  ]) {
    paint.beginPath();
    paint.moveTo(x - 25, y);
    paint.lineTo(x, y - 11);
    paint.lineTo(x + 25, y);
    paint.lineTo(x, y + 11);
    paint.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.45, side: THREE.DoubleSide });
};

const metalUnit = (shelves: Parts) => {
  const { from, to, decks } = units.left;
  const width = to - from;
  const middle = (from + to) / 2;
  const mesh = deckSurface();
  for (const z of [from + 0.015, to - 0.015]) {
    for (const x of [2.921, 3.232])
      shelves.box('laminate', [x, 0.815, z], [0.03, 1.63, 0.03], 0.003, 2);
    for (const y of [1.617, 0.045])
      shelves.box('laminate', [3.0765, y, z], [0.285, 0.026, 0.026], 0.003, 2);
  }
  for (const y of decks) {
    for (const x of [2.921, 3.232])
      shelves.box('laminate', [x, y - 0.018, middle], [0.028, 0.036, width - 0.056], 0.003, 2);
    for (const z of [from + 0.015, to - 0.015])
      shelves.box('laminate', [3.0765, y - 0.018, z], [0.285, 0.036, 0.024], 0.003, 2);
    const deck = new THREE.PlaneGeometry(0.29, width - 0.05);
    const { uv } = deck.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 11, uv.getY(i) * 26);
    shelves.mesh(deck.rotateX(-Math.PI / 2), mesh, [3.0765, y - 0.0015, middle]);
  }
};

const boardUnit = (shelves: Parts) => {
  const { from, to, decks } = units.middle;
  const middle = (from + to) / 2;
  const inner = to - from - 0.036;
  const top = decks[decks.length - 1];
  for (const z of [from + 0.009, to - 0.009])
    shelves.box('laminate', [3.0775, top / 2 + 0.008, z], [0.345, top + 0.016, 0.018], 0.0025, 2);
  shelves.box('laminate', [3.246, top / 2, middle], [0.006, top - 0.01, inner]);
  shelves.box('laminate', [2.93, 0.016, middle], [0.016, 0.032, inner]);
  for (const y of decks)
    shelves.box('laminate', [3.077, y - 0.009, middle], [0.338, 0.018, inner], 0.0025, 2);
};

const cubeUnit = (shelves: Parts) => {
  const { from, to, decks, top } = units.cubes;
  const pitch = (to - from - 0.018) / 3;
  const sky = matte(0x86d6dc, 0.55);
  const lagoon = matte(0x62c4da, 0.6);
  for (let i = 0; i <= 3; i++)
    shelves.box(
      'laminate',
      [3.0775, top / 2 - 0.009, from + 0.009 + pitch * i],
      [0.345, top - 0.018, 0.018],
      0.0025,
      2
    );
  shelves.box(
    'laminate',
    [3.0765, top - 0.01, (from + to) / 2],
    [0.347, 0.02, to - from],
    0.0025,
    2
  );
  shelves.box(sky, [3.082, top + 0.0004, (from + to) / 2], [0.33, 0.001, to - from - 0.008]);
  shelves.box(lagoon, [3.246, top / 2, (from + to) / 2], [0.006, top - 0.03, to - from - 0.02]);
  decks.forEach((column, i) => {
    const z = from + 0.009 + pitch * (i + 0.5);
    for (const y of column) {
      shelves.box('laminate', [3.077, y - 0.009, z], [0.338, 0.018, pitch - 0.018], 0.0025, 2);
      shelves.box(sky, [3.084, y + 0.0004, z], [0.32, 0.001, pitch - 0.02]);
    }
    for (const side of [-1, 1])
      if (i === 1)
        shelves.box(
          lagoon,
          [3.084, (top + 0.715) / 2, z + side * (pitch / 2 - 0.0092)],
          [0.32, top - 0.735, 0.0008]
        );
  });
};

const magazines = (books: Books) => {
  const [, low, high] = units.left.decks;
  books.row(high, front, -1.622, [
    { kind: 'slim', count: 14, lean: -0.19, settle: -0.12 },
    { kind: 'photobook', count: 1, pick: 2, lean: -0.1 },
    { kind: 'bold', count: 2, lean: -0.08, settle: -0.05 },
    { kind: 'photobook', count: 6, pick: 0, lean: -0.03, settle: -0.02 },
    { kind: 'bold', count: 1, pick: 0 },
    { kind: 'slim', count: 2 },
    { kind: 'bold', count: 1, pick: 1 },
    { kind: 'photobook', count: 2, pick: 1 },
    { kind: 'bold', count: 1, pick: 2 },
    { kind: 'photobook', count: 1, pick: 0 },
    { kind: 'bold', count: 1, pick: 3 },
    { kind: 'slim', count: 2 },
    { kind: 'bold', count: 2, pick: 4 },
    { kind: 'mook', count: 8, pick: 0 },
    { kind: 'headed', count: 3 },
    { kind: 'mook', count: 9, pick: 2 },
    { kind: 'bold', count: 1, pick: 5 },
    { kind: 'slim', count: 5 },
    { kind: 'headed', count: 1, pick: 1 }
  ]);
  books.flat('monthly', 2, [3.05, high + 0.3035, -1.18], 0.12);
  books.flat('mook', 1, [3.06, high + 0.312, -1.175], 0.07);
  books.row(low, front, -1.335, [
    { kind: 'monthly', count: 3, lean: 0.24, settle: 0.19 },
    { kind: 'monthly', count: 31, lean: 0.14, settle: 0.02 }
  ]);
};

const folders = (books: Books, acrylic: Acrylics) => {
  const [y] = units.left.decks;
  const tints = [
    0xf2e24b, 0xe58bb2, 0xd7e2e8, 0x7fa9c9, 0xf4f2ec, 0xd8584f, 0x9fc6bd, 0x3d4a68, 0xf4f2ec
  ];
  tints.forEach((tint, i) => {
    const tall = 0.31 + ((i * 7) % 5) * 0.012;
    const z = -1.2 + i * 0.024;
    books.block(tint, [3.075, y + tall / 2, z], [0.24, tall, 0.007], [0.05, 0, 0]);
    if (i % 2)
      acrylic.block([3.06, y + tall / 2 + 0.01, z + 0.011], [0.25, tall + 0.02, 0.01], {
        color: 0xdfe9ee,
        face: 0.4
      });
  });
};

const paperbacks = (books: Books) => {
  const [bottom, low, high] = units.middle.decks;
  const z = units.middle.from + 0.022;
  books.row(high, front, z, [
    { kind: 'sleeve', count: 1, lean: -0.06, tint: 0xf0d8d2 },
    { kind: 'mixed', count: 1, pick: 0, lean: -0.04 },
    { kind: 'mixed', count: 1, pick: 1 },
    { kind: 'mixed', count: 1, pick: 3 },
    { kind: 'mixed', count: 1, pick: 5 },
    { kind: 'mixed', count: 1, pick: 1 },
    { kind: 'mixed', count: 1, pick: 7 },
    { kind: 'mixed', count: 3, pick: 2 },
    { kind: 'mixed', count: 3, pick: 4 },
    { kind: 'mixed', count: 1, pick: 6 },
    { kind: 'mixed', count: 3, pick: 1 }
  ]);
  books.block(0xf5f3ee, [3.0, high + 0.108, -0.528], [0.19, 0.216, 0.036], [0.05, 0, 0]);
  books.block(0x4fb4e0, [3.05, high + 0.11, -0.497], [0.2, 0.22, 0.01], [0.07, 0, 0]);
  books.block(0x2d3f73, [3.09, high + 0.1, -0.466], [0.17, 0.2, 0.034], [0.04, 0, 0]);
  books.row(low, front, z, [
    { kind: 'paperback', count: 3, pick: 0 },
    { kind: 'paperback', count: 2, pick: 4 },
    { kind: 'paperback', count: 3, pick: 1 },
    { kind: 'paperback', count: 2, pick: 6 },
    { kind: 'paperback', count: 1, pick: 2 },
    { kind: 'paperback', count: 1, pick: 3 },
    { kind: 'paperback', count: 9 },
    { kind: 'paperback', count: 4, lean: -0.14, settle: -0.18 }
  ]);
  books.row(bottom, front, z, [
    { kind: 'mixed', count: 9 },
    { kind: 'paperback', count: 12 }
  ]);
};

const discs = (books: Books) => {
  const [left, , right] = units.cubes.decks;
  books.row(left[2], front + 0.05, -0.382, [{ kind: 'album', count: 27 }]);
  books.row(left[2] + 0.126, front + 0.055, -0.38, [
    { kind: 'album', count: 5 },
    { kind: 'disc', count: 1, pick: 3 }
  ]);
  books.block(0x8c2f3f, [3.05, left[2] + 0.139, -0.185], [0.17, 0.024, 0.2], [0, 0.08, 0]);
  books.block(0x34363d, [3.06, left[2] + 0.159, -0.19], [0.16, 0.014, 0.19], [0, -0.05, 0]);
  books.block(0xe6d84a, [3.05, left[2] + 0.17, -0.185], [0.17, 0.007, 0.21], [0, 0.03, 0]);
  books.row(left[1], front + 0.02, -0.38, [
    { kind: 'disc', count: 7 },
    { kind: 'mixed', count: 7 },
    { kind: 'disc', count: 8 }
  ]);
  books.row(left[0], front + 0.02, -0.38, [
    { kind: 'paperback', count: 1, pick: 2 },
    { kind: 'mixed', count: 4, pick: 7 },
    { kind: 'mixed', count: 6 }
  ]);
  const z = 0.331;
  books.row(right[2], front + 0.02, z, [{ kind: 'disc', count: 24 }]);
  books.row(right[2] + 0.126, front + 0.025, z, [{ kind: 'disc', count: 23 }]);
  books.block(0x26262b, [3.0, right[2] + 0.075, 0.62], [0.13, 0.15, 0.05], [0.05, 0.06, 0]);
  books.block(0xc93a42, [3.0, right[2] + 0.07, 0.653], [0.15, 0.14, 0.008]);
  books.row(right[1], front + 0.03, z, [
    { kind: 'disc', count: 2, pick: 7 },
    { kind: 'album', count: 18 },
    { kind: 'album', count: 3, lean: 0.28, settle: 0.2 }
  ]);
  books.block(0xf1e4c4, [2.96, right[1] + 0.004, 0.48], [0.05, 0.006, 0.16], [0, 0.2, 0]);
  books.row(right[0], front + 0.02, z, [
    { kind: 'paperback', count: 1, pick: 3, tint: 0xb8e04a },
    { kind: 'mixed', count: 2, pick: 5, tint: 0xd9cdf0 },
    { kind: 'mixed', count: 6, pick: 1 },
    { kind: 'mixed', count: 4 }
  ]);
};

const binders = (books: Books, acrylic: Acrylics) => {
  const [low, middle, high] = units.cubes.decks[1];
  const z = -0.024;
  books.row(middle, front - 0.02, z, [
    { kind: 'starry', count: 1 },
    { kind: 'pastel', count: 3 },
    { kind: 'sleeve', count: 1 },
    { kind: 'binder', count: 2 },
    { kind: 'tagged', count: 1 },
    { kind: 'binder', count: 1 },
    { kind: 'sleeve', count: 3, tint: 0xb9c6e2 }
  ]);
  books.row(low, front, z, [
    { kind: 'sleeve', count: 1, tint: 0x8a4a9a },
    { kind: 'sleeve', count: 2, tint: 0xa85a52 },
    { kind: 'sleeve', count: 1, tint: 0x9ad4d6 },
    { kind: 'sleeve', count: 12 },
    { kind: 'sleeve', count: 3, tint: 0xf3d2dc }
  ]);
  for (const [at, tint] of [
    [0.07, 0x5d6a4d],
    [0.15, 0x45b7cc]
  ])
    books.block(tint, [front + 0.004, low + 0.17, at], [0.012, 0.12, 0.018]);
  books.row(high, front + 0.05, z, [
    { kind: 'sleeve', count: 2, tint: 0xf0c069 },
    { kind: 'sleeve', count: 2, tint: 0xc9d6e6 },
    { kind: 'mixed', count: 1, pick: 0 }
  ]);
  for (const [i, tint] of [0x9fbdd6, 0xc5b3e6, 0xe3ecf2].entries())
    acrylic.pane(
      [
        new THREE.Vector2(-0.12, 0),
        new THREE.Vector2(0.12, 0),
        new THREE.Vector2(0.12, 0.24),
        new THREE.Vector2(-0.12, 0.29)
      ],
      0.004,
      place([3.08, high, 0.05 + i * 0.022], 1.32 + i * 0.05),
      { color: tint, face: 0.5 }
    );
};

const tubes = (books: Books, acrylic: Acrylics) => {
  const y = units.cubes.decks[2][3];
  const caps = [0xd8c5a4, 0xb291dc, 0x9bdbe6, 0x232327, 0xdcc9aa, 0x232327];
  caps.forEach((cap, i) => {
    const z = 0.356 + i * 0.0535;
    const x = 2.898 + (i % 3) * 0.004;
    const at = (dx: number, height: number): Point => [x + dx, y + height, z];
    books.block(
      [0x9aa2ab, 0x858d98, 0x9aa2ab, 0x7b838f][i % 4],
      at(0.135, 0.138),
      [0.21, 0.24, 0.03]
    );
    acrylic.block(at(0.12, 0.142), [0.24, 0.262, 0.045], {
      color: 0xd3dbe1,
      face: 0.34,
      edge: 0.5
    });
    books.block(cap, at(0.12, 0.278), [0.246, 0.014, 0.049]);
    books.block(cap, at(0.12, 0.007), [0.246, 0.014, 0.049]);
    books.block(cap, at(-0.003, 0.258), [0.004, 0.036, 0.018]);
    if (i < 3 || i === 4) books.block(cap, at(-0.003, 0.028), [0.004, 0.034, 0.03]);
    books.tag('note', at(-0.0035, 0.196), [0.0015, 0.064, 0.034]);
    for (const height of [0.236, 0.036])
      books.block(0xeceef0, at(-0.0055, height), [0.003, 0.0055, 0.0055], [Math.PI / 4, 0, 0]);
  });
};

export const library = async (room: Parts, print: (name: string) => THREE.Texture) => {
  const shelves = room.group('Library', 'hobbies');
  metalUnit(shelves);
  boardUnit(shelves);
  cubeUnit(shelves);
  await pause();
  const books = bookbinder();
  const acrylic = acrylics(print('stands'));
  const art = pictures();
  magazines(books);
  folders(books, acrylic);
  await pause();
  paperbacks(books);
  discs(books);
  binders(books, acrylic);
  tubes(books, acrylic);
  await pause();
  await collection(shelves, { books, acrylic, art, sheet: print('poster-yellow') });
  await pause();
  shelves.root.add(books.mesh(), ...acrylic.meshes());
  art.show(shelves);
};
