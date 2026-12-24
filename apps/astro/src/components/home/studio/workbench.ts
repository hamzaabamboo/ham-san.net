import * as THREE from 'three';
import { layNamecards } from './namecards';
import type { Parts } from './parts';
import { piano } from './piano';
import { outline, slab } from './sculpt';

export { keyCenter, keyPitch } from './keyboard';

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
  const [x, y, z, long] = [-1.662, 2.115, -1.014, 0.8];
  const whole: [number, number][] = [
    [-0.118, 0.14],
    [-0.03, 0.142],
    [0.05, 0.134],
    [0.094, 0.104],
    [0.114, 0.05],
    [0.119, -0.02],
    [0.112, -0.072],
    [0.085, -0.108],
    [0.03, -0.132],
    [-0.05, -0.14],
    [-0.118, -0.136]
  ];
  const cover: [number, number][] = [
    [-0.118, 0.134],
    [-0.03, 0.136],
    [0.048, 0.128],
    [0.09, 0.099],
    [0.109, 0.048],
    [0.114, -0.018],
    [0.1, -0.021],
    [0.02, -0.02],
    [-0.118, -0.02]
  ];
  const mouth: [number, number][] = [
    [-0.118, -0.015],
    [0.094, -0.015],
    [0.097, -0.05],
    [0.06, -0.07],
    [-0.118, -0.07]
  ];
  const vane: [number, number][] = [
    [0.11, -0.054],
    [0.108, -0.073],
    [0.081, -0.105],
    [0.028, -0.128],
    [-0.05, -0.135],
    [-0.118, -0.132],
    [-0.118, -0.07],
    [0.05, -0.066]
  ];
  unit.mesh(slab(outline(cover, 0.22), long, 0.002), 'enamel', [x, y, z]);
  unit.mesh(slab(outline(mouth, 0.05), long - 0.004, 0.001), 'steel', [x, y, z]);
  unit.mesh(slab(outline(vane, 0.2), long, 0.002), 'enamel', [x, y, z]);
  for (const end of [-1, 1])
    unit.mesh(slab(outline(whole, 0.24), 0.022, 0.006, 5), 'enamel', [
      x,
      y,
      z + end * (long / 2 + 0.011)
    ]);
  const slot = unit.box('rubber', [x + 0.066, y - 0.1185, z], [0.004, 0.0024, long - 0.16]);
  slot.rotation.z = -0.62;
  for (let i = 0; i < 9; i++)
    unit.box('rubber', [x + 0.062, y - 0.043, z - 0.32 + i * 0.08], [0.05, 0.05, 0.0024], 0.001);
  unit.box('rubber', [x + 0.1, y - 0.036, z + 0.2], [0.006, 0.016, 0.026], 0.002, 2);
  unit.box('standby', [x + 0.1035, y - 0.036, z + 0.17], [0.001, 0.003, 0.007]);
  unit.box('rubber', [x + 0.1135, y + 0.012, z + 0.3], [0.001, 0.0045, 0.026]);
  unit.rod('enamel', [x - 0.09, y + 0.09, z - 0.41], [x - 0.09, y + 0.09, -1.86], 0.019, 20);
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
  layNamecards(desk);
  monitor(desk);
  mats(room);
  airConditioner(room);
  piano(room);
};
