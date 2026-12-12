import * as THREE from 'three';
import type { Parts } from './parts';

const northWall = (room: Parts) => {
  const frame = room.group('Window wall');
  const window = (left: number, right: number, sill: number) => {
    const center = (left + right) * 0.5;
    const y = (2.1 + sill) * 0.5;
    const h = 2.1 - sill;
    const w = right - left;
    for (const x of [left, center, right]) {
      frame.box('gunmetal', [x, y, -1.893], [0.044, h, 0.088], 0.003);
      frame.box('aluminium', [x - 0.015, y, -1.847], [0.005, h, 0.005]);
    }
    for (const x of [left + w / 4, right - w / 4]) {
      frame.box('glass', [x, y, -1.903], [w / 2 - 0.04, h - 0.04, 0.003]);
    }
    for (const top of [sill, 2.1]) {
      frame.box('gunmetal', [center, top, -1.895], [w + 0.04, 0.046, 0.124], 0.003);
      frame.box('aluminium', [center, top + 0.018, -1.828], [w + 0.036, 0.003, 0.006]);
    }
    frame.box('gunmetal', [center, 2.25, -1.85], [w + 0.12, 0.18, 0.19], 0.016);
    frame.box('ice', [center, 2.158, -1.818], [w, 0.006, 0.025]);
    frame.rod(
      'aluminium',
      [center - w / 2, 2.217, sill ? -1.805 : -1.61],
      [center + w / 2, 2.217, sill ? -1.805 : -1.61],
      0.013
    );
    frame.box('brass', [center + 0.028, y, -1.82], [0.01, 0.15, 0.049], 0.004);
  };

  frame.box('wall', [0.745, 2.23, -1.971], [5.14, 0.26, 0.15]);
  frame.box('wall', [-1.735, 1.05, -1.97], [0.112, 2.1, 0.14]);
  frame.box('wall', [0.795, 1.05, -1.968], [0.91, 2.1, 0.14]);
  frame.box('wall', [2.159, 0.45, -1.965], [1.818, 0.9, 0.13]);
  frame.box('wall', [3.17, 1.05, -1.965], [0.205, 2.1, 0.13]);
  frame.box('walnut', [2.159, 0.89, -1.87], [1.845, 0.045, 0.2], 0.008);
  frame.box('gunmetal', [0.413, 1.175, -1.755], [0.136, 2.35, 0.45], 0.016);
  frame.box('brass', [0.416, 1.175, -1.525], [0.026, 2.35, 0.008]);
  window(-1.682, 0.34, 0.016);
  window(1.25, 3.068, 0.9);
  const outside = room.group('Balcony');
  outside.box('wall', [-0.75, -0.058, -2.58], [2.56, 0.12, 1.32]);
  outside.box('satin', [-0.75, 2.635, -2.57], [2.56, 0.13, 1.34]);
  outside.box('satin', [-0.75, 0.305, -3.21], [2.56, 0.61, 0.085]);
  for (const x of [-1.998, 0.485]) outside.box('satin', [x, 1.28, -2.58], [0.1, 2.58, 1.3]);
  outside.box('aluminium', [-0.75, 1.086, -3.19], [2.56, 0.037, 0.065], 0.008);
  for (let i = 0; i < 20; i++)
    outside.drum('gunmetal', [-1.9 + i * 0.12, 0.833, -3.19], 0.009, 0.497);
};

const entrance = (room: Parts) => {
  const hall = room.group('Entry');
  hall.box('gunmetal', [-1.07, 1.033, 1.833], [1.257, 2.075, 0.08], 0.015);
  hall.box('walnut', [-1.07, 1.012, 1.79], [1.157, 2.024, 0.055], 0.01);
  hall.box('obsidian', [-0.668, 1.023, 1.755], [0.07, 0.36, 0.018], 0.008);
  hall.drum('brass', [-0.668, 1.112, 1.735], 0.023, 0.034, 'z');
  hall.rod('brass', [-0.667, 0.974, 1.695], [-0.805, 0.974, 1.695], 0.014);
  hall.rod('brass', [-0.667, 0.974, 1.755], [-0.667, 0.974, 1.695], 0.014);
  hall.drum('brass', [-1.08, 1.58, 1.756], 0.012, 0.022, 'z');
  for (let i = 0; i < 6; i++) {
    hall.box('brass', [-1.54 + i * 0.054, 1.01, 1.76], [0.005, 1.9, 0.004]);
  }
  hall.box('satin', [-1.04, 0.009, 1.535], [1.38, 0.018, 0.61], 0.009);
  hall.box('aluminium', [-1.04, 0.019, 1.225], [1.4, 0.008, 0.018], 0.003);
  const switchPlate = hall.group('Light switch', 'light');
  switchPlate.box('aluminium', [-0.257, 1.17, 1.827], [0.09, 0.14, 0.038], 0.012);
  switchPlate.box('obsidian', [-0.257, 1.17, 1.803], [0.065, 0.091, 0.028], 0.007);
  switchPlate.box('honey', [-0.257, 1.145, 1.788], [0.026, 0.004, 0.002]);

  hall.box('gunmetal', [2.31, 1.1, 1.85], [1.855, 2.22, 0.135], 0.006);
  hall.box('void', [2.31, 1.079, 1.776], [1.812, 2.158, 0.01]);
  const doors = [0, 1].map((side) => {
    const door = hall.group(`Closet door ${side + 1}`, 'closet');
    const x = side === 0 ? 1.868 : 2.748;
    const z = side === 0 ? 1.75 : 1.706;
    door.box('walnut', [x, 1.087, z], [0.905, 2.15, 0.038], 0.005);
    for (let i = 0; i < 18; i++) {
      door.box('wood', [x - 0.4 + 0.047 * i, 1.087, z - 0.022], [0.041, 2.066, 0.01], 0.004);
    }
    const latch = x + (side ? -0.351 : 0.351);
    door.box('brass', [latch, 1.06, z - 0.031], [0.034, 0.235, 0.01], 0.006);
    door.box('obsidian', [latch, 1.06, z - 0.037], [0.02, 0.216, 0.006], 0.004);
    return door.root;
  });
  hall.box('honey', [2.31, 2.19, 1.71], [1.82, 0.008, 0.013]);
  hall.glow('amber', [2.31, 2.18, 1.676], [1.875, 0.41, 0], 'z');
  return doors;
};

export const architecture = (room: Parts) => {
  const shell = room.group('Atelier');
  const floor = shell.group('Floor');
  floor.box('obsidian', [0.745, -0.034, -0.025], [5.1, 0.052, 3.8]);
  for (let i = 0; i < 25; i++) {
    const offset = ((i * 11) % 19) / 14;
    for (let j = -1; j < 4; j++) {
      const left = Math.max(-1.8, -1.8 + j * 1.52 + offset);
      const right = Math.min(3.28, -1.8 + (j + 1) * 1.52 + offset);
      if (right - left <= 0.002) continue;
      floor.box(
        'walnut',
        [(left + right) / 2, -0.0075, -1.825 + i * 0.15],
        [right - left - 0.0008, 0.015, 0.1492],
        0.0009
      );
    }
  }
  shell.box('ceiling', [0.745, 2.405, -0.025], [5.24, 0.11, 3.98]);
  shell.box('wall', [0.745, 1.175, 1.89], [5.24, 2.35, 0.08]);
  for (const x of [-1.826, 3.316]) {
    const inset = x < 0 ? 1 : -1;
    shell.box('wall', [x, 1.175, -0.025], [0.092, 2.35, 3.8]);
    shell.box('gunmetal', [x + inset * 0.058, 0.038, -0.025], [0.033, 0.076, 3.8], 0.004);
    shell.box('honey', [x + inset * 0.075, 0.055, -0.025], [0.005, 0.006, 3.79]);
    shell.box('satin', [x + inset * 0.105, 2.304, -0.025], [0.13, 0.089, 3.8], 0.009);
    shell.box('amber', [x + inset * 0.135, 2.256, -0.025], [0.022, 0.008, 3.75]);
    shell.glow('amber', [x + inset * 0.052, 2.242, -0.025], [0, 0.65, 3.74], 'x');
  }
  for (const z of [-1.815, 1.757]) {
    shell.box('satin', [0.745, 2.304, z], [5.046, 0.09, 0.18], 0.011);
    shell.box('brass', [0.745, 2.286, z + (z < 0 ? 0.091 : -0.091)], [5.046, 0.012, 0.006]);
  }

  const lights = [-0.55, 1.95].map((x, i) => {
    const fixture = shell.group(`Ceiling light ${i + 1}`, 'light');
    const z = i ? -0.1 : -0.55;
    const r = i ? 0.26 : 0.3;
    fixture.drum('satin', [x, 2.322, z], r, 0.051);
    fixture.ring('brass', [x, 2.297, z], r - 0.004, 0.006);
    fixture.drum('obsidian', [x, 2.297, z], r - 0.016, 0.028);
    const diffuser = new THREE.MeshBasicMaterial();
    fixture.ring(diffuser, [x, 2.279, z], r - 0.041, 0.012);
    fixture.ring(diffuser, [x, 2.281, z], r - 0.068, 0.003);
    return diffuser;
  });
  northWall(shell);
  const doors = entrance(shell);
  return { doors, lights };
};
