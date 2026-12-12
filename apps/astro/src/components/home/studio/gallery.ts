import type { Parts } from './parts';

const library = (room: Parts) => {
  const shelves = room.group('Library', 'hobbies');
  const bays = [
    { z: -1.37, shelves: [0.048, 0.4735, 0.899, 1.3245, 1.75], cube: false },
    { z: -0.795, shelves: [0.048, 0.3985, 0.749, 1.0995, 1.45], cube: false },
    { z: -0.22, shelves: [0.048, 0.388, 0.738, 1.08], cube: true },
    { z: 0.38, shelves: [0.048, 0.388, 0.738, 1.08], cube: true }
  ];
  bays.forEach((bay, index) => {
    const h = bay.shelves[bay.shelves.length - 1];
    const width = index === 1 ? 0.55 : 0.6;
    shelves.box('midnight', [3.249, h / 2, bay.z], [0.012, h, width]);
    shelves.box('satin', [3.088, 0.022, bay.z], [0.318, 0.044, width - 0.03], 0.004);
    for (const side of [-1, 1]) {
      const z = bay.z + side * (width / 2 - 0.009);
      shelves.box('satin', [3.077, h / 2, z], [0.346, h, 0.017], 0.004);
      shelves.box('brass', [2.902, h / 2, z], [0.005, h, 0.006]);
    }
    if (bay.cube) shelves.box('gunmetal', [3.077, h * 0.5, bay.z], [0.344, h - 0.03, 0.013], 0.003);
    for (const y of bay.shelves) {
      shelves.box('satin', [3.078, y - 0.009, bay.z], [0.348, 0.018, width - 0.028], 0.005);
      shelves.box('aluminium', [2.902, y - 0.008, bay.z], [0.004, 0.004, width - 0.036]);
      shelves.box('honey', [2.936, y - 0.019, bay.z], [0.009, 0.003, width - 0.034]);
      shelves.glow('honey', [3.234, y - 0.097, bay.z], [0, 0.42, width], 'x');
    }
  });
  const cabinet = room.group('Acrylic collection', 'hobbies');
  for (let row = 0; row < 2; row++) {
    const y = 1.235 + row * 0.3;
    for (let column = 0; column < 3; column++) {
      const z = 0.4733 - 0.3933 * column;
      cabinet.box('glass', [2.923, y, z], [0.002, 0.294, 0.386]);
      cabinet.box('gunmetal', [3.08, y - 0.15, z], [0.325, 0.006, 0.394]);
      for (const side of [-1, 1]) {
        cabinet.box('aluminium', [2.925, y, z + side * 0.194], [0.006, 0.298, 0.004], 0.001);
      }
      cabinet.box('brass', [2.923, y + 0.147, z], [0.007, 0.006, 0.392]);
      cabinet.box('midnight', [3.25, y, z], [0.01, 0.3, 0.396]);
      cabinet.box('pearl', [2.937, y + 0.144, z], [0.006, 0.004, 0.383]);
      cabinet.glow('ice', [3.24, y + 0.11, z], [0, 0.38, 0.395], 'x');
    }
  }
  cabinet.box('satin', [3.081, 1.687, 0.08], [0.321, 0.009, 1.182], 0.004);
  const table = room.group('Low table');
  table.box('walnut', [1.985, 0.324, -0.61], [0.62, 0.06, 0.62], 0.028, 4);
  table.box('brass', [1.985, 0.35, -0.61], [0.608, 0.009, 0.608], 0.004);
  table.box('satin', [1.985, 0.356, -0.61], [0.609, 0.008, 0.609], 0.004);
  for (const x of [1.749, 2.221]) {
    for (const z of [-0.849, -0.371]) {
      table.drum('walnut', [x, 0.152, z], 0.035, 0.295);
      table.drum('brass', [x, 0.036, z], 0.036, 0.049);
    }
  }
};

const games = (room: Parts) => {
  const rack = room.group('Darts');
  const board = rack.group('Dart cabinet', 'darts');
  board.box('obsidian', [0.795, 1.525, -1.811], [0.612, 0.651, 0.098], 0.04, 4);
  board.drum('satin', [0.795, 1.54, -1.764], 0.266, 0.029, 'z', 96);
  board.ring('brass', [0.795, 1.54, -1.746], 0.263, 0.006, 'z');
  board.ring('amber', [0.795, 1.54, -1.745], 0.247, 0.004, 'z');
  board.ring('gunmetal', [0.795, 1.54, -1.746], 0.236, 0.008, 'z');
  for (const x of [0.506, 1.084]) {
    for (const z of [-1.813, -1.49]) {
      rack.rod('gunmetal', [x, 0.008, z], [x, z < -1.8 ? 1.937 : 1.111, z], 0.015);
      rack.drum('brass', [x, 0.037, z], 0.018, 0.061);
    }
  }
  for (const y of [0.08, 0.42, 0.76, 1.1]) {
    rack.box('satin', [0.795, y, -1.65], [0.61, 0.012, 0.36], 0.005);
    rack.box('brass', [0.795, y, -1.469], [0.604, 0.004, 0.004]);
    rack.box('honey', [0.795, y - 0.007, -1.495], [0.575, 0.004, 0.014]);
  }
  rack.box('gunmetal', [0.795, 1.929, -1.757], [0.615, 0.022, 0.23], 0.01);
  rack.box('pearl', [0.795, 1.916, -1.664], [0.52, 0.005, 0.018]);
  rack.box('felt', [0.795, 0.004, -0.493], [0.555, 0.008, 2.11], 0.004);
  rack.box('brass', [0.795, 0.009, 0.465], [0.522, 0.001, 0.019]);
  for (const x of [0.539, 1.051]) rack.box('wood', [x, 0.009, -0.495], [0.017, 0.001, 2.092]);
};

const events = (room: Parts) => {
  const display = room.group('Live wall', 'events');
  display.box('midnight', [3.257, 0.973, 1.166], [0.018, 1.909, 0.949], 0.008);
  for (let i = 0; i < 20; i++) {
    display.box('gunmetal', [3.244, 0.987, 0.709 + 0.047 * i], [0.008, 1.84, 0.012], 0.002);
  }
  display.box('satin', [3.214, 1.918, 1.159], [0.11, 0.04, 0.973], 0.009);
  display.box('polar', [3.176, 1.896, 1.159], [0.014, 0.005, 0.953]);
  display.box('brass', [3.207, 1.462, 1.159], [0.06, 0.022, 0.954], 0.007);
  display.box('gunmetal', [3.234, 0.42, 1.159], [0.047, 0.025, 0.957], 0.004);
  display.box('amber', [3.219, 0.436, 1.159], [0.014, 0.004, 0.936]);
  display.glow('ice', [3.225, 1.78, 1.163], [0, 0.67, 0.986], 'x');
};

const camera = (room: Parts) => {
  const rack = room.group('Camera shelf', 'photos');
  for (const x of [0.212, 0.648]) {
    for (const z of [1.445, 1.815]) {
      rack.drum('gunmetal', [x, 0.499, z], 0.013, 0.986);
      rack.drum('brass', [x, 0.959, z], 0.014, 0.045);
    }
  }
  for (const y of [0.12, 0.4, 0.72, 0.98]) {
    rack.box('satin', [0.43, y - 0.006, 1.63], [0.46, 0.012, 0.394], 0.005);
    rack.box('brass', [0.43, y - 0.006, 1.431], [0.45, 0.006, 0.004]);
    rack.box('honey', [0.43, y - 0.013, 1.469], [0.42, 0.002, 0.006]);
  }
  rack.ring('brass', [0.384, 0.775, 1.625], 0.0435, 0.0014, 'z');
  rack.ring('obsidian', [0.384, 0.775, 1.623], 0.039, 0.0035, 'z');
  rack.drum('lacquer', [0.384, 0.775, 1.624], 0.036, 0.002, 'z');
  for (const r of [0.032, 0.026, 0.019])
    rack.ring('gunmetal', [0.384, 0.775, 1.622], r, 0.0006, 'z');
  const lens = rack.drum('glass', [0.384, 0.775, 1.621], 0.036, 0.001, 'z');
  lens.renderOrder = 1;
};

export const gallery = (room: Parts) => {
  library(room);
  games(room);
  events(room);
  camera(room);
};
