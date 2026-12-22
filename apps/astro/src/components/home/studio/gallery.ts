import type { Parts } from './parts';
import { beanbag } from './sculpt';
import { shelveBooks } from './books';
import { buildCamera } from './camera';

const library = (room: Parts) => {
  const shelves = room.group('Library', 'hobbies');
  const bays = [
    { z: -1.37, shelves: [0.048, 0.4735, 0.899, 1.3245, 1.75], cube: false },
    { z: -0.795, shelves: [0.048, 0.3985, 0.749, 1.0995, 1.45], cube: false },
    { z: -0.22, shelves: [0.048, 0.388, 0.738, 1.08], cube: true },
    { z: 0.38, shelves: [0.048, 0.388, 0.738, 1.08], cube: true }
  ];
  bays.forEach((bay, index) => {
    const height = bay.shelves[bay.shelves.length - 1];
    const width = index === 1 ? 0.55 : 0.6;
    shelves.box(bay.cube ? 'aqua' : 'laminate', [3.25, height / 2, bay.z], [0.008, height, width]);
    shelves.box('laminate', [3.088, 0.022, bay.z], [0.318, 0.044, width - 0.03]);
    for (const side of [-1, 1])
      shelves.box(
        'laminate',
        [3.077, height / 2, bay.z + side * (width / 2 - 0.009)],
        [0.346, height, 0.018],
        0.0012
      );
    if (bay.cube)
      shelves.box('laminate', [3.077, height / 2, bay.z], [0.344, height - 0.03, 0.016], 0.0012);
    for (const y of bay.shelves) {
      shelves.box('laminate', [3.078, y - 0.009, bay.z], [0.346, 0.018, width - 0.034], 0.0012);
      if (bay.cube) shelves.box('aqua', [3.08, y + 0.0004, bay.z], [0.338, 0.001, width - 0.036]);
    }
  });
  const magazine = { height: 0.297, depth: 0.215, kind: 'magazine' } as const;
  const photobook = { height: 0.285, depth: 0.215, kind: 'photobook' } as const;
  const manga = { height: 0.176, depth: 0.113, kind: 'manga' } as const;
  const binder = { height: 0.3, depth: 0.25, kind: 'binder' } as const;
  const disc = { height: 0.142, depth: 0.126, kind: 'case' } as const;
  shelves.root.add(
    shelveBooks(2.936, [
      { y: 0.048, from: -1.645, to: -1.3, ...photobook },
      { y: 0.048, from: -1.295, to: -1.1, ...binder },
      { y: 0.4735, from: -1.645, to: -1.1, ...magazine },
      { y: 0.899, from: -1.35, to: -1.1, ...magazine },
      { y: 1.3245, from: -1.645, to: -1.14, ...photobook },
      { y: 0.048, from: -1.045, to: -0.55, ...photobook },
      { y: 0.3985, from: -1.045, to: -0.76, ...magazine },
      { y: 0.3985, from: -0.755, to: -0.55, ...binder },
      { y: 0.749, from: -1.045, to: -0.68, ...photobook },
      { y: 1.0995, from: -1.045, to: -0.82, ...magazine },
      { y: 0.048, from: -0.49, to: -0.24, ...binder },
      { y: 0.048, from: -0.2, to: 0.05, ...photobook },
      { y: 0.048, from: 0.105, to: 0.36, ...magazine },
      { y: 0.048, from: 0.4, to: 0.64, ...binder },
      { y: 0.388, from: -0.49, to: -0.24, ...manga },
      { y: 0.388, from: -0.2, to: 0.05, ...disc },
      { y: 0.388, from: 0.105, to: 0.33, ...binder },
      { y: 0.388, from: 0.4, to: 0.64, ...manga },
      { y: 0.738, from: -0.49, to: -0.26, ...photobook },
      { y: 0.738, from: -0.2, to: 0.03, ...manga },
      { y: 0.738, from: 0.105, to: 0.36, ...disc },
      { y: 0.738, from: 0.4, to: 0.64, ...binder }
    ])
  );
  const cabinet = room.group('Acrylic collection', 'hobbies');
  for (let row = 0; row < 2; row++) {
    const y = 1.235 + row * 0.3;
    for (let column = 0; column < 3; column++) {
      const z = 0.4733 - 0.3933 * column;
      cabinet.box('glass', [2.923, y, z], [0.003, 0.288, 0.384]);
      cabinet.box('glass', [3.08, y + 0.146, z], [0.316, 0.004, 0.386]);
      for (const side of [-1, 1]) {
        cabinet.box('glass', [3.08, y, z + side * 0.193], [0.316, 0.29, 0.004]);
        cabinet.box('enamel', [2.924, y, z + side * 0.194], [0.004, 0.292, 0.0028], 0.001);
      }
      for (const edge of [-1, 1])
        cabinet.box('enamel', [2.924, y + edge * 0.146, z], [0.004, 0.003, 0.386], 0.001);
    }
  }
  const table = room.group('Low table');
  const top = table.box('laminate', [1.985, 0.332, -0.61], [0.62, 0.056, 0.62], 0.004, 3);
  top.name = 'Low table top';
  for (const x of [-1, 1]) {
    for (const z of [-1, 1])
      table.box(
        'laminate',
        [1.985 + x * 0.282, 0.152, -0.61 + z * 0.282],
        [0.055, 0.304, 0.055],
        0.003
      );
  }
  room.mesh(beanbag(0.43, 0.47), 'beige', [1.99, 0.002, 0.557]);
};

const darts = (room: Parts) => {
  const rack = room.group('Darts');
  const cabinet = rack.group('Dart cabinet', 'darts');
  cabinet.box('foam', [0.795, 1.54, -1.79], [0.64, 0.66, 0.05], 0.006, 3);
  cabinet.drum('rubber', [0.795, 1.54, -1.762], 0.268, 0.02, 'z', 96);
  for (const x of [0.506, 1.084]) {
    for (const z of [-1.813, -1.49]) {
      rack.rod('steel', [x, 0.01, z], [x, z < -1.8 ? 1.937 : 1.111, z], 0.0115, 20);
      rack.drum('rubber', [x, 0.01, z], 0.016, 0.02, 'y', 20);
    }
  }
  for (const y of [0.08, 0.42, 0.76, 1.1]) {
    for (const z of [-1.813, -1.49]) {
      for (const drop of [0, 0.03])
        rack.rod('steel', [0.506, y - drop, z], [1.084, y - drop, z], 0.0034, 8);
    }
    for (const x of [0.506, 1.084]) rack.rod('steel', [x, y, -1.813], [x, y, -1.49], 0.0034, 8);
    for (let i = 0; i < 22; i++) {
      const x = 0.53 + i * 0.0252;
      rack.rod('steel', [x, y + 0.002, -1.813], [x, y + 0.002, -1.49], 0.0017, 6);
    }
  }
  const runner = rack.box('kilim', [0.795, 0.004, -0.493], [0.555, 0.008, 2.11]);
  runner.name = 'Throw mat';
};

const liveWall = (room: Parts) => {
  const display = room.group('Live wall', 'events');
  for (const z of [0.665, 1.638]) {
    display.rod('enamel', [3.247, 0.01, z], [3.247, 2.34, z], 0.0125, 24);
    display.drum('rubber', [3.247, 0.012, z], 0.024, 0.02, 'y', 24);
    display.drum('rubber', [3.247, 2.335, z], 0.024, 0.02, 'y', 24);
  }
  for (let i = 0; i <= 18; i++)
    display.rod(
      'enamel',
      [3.245, 0.34, 0.69 + i * 0.0512],
      [3.245, 2.13, 0.69 + i * 0.0512],
      0.0016,
      6
    );
  for (let i = 0; i <= 35; i++)
    display.rod(
      'enamel',
      [3.242, 0.34 + i * 0.0511, 0.67],
      [3.242, 0.34 + i * 0.0511, 1.63],
      0.0016,
      6
    );
};

const cameraShelf = (room: Parts) => {
  const rack = room.group('Camera shelf', 'photos');
  for (const x of [0.212, 0.648]) {
    for (const z of [1.445, 1.815]) rack.rod('steel', [x, 0.01, z], [x, 1.0, z], 0.009, 20);
  }
  for (const y of [0.12, 0.4, 0.72, 0.98]) {
    rack.box('laminate', [0.43, y - 0.006, 1.63], [0.46, 0.014, 0.394], 0.004, 3);
    for (const z of [1.445, 1.815])
      rack.rod('steel', [0.212, y - 0.02, z], [0.648, y - 0.02, z], 0.004, 10);
  }
  buildCamera(rack);
};

export const gallery = (room: Parts) => {
  library(room);
  darts(room);
  liveWall(room);
  cameraShelf(room);
};
