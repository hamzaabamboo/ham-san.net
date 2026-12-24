import * as THREE from 'three';
import { pause, type Parts, type Point } from './parts';
import { belongings } from './belongings';
import { clear, matte } from './mattes';
import { lathe, outline, slab } from './sculpt';
import { duffel } from './duffel';
import { dyeworks } from './dye';
import { pointedHat } from './hat';
import { itabag } from './itabag';
import { photobag } from './photobag';
import { shelfware } from './shelfware';
import { taiko } from './taiko';
import { wallgoods } from './wallgoods';
import { whiteCat } from './whitecat';

const floorThings = (room: Parts) => {
  const roller = room.group('Foam roller');
  const navy = matte(0x2c4a86, 0.8);
  roller.root.position.set(1.23, 0, -1.72);
  roller.mesh(
    lathe([
      [0.046, 0],
      [0.062, 0],
      [0.062, 0.33],
      [0.046, 0.33],
      [0.046, 0]
    ]),
    navy,
    [0, 0, 0]
  );
  roller.mesh(
    new THREE.CylinderGeometry(0.0458, 0.0458, 0.328, 48, 1, true),
    matte(0xef7f2c, 0.7, true),
    [0, 0.165, 0]
  );
  for (let ring = 0; ring < 6; ring++)
    for (let i = 0; i < 10; i++) {
      const a = ((i + (ring % 2) / 2) / 10) * Math.PI * 2;
      const block = roller.box(
        navy,
        [Math.cos(a) * 0.064, 0.031 + ring * 0.054, Math.sin(a) * 0.064],
        [0.012, 0.043, 0.03],
        0.004,
        2
      );
      block.rotation.y = -a;
    }

  const [cx, cz] = [2.42, -1.5];
  const cushion = room.group('Floor cushion');
  cushion.mesh(
    lathe(
      [
        [0.001, 0.004],
        [0.19, 0.004],
        [0.226, 0.022],
        [0.238, 0.055],
        [0.226, 0.088]
      ],
      96
    ),
    matte(0xb8dcc6, 0.9),
    [cx, 0, cz]
  );
  cushion.mesh(
    lathe(
      [
        [0.226, 0.088],
        [0.19, 0.106],
        [0.1, 0.114],
        [0.001, 0.115]
      ],
      96
    ),
    matte(0xf5cf56, 0.9),
    [cx, 0, cz]
  );
  const piping = new THREE.CatmullRomCurve3(
    Array.from({ length: 120 }, (_, i) => {
      const a = (i / 120) * Math.PI * 2;
      const r = 0.228 + 0.003 * Math.sin(a * 24);
      return new THREE.Vector3(Math.cos(a) * r, 0.088 + 0.003 * Math.cos(a * 24), Math.sin(a) * r);
    }),
    true
  );
  cushion.mesh(new THREE.TubeGeometry(piping, 360, 0.005, 8, true), matte(0xf3f0e4, 0.9), [
    cx,
    0,
    cz
  ]);
  const towels = room.group('Towel stack', 'events');
  towels.root.position.set(0.335 - cx, 0.292, 1.64 - cz);
  [0x8fc4e8, 0x5b2f8f, 0xeaa92c, 0xe4532d, 0xf6f3ec].forEach((tint, i) => {
    const y = 0.128 + i * 0.026;
    const turn = [0.05, -0.09, 0.12, -0.04, 0.07][i];
    for (const layer of [-0.0062, 0.0062]) {
      const fold = towels.box(
        matte(tint, 0.95),
        [cx, y + layer, cz],
        [0.2 - i * 0.006, 0.0122, 0.155],
        0.006,
        4
      );
      fold.rotation.y = turn;
    }
    if (i > 2)
      for (const [dx, dz] of [
        [-0.05, 0.03],
        [0.045, -0.035]
      ])
        towels.box(
          matte(i === 3 ? 0xf6f3ec : 0xe4532d, 0.95),
          [cx + dx, y + 0.0128, cz + dz],
          [0.06, 0.0012, 0.045]
        ).rotation.y = turn;
  });

  taiko(room);

  const board = room.group('Shogi board', 'hobbies');
  board.root.position.set(1.985, 0, -0.61);
  const wood = matte(0xe3b36b);
  board.box(wood, [0, 0.014, 0], [0.33, 0.028, 0.36], 0.003, 3);
  for (let i = 0; i <= 9; i++) {
    board.box(matte(0x4a3522), [-0.14 + (i * 0.28) / 9, 0.0283, 0], [0.0014, 0.0006, 0.306]);
    board.box(matte(0x4a3522), [0, 0.0283, -0.153 + (i * 0.306) / 9], [0.28, 0.0006, 0.0014]);
  }
  for (const [y, turn] of [
    [0.046, 0.1],
    [0.081, -0.06]
  ])
    board.box(matte(0xd9a65c), [0.1, y, -0.12], [0.085, 0.034, 0.1], 0.004, 3).rotation.y = turn;

  const ball = room.group('Massage ball');
  const ice = matte(0x8fc3ea, 0.35);
  const at: Point = [1.365, 0.036, -1.76];
  ball.mesh(new THREE.SphereGeometry(0.03, 36, 24), ice, at);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 90; i++) {
    const y = 1 - (i / 89) * 2;
    const r = Math.sqrt(1 - y * y);
    const way = new THREE.Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r);
    const spike = ball.mesh(
      new THREE.ConeGeometry(0.0032, 0.009, 7),
      ice,
      way
        .clone()
        .multiplyScalar(0.033)
        .add(new THREE.Vector3(...at))
        .toArray()
    );
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way);
  }
};

const rackThings = (room: Parts) => {
  const tub = room.group('Kendama tub', 'kendama');
  tub.root.position.set(0.625, 0.086, -1.64);
  const foil = new THREE.MeshPhysicalMaterial({
    color: 0xc9ced8,
    metalness: 0.55,
    roughness: 0.32,
    iridescence: 1,
    iridescenceIOR: 1.5,
    side: THREE.DoubleSide
  });
  tub.mesh(
    lathe(
      [
        [0.001, 0.002],
        [0.066, 0.004],
        [0.075, 0.03],
        [0.083, 0.19],
        [0.08, 0.196]
      ],
      40
    ),
    foil,
    [0, 0, 0]
  );
  const wood = matte(0xdcb77f);
  [
    [-0.035, 0.03, 0.2, 0xe0303a],
    [0.034, 0.02, -0.25, 0x3aa866],
    [0, -0.036, 0.1, 0xf08a2c]
  ].forEach(([x, z, lean, tint]) => {
    const toy = tub.group('Spare kendama');
    toy.root.position.set(x, 0.16, z);
    toy.root.rotation.z = lean;
    toy.drum(wood, [0, 0.03, 0], 0.0075, 0.12, 'y', 20);
    toy.mesh(
      lathe(
        [
          [0.006, -0.018],
          [0.018, -0.012],
          [0.0075, 0],
          [0.018, 0.012],
          [0.006, 0.018]
        ],
        28
      ),
      wood,
      [0, 0.06, 0]
    ).rotation.z = Math.PI / 2;
    toy.mesh(new THREE.SphereGeometry(0.026, 28, 18), matte(tint, 0.35), [0.024, 0.012, 0.012]);
  });
};

const cameraShelfThings = (room: Parts) => {
  const top = 0.981;
  const diffuser = room.group('Reed diffuser');
  const [x, y, z] = [2.975, 1.451, -0.872];
  diffuser.mesh(
    lathe([
      [0.001, 0.001],
      [0.036, 0.001],
      [0.041, 0.012],
      [0.041, 0.035],
      [0.033, 0.055],
      [0.015, 0.064]
    ]),
    clear(0x8b6cc4, 0.72),
    [x, y, z]
  );
  diffuser.drum(matte(0xc9c5d6, 0.3), [x, y + 0.071, z], 0.0145, 0.016, 'y', 32);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    diffuser.rod(
      matte(0xe4cfa2),
      [x - Math.cos(a) * 0.006, y + 0.02, z - Math.sin(a) * 0.006],
      [x + Math.cos(a) * 0.036, y + 0.165, z + Math.sin(a) * 0.036],
      0.0017,
      8
    );
  }

  const game = room.group('Game console');
  game.root.position.set(0.455, top + 0.052, 1.56);
  game.root.rotation.set(0.16, Math.PI, 0, 'YXZ');
  game.box(matte(0x26272b), [0, 0, 0], [0.174, 0.1, 0.012], 0.003, 3);
  game.box(matte(0x07080a, 0.15), [0, 0, 0.0062], [0.15, 0.085, 0.001]);
  for (const [side, tint] of [
    [-1, 0x12b5e6],
    [1, 0xff5a45]
  ]) {
    game.box(matte(tint), [side * 0.105, 0, 0], [0.035, 0.1, 0.014], 0.0068, 5);
    game.drum(matte(0x2a2b2f), [side * 0.105, side * -0.022, 0.01], 0.0085, 0.008, 'z', 28);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      game.drum(
        matte(0x2a2b2f),
        [side * 0.105 + Math.cos(a) * 0.0078, side * 0.02 + Math.sin(a) * 0.0078, 0.0078],
        0.0033,
        0.003,
        'z',
        18
      );
    }
  }

  const projector = room.group('Projector');
  projector.rod('steel', [0.265, 0.99, 1.77], [0.265, 1.36, 1.77], 0.0085, 24);
  projector.drum('steel', [0.265, 1.2, 1.77], 0.0125, 0.05, 'y', 24);
  const white = matte(0xf4f4f2, 0.4);
  const shell = projector.group('Projector body');
  shell.root.position.set(0.265, 1.405, 1.74);
  shell.root.rotation.y = 0.35;
  shell.box(white, [0, 0, 0], [0.17, 0.078, 0.145], 0.018, 6);
  const cap = matte(0x17181a, 0.55);
  shell.mesh(
    lathe(
      [
        [0.0001, 0.0125],
        [0.0285, 0.0125],
        [0.0296, 0.0148],
        [0.0335, 0.0148],
        [0.0352, 0.0128],
        [0.0356, 0.0096],
        [0.0356, -0.004]
      ],
      64
    ).rotateX(-Math.PI / 2),
    cap,
    [0.032, 0, -0.072]
  );
  shell.box(matte(0xc9c9c5, 0.6), [0.012, 0.0386, -0.03], [0.078, 0.0016, 0.034], 0.0007);
  shell.box(matte(0x9fa09d, 0.7), [0.012, 0.0394, -0.0405], [0.07, 0.0008, 0.008], 0.0003);
  for (let row = 0; row < 7; row++)
    for (const column of [-0.036, 0, 0.036])
      shell.box(matte(0x2a2b2e), [0.0852, -0.021 + row * 0.007, column], [0.001, 0.0028, 0.03]);
  const key = matte(0xe9e9e6, 0.35);
  shell.drum(key, [-0.03, 0.0396, 0.03], 0.0135, 0.0026, 'y', 40);
  shell.drum(white, [-0.03, 0.0412, 0.03], 0.0056, 0.0022, 'y', 28);
  for (const [x, z] of [
    [-0.052, 0.012],
    [-0.056, 0.036],
    [-0.012, 0.05]
  ])
    shell.drum(key, [x, 0.0394, z], 0.0048, 0.0024, 'y', 20);
  for (const x of [-0.062, 0.062])
    for (const z of [-0.05, 0.05]) shell.drum(cap, [x, -0.0405, z], 0.0062, 0.005, 'y', 20);
  projector.drum('steel', [0.265, 1.338, 1.77], 0.0155, 0.03, 'y', 32);
  projector.drum('steel', [0.265, 1.318, 1.77], 0.0125, 0.012, 'y', 32);
  projector.mesh(new THREE.SphereGeometry(0.0072, 20, 14), white, [0.265, 1.358, 1.77]);

  const bands = room.group('Wristbands', 'events');
  [0xf6d92f, 0xa9cf3f, 0xf29ab8].forEach((tint, i) => {
    const band = bands.mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.013, 48, 1, true),
      matte(tint, 0.6, true),
      [0.5 + i * 0.004, 0.409 + i * 0.0135, 1.6]
    );
    band.rotation.z = i * 0.05;
  });

  const tripod = room.group('Tripod');
  const black = matte(0x222327);
  tripod.root.position.set(0.76, 0, 1.76);
  tripod.root.rotation.z = -0.05;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    tripod.rod(black, [c * 0.03, 0.012, s * 0.03], [c * 0.02, 0.34, s * 0.02], 0.0075, 16);
    tripod.rod(black, [c * 0.02, 0.33, s * 0.02], [c * 0.014, 0.62, s * 0.014], 0.0105, 16);
    tripod.mesh(new THREE.SphereGeometry(0.011, 16, 12), matte(0x0f0f10, 0.95), [
      c * 0.03,
      0.01,
      s * 0.03
    ]);
  }
  tripod.drum(black, [0, 0.645, 0], 0.024, 0.05, 'y', 32);
  tripod.box(black, [0, 0.695, 0], [0.034, 0.05, 0.03], 0.006, 3);
  tripod.box(matte(0x3b3d43), [0, 0.727, 0], [0.05, 0.012, 0.045], 0.004, 3);
  tripod.rod(black, [0.01, 0.69, 0], [0.05, 0.6, -0.1], 0.0055, 14);
};

const stripedBag = (room: Parts) => {
  const bag = room.group('Striped bag');
  bag.root.position.set(0.672, 0.7, 1.55);
  bag.root.rotation.y = Math.PI / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const paint = canvas.getContext('2d')!;
  paint.fillStyle = '#fbf8ee';
  paint.fillRect(0, 0, 256, 256);
  paint.strokeStyle = '#f2c52c';
  paint.lineWidth = 26;
  for (let i = -5; i < 11; i++) {
    paint.beginPath();
    paint.moveTo(i * 52, 270);
    paint.lineTo(i * 52 + 150, -14);
    paint.stroke();
  }
  paint.fillStyle = '#d8322f';
  paint.fillRect(70, 118, 116, 26);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const shape = outline(
    [
      [-0.03, 0.17],
      [0.03, 0.17],
      [0.075, 0.02],
      [0.1, -0.17],
      [0, -0.19],
      [-0.1, -0.17],
      [-0.075, 0.02]
    ],
    0.3
  );
  const body = slab(shape, 0.03, 0.013, 5);
  const { position, uv } = body.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) * 4 + 0.5, position.getY(i) * 2.6 + 0.5);
  bag.mesh(body, new THREE.MeshStandardMaterial({ map, roughness: 0.92 }), [0, 0, 0]);
  const loop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.024, 0.16, 0),
    new THREE.Vector3(-0.016, 0.23, 0),
    new THREE.Vector3(0.016, 0.23, 0),
    new THREE.Vector3(0.024, 0.16, 0)
  ]);
  bag.mesh(new THREE.TubeGeometry(loop, 30, 0.005, 8), matte(0xf2c52c, 0.9), [0, 0, 0]);
};

export const keepsakes = async (room: Parts, print: (name: string) => THREE.Texture) => {
  shelfware(room);
  await pause();
  floorThings(room);
  rackThings(room);
  await pause();
  cameraShelfThings(room);
  stripedBag(room);
  await pause();
  duffel(room, [-1.22, 0, -0.8], 0);
  whiteCat(room, [2.43, 0.114, -1.32], 0.05, 0.13);
  pointedHat(room, [0.8, 0.96, -1.7], 0.25, 0.42);
  await pause();
  const dyes = dyeworks();
  const badges = new THREE.MeshStandardMaterial({
    map: print('itabag'),
    alphaTest: 0.5,
    roughness: 0.24,
    side: THREE.DoubleSide
  });
  await itabag(room, dyes, badges, [2.995, 0.076, -1.43], -1.45);
  await pause();
  photobag(room, dyes, badges, [-0.06, 0, 1.66], Math.PI - 0.12);
  await pause();
  wallgoods(room, dyes, print('belongings'));
  await pause();
  await belongings(room, dyes, print('belongings'));
};
