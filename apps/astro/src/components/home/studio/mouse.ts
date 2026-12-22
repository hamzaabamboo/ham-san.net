import * as THREE from 'three';
import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { outline, slab } from './sculpt';

const footprint: [number, number][] = [
  [-0.061, 0.012],
  [-0.063, -0.008],
  [-0.05, -0.029],
  [-0.018, -0.04],
  [0.02, -0.04],
  [0.05, -0.026],
  [0.062, 0],
  [0.052, 0.028],
  [0.024, 0.044],
  [0.004, 0.041],
  [-0.016, 0.027],
  [-0.044, 0.028]
];

const crown = (x: number, z: number, edge: number) => {
  const along = 1 - ((x - 0.012) / 0.092) ** 2;
  const across = 1 - 0.16 * ((z + 0.006) / 0.04) ** 2;
  return 0.006 + 0.043 * along * across * (1 - edge ** 3.4) ** 0.55;
};

const shell = () => {
  const [rings, spokes] = [28, 120];
  const curve = new THREE.CatmullRomCurve3(
    footprint.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.5
  );
  const rim = curve.getSpacedPoints(spokes);
  const positions: number[] = [];
  const index: number[] = [];
  for (let ring = 0; ring <= rings; ring++) {
    const edge = Math.sin((ring / rings) * (Math.PI / 2));
    rim.forEach(({ x, z }, spoke) => {
      positions.push(x * edge, crown(x * edge, z * edge, edge), z * edge);
      if (ring === rings || spoke === spokes) return;
      const a = ring * (spokes + 1) + spoke;
      const b = a + spokes + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2)
  );
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

const seam = (points: [number, number][]) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(
      points.map(([x, z]) => new THREE.Vector3(x, crown(x, z, Math.hypot(x / 0.062, z / 0.042)), z))
    ),
    48,
    0.00045,
    6
  );

export const mouse = (room: Parts, at: Point, turn: number) => {
  const item = room.group('Mouse');
  item.root.position.set(...at);
  item.root.rotation.y = turn;
  const body = matte(0x3b3c40, 0.7, true);
  const dark = matte(0x1a1b1d, 0.6);
  const silver = matte(0xd3d5d8, 0.3);
  item.mesh(shell(), body, [0, 0.0015, 0]);
  const base = slab(outline(footprint), 0.0055, 0.001).rotateX(Math.PI / 2);
  item.mesh(base.scale(1.012, 1, 1.012), silver, [0, 0.0042, 0]);
  item.drum(silver, [-0.034, 0.0335, -0.006], 0.0105, 0.0065, 'z', 40);
  item.box(dark, [-0.034, 0.0315, -0.006], [0.027, 0.012, 0.0095], 0.003, 3);
  item.mesh(
    seam([
      [-0.05, -0.021],
      [-0.03, -0.024],
      [-0.012, -0.02],
      [-0.008, -0.006],
      [-0.012, 0.01],
      [-0.03, 0.014],
      [-0.048, 0.012]
    ]),
    dark,
    [0, 0.0017, 0]
  );
};
