import type * as THREE from 'three';
import { pause, type Parts } from './parts';
import { buildCamera } from './camera';
import { library } from './library';
import { notebook } from './notebook';

const lowTable = (room: Parts) => {
  const table = room.group('Low table');
  const top = table.box('laminate', [1.985, 0.332, -0.61], [0.62, 0.056, 0.62], 0.004, 3);
  top.name = 'Low table top';
  for (const side of [-1, 1]) {
    table.box('enamel', [1.985, 0.3563, -0.61 + side * 0.31], [0.6, 0.0011, 0.0006]);
    table.box('enamel', [1.985 + side * 0.31, 0.3563, -0.61], [0.0006, 0.0011, 0.6]);
    table.box('steel', [1.985, 0.3042, -0.61 + side * 0.282], [0.508, 0.0014, 0.054]);
    table.box('steel', [1.985 + side * 0.282, 0.3042, -0.61], [0.054, 0.0014, 0.508]);
  }
  for (const x of [-1, 1]) {
    for (const z of [-1, 1])
      table.box(
        'laminate',
        [1.985 + x * 0.282, 0.152, -0.61 + z * 0.282],
        [0.055, 0.304, 0.055],
        0.003
      );
  }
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

const cameraShelf = async (room: Parts) => {
  const rack = room.group('Camera shelf', 'photos');
  for (const x of [0.212, 0.648]) {
    for (const z of [1.445, 1.815]) rack.rod('steel', [x, 0.01, z], [x, 1.0, z], 0.009, 20);
  }
  for (const y of [0.12, 0.4, 0.72, 0.98]) {
    rack.box('laminate', [0.43, y - 0.006, 1.63], [0.46, 0.014, 0.394], 0.004, 3);
    for (const z of [1.445, 1.815])
      rack.rod('steel', [0.212, y - 0.02, z], [0.648, y - 0.02, z], 0.004, 10);
  }
  await buildCamera(rack);
};

export const gallery = async (room: Parts, print: (name: string) => THREE.Texture) => {
  await library(room, print);
  await pause();
  lowTable(room);
  notebook(room);
  await pause();
  darts(room);
  await pause();
  liveWall(room);
  await pause();
  await cameraShelf(room);
};
