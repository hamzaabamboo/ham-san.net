import * as THREE from 'three';
import type { Parts } from './parts';
import { outline, slab } from './sculpt';

const lensBarrel = (camera: Parts) => {
  const turned = (points: [number, number][], surface: 'rubber' | 'steel' | 'brass') => {
    const mesh = camera.mesh(
      new THREE.LatheGeometry(
        points.map(([r, z]) => new THREE.Vector2(r, z)),
        96
      ),
      surface,
      [0, 0, 0]
    );
    mesh.rotation.x = -Math.PI / 2;
  };
  turned(
    [
      [0.031, 0.028],
      [0.0335, 0.031],
      [0.0335, 0.044],
      [0.0355, 0.046],
      [0.0365, 0.05],
      [0.0365, 0.112],
      [0.0385, 0.115],
      [0.0385, 0.129],
      [0.0375, 0.131],
      [0.0355, 0.131],
      [0.034, 0.122],
      [0.03, 0.117]
    ],
    'steel'
  );
  turned(
    [
      [0.0372, 0.1125],
      [0.0389, 0.1132],
      [0.0389, 0.1146],
      [0.0372, 0.1153]
    ],
    'brass'
  );
  for (const [start, end, count] of [
    [0.054, 0.084, 64],
    [0.093, 0.107, 72]
  ]) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const rib = camera.box(
        'rubber',
        [Math.cos(angle) * 0.0373, Math.sin(angle) * 0.0373, -(start + end) / 2],
        [0.0028, 0.0021, end - start],
        0.0007
      );
      rib.rotation.z = angle;
    }
  }
  const front = camera.mesh(
    new THREE.SphereGeometry(0.058, 64, 24, 0, Math.PI * 2, 0, 0.545),
    'optic',
    [0, 0, -0.0705]
  );
  front.rotation.x = -Math.PI / 2;
};

export const buildCamera = (rack: Parts) => {
  const camera = rack.group('Camera', 'photos');
  camera.root.position.set(0.384, 0.785, 1.745);
  camera.root.rotation.y = 0.14;
  const face = outline(
    [
      [-0.07, -0.047],
      [0.066, -0.047],
      [0.071, -0.03],
      [0.071, 0.026],
      [0.06, 0.037],
      [0.033, 0.041],
      [0.024, 0.06],
      [-0.022, 0.06],
      [-0.032, 0.041],
      [-0.066, 0.036],
      [-0.073, 0.02]
    ],
    0.22
  );
  camera.mesh(slab(face, 0.05, 0.007, 6), 'steel', [0, 0, 0]);
  const grip = outline(
    [
      [-0.02, -0.043],
      [0.018, -0.043],
      [0.021, 0.0],
      [0.019, 0.032],
      [-0.012, 0.034],
      [-0.021, 0.0]
    ],
    0.4
  );
  camera.mesh(slab(grip, 0.05, 0.011, 7), 'rubber', [-0.053, -0.002, -0.022]);
  camera.box('rubber', [0.053, -0.006, -0.0255], [0.03, 0.068, 0.006], 0.0029, 4);
  const brow = camera.box('steel', [0.001, 0.05, -0.022], [0.043, 0.018, 0.036], 0.007, 5);
  brow.rotation.x = 0.18;
  camera.box('steel', [0.001, 0.0635, 0.004], [0.021, 0.004, 0.019], 0.001);
  for (const x of [-0.0085, 0.0105])
    camera.box('chrome', [x, 0.0655, 0.004], [0.002, 0.0024, 0.018], 0.0006);
  camera.drum('steel', [0.05, 0.043, 0.002], 0.0145, 0.012, 'y', 64);
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    camera.box(
      'rubber',
      [0.05 + Math.cos(angle) * 0.0147, 0.043, 0.002 + Math.sin(angle) * 0.0147],
      [0.0012, 0.0095, 0.0012]
    );
  }
  camera.drum('paper', [0.05, 0.0493, -0.0085], 0.0012, 0.0006, 'y', 16);
  camera.drum('steel', [-0.054, 0.0375, -0.03], 0.0095, 0.008, 'y', 48);
  camera.drum('chrome', [-0.054, 0.0425, -0.03], 0.0062, 0.004, 'y', 48);
  camera.drum('rubber', [-0.036, 0.041, -0.006], 0.004, 0.005, 'y', 32);
  camera.drum('chrome', [0, -0.002, -0.0268], 0.0345, 0.004, 'z', 96);
  camera.drum('rubber', [0.041, 0.012, -0.0275], 0.0048, 0.005, 'z', 32);
  for (const side of [-1, 1]) camera.ring('chrome', [side * 0.073, 0.028, 0], 0.005, 0.0009, 'x');
  const strap = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.074, 0.026, 0),
    new THREE.Vector3(0.098, -0.02, -0.004),
    new THREE.Vector3(0.112, -0.048, -0.05),
    new THREE.Vector3(0.066, -0.0505, -0.1),
    new THREE.Vector3(0.108, -0.0505, -0.135),
    new THREE.Vector3(0.15, -0.049, -0.08),
    new THREE.Vector3(0.14, -0.048, 0.02)
  ]);
  const ribbon = new THREE.ExtrudeGeometry(
    new THREE.Shape([
      new THREE.Vector2(-0.0008, -0.011),
      new THREE.Vector2(0.0008, -0.011),
      new THREE.Vector2(0.0008, 0.011),
      new THREE.Vector2(-0.0008, 0.011)
    ]),
    { steps: 90, extrudePath: strap, bevelEnabled: false }
  );
  ribbon.clearGroups();
  camera.mesh(ribbon, 'rubber', [0, 0, 0]);
  camera.group('Lens');
  lensBarrel(camera);
};
