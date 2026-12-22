import * as THREE from 'three';
import type { Parts } from './parts';

const windowWall = (room: Parts) => {
  const wall = room.group('Window wall');
  wall.box('plaster', [0.745, 2.23, -1.971], [5.14, 0.26, 0.15]);
  wall.box('plaster', [-1.735, 1.05, -1.97], [0.112, 2.1, 0.14]);
  wall.box('plaster', [0.795, 1.05, -1.968], [0.91, 2.1, 0.14]);
  wall.box('plaster', [2.159, 0.45, -1.965], [1.818, 0.9, 0.13]);
  wall.box('plaster', [3.17, 1.05, -1.965], [0.205, 2.1, 0.13]);
  wall.box('plaster', [0.413, 1.175, -1.755], [0.136, 2.35, 0.45], 0.004);
  wall.box('trim', [0.413, 0.035, -1.755], [0.15, 0.07, 0.464], 0.003);

  const leaf = (center: number, width: number, bottom: number, top: number, z: number) => {
    const height = top - bottom;
    const middle = (top + bottom) / 2;
    for (const side of [-1, 1])
      wall.box(
        'sash',
        [center + (side * (width - 0.045)) / 2, middle, z],
        [0.045, height, 0.032],
        0.004
      );
    for (const y of [bottom + 0.03, top - 0.025])
      wall.box('sash', [center, y, z], [width, 0.055, 0.03], 0.004);
    wall.box('rubber', [center + width / 2 - 0.022, middle, z + 0.02], [0.014, 0.12, 0.012], 0.004);
  };
  const casing = (left: number, right: number, sill: number) => {
    const center = (left + right) / 2;
    const width = right - left;
    for (const x of [left + 0.012, right - 0.012])
      wall.box('sash', [x, (2.1 + sill) / 2, -1.93], [0.024, 2.1 - sill, 0.12], 0.003);
    for (const y of [sill + 0.01, 2.09])
      wall.box('sash', [center, y, -1.93], [width, 0.022, 0.12], 0.003);
    wall.rod('enamel', [left - 0.07, 2.215, -1.79], [right + 0.07, 2.215, -1.79], 0.011);
  };
  casing(-1.682, 0.34, 0.016);
  leaf(-1.185, 1.02, 0.03, 1.8, -1.908);
  leaf(-0.17, 1.02, 0.03, 1.8, -1.945);
  wall.box('sash', [-0.671, 1.82, -1.925], [2.02, 0.045, 0.1], 0.004);
  wall.box('frosted', [-0.671, 1.96, -1.935], [1.98, 0.235, 0.006]);
  for (const [x, z] of [
    [-1.185, -1.908],
    [-0.17, -1.945]
  ])
    wall.box('glass', [x, 0.91, z], [0.94, 1.68, 0.004]);

  casing(1.25, 3.068, 0.9);
  leaf(1.725, 0.94, 0.92, 2.08, -1.908);
  leaf(2.6, 0.94, 0.92, 2.08, -1.945);
  for (const [x, z] of [
    [1.725, -1.908],
    [2.6, -1.945]
  ])
    wall.box('frosted', [x, 1.5, z], [0.86, 1.06, 0.005]);
  wall.box('trim', [2.159, 0.888, -1.86], [1.86, 0.026, 0.11], 0.004);

  const balcony = room.group('Balcony');
  balcony.box('concrete', [-0.75, -0.058, -2.58], [2.56, 0.12, 1.32]);
  balcony.box('concrete', [-0.75, 2.635, -2.57], [2.56, 0.13, 1.34]);
  balcony.box('concrete', [-0.75, 0.13, -3.21], [2.56, 0.3, 0.085]);
  for (const x of [-1.998, 0.485]) balcony.box('concrete', [x, 1.28, -2.58], [0.1, 2.58, 1.3]);
  for (const y of [0.36, 1.086])
    balcony.box('enamel', [-0.75, y, -3.19], [2.56, 0.04, 0.05], 0.008);
  for (let i = 0; i < 20; i++)
    balcony.box('enamel', [-1.9 + i * 0.12, 0.72, -3.19], [0.018, 0.72, 0.018]);
};

const entrance = (room: Parts) => {
  const hall = room.group('Entry');
  hall.box('trim', [-1.07, 1.05, 1.835], [1.02, 2.1, 0.05], 0.004);
  hall.box('door', [-1.07, 1.02, 1.8], [0.9, 2.02, 0.05], 0.005);
  for (const [y, h] of [
    [1.45, 0.98],
    [0.47, 0.8]
  ]) {
    hall.box('door', [-1.07, y, 1.771], [0.76, h, 0.012], 0.005);
    hall.box('door', [-1.07, y, 1.764], [0.7, h - 0.06, 0.008], 0.003);
  }
  hall.box('door', [-1.07, 0.62, 1.735], [0.24, 0.36, 0.075], 0.028, 5);
  for (let i = 0; i < 5; i++)
    hall.box('rubber', [-1.13 + i * 0.03, 0.73, 1.696], [0.016, 0.006, 0.004], 0.002);
  hall.drum('chrome', [-0.7, 1, 1.758], 0.032, 0.01, 'z');
  hall.drum('chrome', [-0.7, 1, 1.735], 0.012, 0.045, 'z');
  const knob = hall.mesh(new THREE.SphereGeometry(0.03, 32, 20), 'chrome', [-0.7, 1, 1.7]);
  knob.scale.z = 0.72;
  hall.drum('chrome', [-1.07, 1.5, 1.755], 0.009, 0.008, 'z');
  hall.box('concrete', [-1.04, 0.004, 1.535], [1.38, 0.01, 0.61]).name = 'Genkan tile floor';
  hall.box('trim', [-1.04, 0.014, 1.225], [1.4, 0.03, 0.03], 0.004);
  const plate = hall.group('Light switch', 'light');
  plate.box('cream', [-0.257, 1.17, 1.842], [0.07, 0.12, 0.01], 0.004);
  for (const y of [1.145, 1.195])
    plate.box('porcelain', [-0.257, y, 1.834], [0.024, 0.034, 0.01], 0.003);
  plate.box('standby', [-0.257, 1.14, 1.828], [0.01, 0.003, 0.002]);

  const recess = room.group('Closet recess');
  recess.box('plaster', [2.31, 1.08, 2.44], [1.9, 2.2, 0.04]);
  for (const x of [1.386, 3.234]) recess.box('plaster', [x, 1.08, 2.13], [0.04, 2.2, 0.66]);
  recess.box('ceiling', [2.31, 2.18, 2.13], [1.9, 0.04, 0.66]);
  recess.box('oak', [2.31, 0.012, 2.13], [1.84, 0.024, 0.66]);
  hall.box('trim', [2.31, 2.185, 1.755], [1.92, 0.06, 0.15], 0.004);
  hall.box('trim', [2.31, 0.012, 1.75], [1.86, 0.024, 0.14], 0.003);
  for (const x of [1.373, 3.245]) hall.box('trim', [x, 1.09, 1.76], [0.05, 2.18, 0.14], 0.004);
  return [0, 1].map((side) => {
    const door = hall.group(`Closet door ${side + 1}`, 'closet');
    const x = side === 0 ? 1.868 : 2.748;
    const z = side === 0 ? 1.76 : 1.716;
    for (const half of [-1, 1])
      door.box('veneer', [x + half * 0.2265, 1.087, z], [0.449, 2.12, 0.032], 0.004);
    door.box('rubber', [x, 1.087, z + 0.004], [0.008, 2.1, 0.026]);
    const bow = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.085, 0),
      new THREE.Vector3(0, -0.06, -0.022),
      new THREE.Vector3(0, 0, -0.032),
      new THREE.Vector3(0, 0.06, -0.022),
      new THREE.Vector3(0, 0.085, 0)
    ]);
    door.mesh(new THREE.TubeGeometry(bow, 24, 0.006, 10), 'chrome', [x + 0.05, 1.02, z - 0.016]);
    return door.root;
  });
};

const ceilingLights = (room: Parts) =>
  [
    { x: -0.55, z: -0.55, radius: 0.31, rimmed: false },
    { x: 1.95, z: -0.1, radius: 0.25, rimmed: true }
  ].map(({ x, z, radius, rimmed }, index) => {
    const fixture = room.group(`Ceiling light ${index + 1}`, 'light');
    fixture.drum(rimmed ? 'rubber' : 'enamel', [x, 2.327, z], radius * (rimmed ? 1 : 0.72), 0.05);
    if (rimmed) fixture.ring('rubber', [x, 2.302, z], radius - 0.008, 0.011);
    const diffuser = new THREE.MeshBasicMaterial();
    const inner = rimmed ? radius - 0.02 : radius;
    const bowl = fixture.mesh(
      new THREE.SphereGeometry(inner, 56, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      diffuser,
      [x, rimmed ? 2.303 : 2.325, z]
    );
    bowl.scale.y = rimmed ? 0.1 : 0.27;
    return diffuser;
  });

export const architecture = (room: Parts) => {
  const structure = room.group('Room');
  structure.box('oak', [0.745, -0.02, -0.025], [5.1, 0.04, 3.8]).name = 'Floor';
  const ceiling = structure.box('ceiling', [0.745, 2.405, -0.025], [5.24, 0.11, 3.98]);
  ceiling.name = 'Ceiling';
  structure.box('plaster', [-0.2375, 1.175, 1.89], [3.275, 2.35, 0.08]);
  structure.box('plaster', [3.2925, 1.175, 1.89], [0.145, 2.35, 0.08]);
  structure.box('plaster', [2.31, 2.255, 1.89], [1.82, 0.19, 0.08]);
  for (const x of [-1.826, 3.316]) {
    const inward = x < 0 ? 1 : -1;
    structure.box('plaster', [x, 1.175, -0.025], [0.092, 2.35, 3.8]);
    structure.box('trim', [x + inward * 0.05, 0.035, -0.025], [0.012, 0.07, 3.8], 0.002);
  }
  structure.box('trim', [0.56, 0.035, 1.846], [1.6, 0.07, 0.012], 0.002);
  structure.box('trim', [0.9, 0.035, -1.893], [0.72, 0.07, 0.012], 0.002);
  structure.box('trim', [2.2, 0.035, -1.893], [1.9, 0.07, 0.012], 0.002);
  windowWall(structure);
  return { doors: entrance(structure), lights: ceilingLights(structure), ceiling };
};
