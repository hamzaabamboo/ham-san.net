import * as THREE from 'three';
import { createBoard, createKeycap } from '../keycap';
import { createKeyLight } from '../key-light';
import type { Parts, Point } from './parts';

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
  chair.drum('gunmetal', [0, 0.247, 0], 0.031, 0.402);
  chair.drum('brass', [0, 0.34, 0], 0.034, 0.018);
  for (let i = 0; i < 5; i++) {
    const x = Math.cos((i * 2 * Math.PI) / 5) * 0.232;
    const z = Math.sin((i * 2 * Math.PI) / 5) * 0.232;
    chair.rod('gunmetal', [0, 0.112, 0], [x, 0.066, z], 0.014);
    chair.drum('obsidian', [x, 0.039, z], 0.029, 0.032, 'z', 24);
  }
  chair.box('walnut', [0, 0.438, 0], [0.456, 0.05, 0.473], 0.024, 3);
  chair.box('wood', [-0.012, 0.478, 0], [0.433, 0.078, 0.454], 0.038, 6);
  chair.box('walnut', [0.206, 0.655, 0], [0.065, 0.47, 0.453], 0.032, 4).rotation.z = -0.136;
  chair.box('wood', [0.17, 0.698, 0], [0.076, 0.356, 0.429], 0.037, 5).rotation.z = -0.136;
  for (const side of [-1, 1]) {
    chair.rod('brass', [0.173, 0.459, 0.208 * side], [0.225, 0.801, 0.208 * side], 0.008);
    chair.box('walnut', [0, 0.622, 0.228 * side], [0.366, 0.027, 0.055], 0.013, 3);
    chair.rod('gunmetal', [-0.143, 0.449, 0.225 * side], [-0.158, 0.621, 0.225 * side], 0.01);
  }
};

const piano = (room: Parts) => {
  const instrument = room.group('Piano', 'piano');
  instrument.box('lacquer', [-1.48, 0.769, 0.58], [0.326, 0.073, 1.03], 0.016, 4);
  instrument.box('gunmetal', [-1.551, 0.816, 0.58], [0.17, 0.028, 1.025], 0.008);
  instrument.box('brass', [-1.464, 0.827, 0.58], [0.003, 0.005, 0.971]);
  instrument.box('honey', [-1.315, 0.763, 0.58], [0.002, 0.002, 0.95]);
  instrument.box('walnut', [-1.48, 0.79, 0.083], [0.325, 0.089, 0.031], 0.009, 2);
  instrument.box('walnut', [-1.48, 0.79, 1.077], [0.325, 0.089, 0.031], 0.009, 2);
  const unit = 0.951 / 36;
  let black = 0;
  for (let i = 0; i < 36; i++) {
    const z = 1.055 - (i + 0.5) * unit;
    const ivory = instrument.box(
      'porcelain',
      [-1.393, 0.808, z],
      [0.144, 0.028, unit - 0.0009],
      0.0017,
      2
    );
    ivory.name = `Keyboard white key ${String(i + 1).padStart(2, '0')}`;
    if (i === 35 || [2, 6].includes(i % 7)) continue;
    const ebony = instrument.box(
      'obsidian',
      [-1.424, 0.826, z - unit * 0.5],
      [0.087, 0.024, unit * 0.59],
      0.002,
      2
    );
    ebony.name = `Keyboard black key ${String(++black).padStart(2, '0')}`;
  }
  for (const side of [-1, 1]) {
    const x = -1.48 + 0.092 * side;
    instrument.rod('satin', [x, 0.026, 0.18], [x, 0.73, 0.986], 0.014);
    instrument.rod('satin', [x, 0.026, 0.986], [x, 0.73, 0.18], 0.014);
    instrument.drum('brass', [x, 0.38, 0.58], 0.038, 0.044, 'x');
    for (const y of [0.024, 0.72])
      instrument.rod(
        'gunmetal',
        [-1.65, y, 0.58 + side * 0.398],
        [-1.306, y, 0.58 + side * 0.398],
        0.019
      );
  }
  for (let i = 0; i < 8; i++) {
    instrument.drum('aluminium', [-1.54, 0.837, 0.981 - 0.036 * i], 0.01, 0.015, 'y', 20);
    instrument.drum(
      i ? 'ice' : 'amber',
      [-1.506, 0.831, 0.981 - 0.036 * i],
      0.0023,
      0.003,
      'y',
      12
    );
  }
};

export const workbench = (room: Parts) => {
  const desk = room.group('Desk');
  desk.box('porcelain', [-1.425, 0.702, -0.785], [0.71, 0.036, 1.53], 0.009, 3);
  desk.box('brass', [-1.425, 0.68, -0.785], [0.699, 0.01, 1.52], 0.004);
  desk.box('gunmetal', [-1.425, 0.658, -0.785], [0.65, 0.035, 1.474], 0.01);
  desk.box('honey', [-1.094, 0.653, -0.785], [0.005, 0.006, 1.4]);
  desk.box('felt', [-0.36, 0.005, -0.78], [1.48, 0.01, 1.22], 0.005);
  for (const z of [-0.165, -1.405]) {
    desk.box('gunmetal', [-1.45, 0.028, z], [0.616, 0.034, 0.078], 0.016, 2);
    desk.box('satin', [-1.45, 0.227, z], [0.128, 0.39, 0.084], 0.008);
    desk.box('aluminium', [-1.45, 0.519, z], [0.114, 0.244, 0.068], 0.006);
    desk.box('brass', [-1.45, 0.414, z], [0.133, 0.014, 0.09], 0.006);
  }
  const display = desk.group('Display', 'projects');
  display.box('obsidian', [-1.65, 0.84, -0.835], [0.22, 0.018, 1.1], 0.006, 3);
  display.box('amber', [-1.55, 0.828, -0.835], [0.006, 0.005, 1.02]);
  for (const z of [-0.305, -1.365])
    display.box('satin', [-1.65, 0.775, z], [0.219, 0.111, 0.019], 0.008);
  display.box('gunmetal', [-1.654, 0.856, -0.84], [0.168, 0.014, 0.245], 0.007);
  display.box('satin', [-1.7, 0.962, -0.84], [0.036, 0.227, 0.057], 0.006);
  display.box('gunmetal', [-1.693, 1.151, -0.84], [0.052, 0.377, 0.648], 0.012, 3);
  display.box('obsidian', [-1.666, 1.151, -0.84], [0.004, 0.37, 0.641], 0.001);
  display.box('ice', [-1.664, 0.976, -0.84], [0.002, 0.001, 0.022]);
  display.box('polar', [-1.719, 1.172, -0.84], [0.002, 0.167, 0.43]);
  display.glow('ice', [-1.772, 1.16, -0.849], [0, 1.58, 1.3], 'x');
  const notes = desk.group('Name card', 'namecard');
  const card: Point = [-1.17, 0.724, -0.234];
  notes.box('paper', card, [0.066, 0.006, 0.106], 0.001);
  notes.box('brass', [card[0] - 0.027, 0.728, card[2]], [0.005, 0.001, 0.1]);
  for (let i = 0; i < 4; i++) {
    notes.box(
      'gunmetal',
      [card[0] - 0.009 + i * 0.006, 0.7274, card[2] + 0.015],
      [0.0015, 0.001, 0.04 - i * 0.004]
    );
  }
  const ac = room.group('Air conditioner');
  ac.box('chalk', [-1.666, 2.115, -1.014], [0.218, 0.25, 0.81], 0.026, 4);
  ac.box('satin', [-1.562, 2.036, -1.014], [0.017, 0.049, 0.747], 0.004);
  ac.box('chalk', [-1.551, 2.041, -1.014], [0.03, 0.012, 0.73], 0.003).rotation.z = 0.27;
  ac.box('ice', [-1.555, 2.111, -1.325], [0.006, 0.005, 0.036]);
  seating(room);
  piano(room);
  return keyboard(desk);
};
