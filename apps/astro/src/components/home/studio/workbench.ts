import * as THREE from 'three';
import { createBoard, createKeycap } from '../keycap';
import { createKeyLight } from '../key-light';
import type { Parts } from './parts';
import { outline, shell, slab } from './sculpt';

export const keyCenter = new THREE.Vector3(-1.28, 0.736, -0.961);
export const keyPitch = 0.019;

const keyboard = (desk: Parts) => {
  const console = desk.group('Mechanical keyboard', 'typing');
  console.root.position.copy(keyCenter);
  console.root.rotation.y = Math.PI / 2;
  console.root.scale.setScalar(keyPitch);
  const light = createKeyLight(false, true);
  const { board, space, plate, labels, press } = createBoard(light.keys);
  const key = new THREE.Mesh(createKeycap(), light.glass);
  key.name = 'H';
  key.position.y = 0.15;
  space.name = 'Space';
  plate.name = 'Plate';
  plate.position.y = -0.22;
  console.root.add(board, space, plate, key);
  console.box('gunmetal', [0, -0.56, 0], [15.84, 0.54, 5.87], 0.18, 3);
  console.box('brass', [0, -0.34, 0], [15.78, 0.12, 5.81], 0.056, 2);
  console.box('obsidian', [0, -0.2, 0], [15.63, 0.2, 5.67], 0.084, 2);
  console.box('amber', [0, -0.57, 2.94], [15.45, 0.035, 0.01]);
  const wide = [
    [-6.84, -2, 1.1],
    [6.61, -2, 1.64],
    [-6.576, -1, 1.52],
    [6.85, -1, 1.12],
    [-6.45, 0, 1.8],
    [6.44, 0, 1.81],
    [-6.18, 1, 2.26],
    [6.23, 1, 2.33],
    [-5.5, 2, 1.41],
    [-6.88, 2, 1.17],
    [-4.37, 2, 0.7],
    [3.09, 2, 1.38],
    [4.5, 2, 1.22],
    [5.78, 2, 1.16],
    [6.93, 2, 1.05]
  ];
  wide.forEach(([x, z, width], index) => {
    const cap = console.mesh(createKeycap(width), index === 5 ? 'brass' : 'obsidian', [
      x,
      z * z * 0.026,
      z
    ]);
    cap.rotation.x = z * 0.035;
    console.box('aluminium', [x, 0.357 + z * z * 0.026, z], [0.24, 0.006, 0.037]);
  });
  console.root.traverse((object) => object.layers.enable(1));
  const held = new Set<string>();
  let pressure = 0;
  return {
    held,
    labels,
    update(time: number, delta: number, night: boolean, hover: boolean) {
      pressure = THREE.MathUtils.damp(pressure, Number(hover || held.has('H')), 16, delta);
      key.position.y = 0.15 + Math.sin(time * 1.2) * 0.014 - pressure * 0.15;
      light.uniforms.time.value = time;
      light.uniforms.night.value = Number(night);
      light.uniforms.pressure.value = pressure;
      press(held, delta);
    }
  };
};

const seating = (room: Parts) => {
  const chair = room.group('Chair');
  chair.root.position.set(-0.62, 0, -0.78);
  chair.root.rotation.y = -0.16;
  chair.mesh(
    shell(
      [
        [0.245, 0.418, 0.19],
        [0.2, 0.438, 0.222],
        [0.06, 0.428, 0.236],
        [-0.09, 0.428, 0.238],
        [-0.178, 0.472, 0.236],
        [-0.218, 0.565, 0.232],
        [-0.24, 0.69, 0.226],
        [-0.262, 0.8, 0.2],
        [-0.27, 0.846, 0.165]
      ],
      0.021,
      0.062
    ),
    'cognac',
    [0, 0, 0]
  );
  chair.mesh(
    shell(
      [
        [-0.158, 0.5, 0.172],
        [-0.186, 0.58, 0.19],
        [-0.206, 0.69, 0.188],
        [-0.226, 0.79, 0.16]
      ],
      0.044,
      0.034
    ),
    'cream',
    [0, 0, 0]
  );
  chair.drum('steel', [0, 0.402, 0], 0.115, 0.012);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      chair.rod('steel', [x * 0.1, 0.405, z * 0.1], [x * 0.226, 0.012, z * 0.216], 0.0115, 16);
      chair.drum('rubber', [x * 0.227, 0.007, z * 0.217], 0.014, 0.014, 'y', 16);
    }
  }
};

const mats = (room: Parts) => {
  const mat = room.group('Desk mat');
  mat.box('shag', [-0.36, 0.009, -0.78], [1.4, 0.018, 1.14], 0.008);
  const tooth = (x: number, z: number, along: boolean) =>
    mat.box('foam', [x, 0.006, z], along ? [0.034, 0.012, 0.03] : [0.03, 0.012, 0.034], 0.003);
  for (const side of [-1, 1]) {
    mat.box('foam', [-0.36, 0.006, -0.78 + side * 0.583], [1.46, 0.012, 0.032]);
    mat.box('foam', [-0.36 + side * 0.713, 0.006, -0.78], [0.032, 0.012, 1.19]);
    for (let i = 0; i < 24; i++) tooth(-1.05 + i * 0.06, -0.78 + side * 0.61, true);
    for (let i = 0; i < 20; i++) tooth(-0.36 + side * 0.74, -1.35 + i * 0.06, false);
  }
};

const piano = (room: Parts) => {
  const instrument = room.group('Piano', 'piano');
  const profile = outline(
    [
      [-0.163, -0.03],
      [-0.16, 0.05],
      [-0.12, 0.062],
      [-0.02, 0.052],
      [0.0, 0.024],
      [0.158, 0.016],
      [0.164, -0.03]
    ],
    0.12
  );
  instrument.mesh(slab(profile, 1.03, 0.004), 'lacquer', [-1.48, 0.765, 0.58]);
  for (const z of [0.083, 1.077])
    instrument.box('lacquer', [-1.4, 0.8, z], [0.17, 0.05, 0.03], 0.01, 3);
  const unit = 0.951 / 36;
  let black = 0;
  for (let i = 0; i < 36; i++) {
    const z = 1.055 - (i + 0.5) * unit;
    const ivory = instrument.box(
      'porcelain',
      [-1.393, 0.803, z],
      [0.144, 0.024, unit - 0.0011],
      0.0022,
      3
    );
    ivory.name = `Keyboard white key ${String(i + 1).padStart(2, '0')}`;
    if (i === 35 || [2, 6].includes(i % 7)) continue;
    const ebony = instrument.box(
      'lacquer',
      [-1.424, 0.819, z - unit * 0.5],
      [0.087, 0.022, unit * 0.55],
      0.003,
      3
    );
    ebony.name = `Keyboard black key ${String(++black).padStart(2, '0')}`;
  }
  instrument.box('optic', [-1.565, 0.829, 0.58], [0.05, 0.004, 0.16], 0.002);
  for (let i = 0; i < 14; i++) {
    const z = i < 7 ? 0.98 - i * 0.045 : 0.45 - (i - 7) * 0.045;
    instrument.box('rubber', [-1.565, 0.829, z], [0.02, 0.008, 0.03], 0.003);
  }
  for (const z of [0.24, 0.28])
    instrument.drum('rubber', [-1.565, 0.831, z - 0.13], 0.012, 0.016, 'y', 24);
  for (const side of [-1, 1]) {
    const x = -1.48 + 0.03 * side;
    instrument.rod('steel', [x, 0.03, 0.2], [x, 0.715, 0.96], 0.014, 20);
    instrument.rod('steel', [x, 0.03, 0.96], [x, 0.715, 0.2], 0.014, 20);
    for (const y of [0.024, 0.722])
      instrument.rod(
        'steel',
        [-1.65, y, 0.58 + side * 0.39],
        [-1.306, y, 0.58 + side * 0.39],
        0.015,
        20
      );
  }
  instrument.drum('steel', [-1.48, 0.372, 0.58], 0.03, 0.09, 'x', 32);
};

const monitor = (desk: Parts) => {
  const display = desk.group('Display', 'projects');
  display.box('laminate', [-1.65, 0.846, -0.835], [0.22, 0.016, 1.1], 0.004, 3);
  for (const z of [-0.3, -1.37])
    display.box('laminate', [-1.65, 0.779, z], [0.21, 0.12, 0.018], 0.004);
  display.box('foam', [-1.575, 0.826, -0.835], [0.075, 0.066, 1.06], 0.014, 5);
  display.box('rubber', [-1.655, 0.861, -0.84], [0.15, 0.012, 0.24], 0.005, 3);
  display.box('rubber', [-1.705, 0.95, -0.84], [0.024, 0.19, 0.05], 0.008, 3);
  display.box('rubber', [-1.684, 1.1555, -0.84], [0.03, 0.375, 0.648], 0.007, 4);
  display.box('rubber', [-1.707, 1.12, -0.84], [0.03, 0.22, 0.36], 0.014, 4);
  display.box('lacquer', [-1.6665, 1.1555, -0.84], [0.004, 0.368, 0.641], 0.0015);
  display.box('standby', [-1.6636, 0.975, -0.545], [0.001, 0.0016, 0.008]);
};

const airConditioner = (room: Parts) => {
  const unit = room.group('Air conditioner');
  const profile = outline(
    [
      [-0.115, 0.13],
      [0.045, 0.13],
      [0.098, 0.105],
      [0.115, 0.03],
      [0.108, -0.055],
      [0.062, -0.115],
      [-0.04, -0.13],
      [-0.115, -0.125]
    ],
    0.28
  );
  unit.mesh(slab(profile, 0.81, 0.008), 'enamel', [-1.662, 2.115, -1.014]);
  unit.box('chrome', [-1.553, 2.083, -1.014], [0.008, 0.007, 0.77], 0.002);
  const vane = unit.box('enamel', [-1.573, 2.012, -1.014], [0.07, 0.007, 0.72], 0.003);
  vane.rotation.z = 0.62;
  unit.box('rubber', [-1.597, 2.001, -1.014], [0.05, 0.004, 0.7]).rotation.z = 0.62;
  unit.box('standby', [-1.5475, 2.1, -1.3], [0.001, 0.003, 0.012]);
};

export const workbench = (room: Parts) => {
  const desk = room.group('Desk');
  const corner = 0.035;
  const top = new THREE.Shape();
  const [w, d] = [0.355, 0.765];
  top.moveTo(-w + corner, -d);
  top.lineTo(w - corner, -d);
  top.quadraticCurveTo(w, -d, w, -d + corner);
  top.lineTo(w, d - corner);
  top.quadraticCurveTo(w, d, w - corner, d);
  top.lineTo(-w + corner, d);
  top.quadraticCurveTo(-w, d, -w, d - corner);
  top.lineTo(-w, -d + corner);
  top.quadraticCurveTo(-w, -d, -w + corner, -d);
  const board = slab(top, 0.026, 0.003);
  board.rotateX(-Math.PI / 2);
  desk.mesh(board, 'laminate', [-1.425, 0.707, -0.785]);
  desk.box('enamel', [-1.45, 0.676, -0.785], [0.09, 0.034, 1.24], 0.004);
  for (const z of [-0.23, -1.34]) {
    desk.box('enamel', [-1.45, 0.022, z], [0.62, 0.032, 0.07], 0.013, 3);
    desk.box('enamel', [-1.45, 0.24, z], [0.1, 0.42, 0.066], 0.008, 3);
    desk.box('enamel', [-1.45, 0.52, z], [0.082, 0.3, 0.05], 0.006, 3);
    desk.box('enamel', [-1.45, 0.684, z], [0.5, 0.018, 0.06], 0.004);
    for (const x of [-1.72, -1.18]) desk.drum('rubber', [x, 0.004, z], 0.022, 0.008, 'y', 24);
  }
  desk.box('enamel', [-1.45, 0.12, -0.785], [0.03, 0.06, 1.1], 0.006);
  const card = desk.group('Name card', 'namecard');
  card.box('paper', [-1.17, 0.7235, -0.234], [0.055, 0.004, 0.091], 0.0008);
  card.box('amber', [-1.187, 0.7258, -0.256], [0.008, 0.0004, 0.02]);
  for (let i = 0; i < 4; i++)
    card.box('rubber', [-1.176 + i * 0.008, 0.7258, -0.225], [0.0018, 0.0004, 0.042 - i * 0.006]);
  monitor(desk);
  mats(room);
  airConditioner(room);
  seating(room);
  piano(room);
  return keyboard(desk);
};
