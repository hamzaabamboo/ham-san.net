import * as THREE from 'three';
import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { slab, tile } from './sculpt';

const unit = 0.0004;
const spokes = 200;

type Section = { y: number; inset: number; outline: [number, number][] };

const ease = THREE.MathUtils.smoothstep;

const shoulder = (x: number, y: number, z: number) =>
  y - 0.45 * Math.max(0, -z - 15) * ease(x, 66, 112) * THREE.MathUtils.clamp((y - 24) / 96, 0, 1);

const ringOf = ({ y, inset, outline }: Section) => {
  const curve = new THREE.CatmullRomCurve3(
    outline.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.42
  );
  const points = curve.getSpacedPoints(spokes).slice(0, spokes);
  return points.map((point, i) => {
    const along = points[(i + 1) % spokes].clone().sub(points[(i + spokes - 1) % spokes]);
    const inward = new THREE.Vector3(-along.z, 0, along.x).normalize().multiplyScalar(inset);
    return point.clone().add(inward).setY(y);
  });
};

const loft = (sections: Section[], bend?: (x: number, y: number, z: number) => number) => {
  const rings = sections.map(ringOf);
  const first = rings[0].reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(spokes);
  const top = rings[rings.length - 1];
  const last = top.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(spokes);
  const filled = (center: THREE.Vector3, ring: THREE.Vector3[]) =>
    [0.02, 0.3, 0.6, 0.85].map((t) => ring.map((p) => center.clone().lerp(p, t)));
  const all = [...filled(first, rings[0]), ...rings, ...filled(last, top).reverse()];
  const positions = all.flat().flatMap(({ x, y, z }) => [x, bend?.(x, y, z) ?? y, z]);
  const index: number[] = [];
  for (let row = 0; row < all.length - 1; row++)
    for (let i = 0; i < spokes; i++) {
      const [a, b] = [row * spokes + i, row * spokes + ((i + 1) % spokes)];
      index.push(a, a + spokes, b, b, a + spokes, b + spokes);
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

const bodyOutline: [number, number][] = [
  [-151, 0],
  [-151, -42],
  [-140, -62],
  [-100, -66],
  [0, -66],
  [78, -66],
  [96, -70],
  [112, -86],
  [140, -95],
  [168, -91],
  [188, -72],
  [194, -36],
  [195, 30],
  [188, 56],
  [170, 65],
  [60, 66],
  [-60, 66],
  [-132, 65],
  [-148, 48]
];

const shell = () => {
  const [floor, roof, round] = [-118, 125, 15];
  const corner = Array.from({ length: 8 }, (_, i) => (i / 7) * (Math.PI / 2));
  const sections = [
    ...corner.map((a) => ({
      y: floor + round * (1 - Math.cos(a)),
      inset: round * (1 - Math.sin(a))
    })),
    ...Array.from({ length: 15 }, (_, i) => ({ y: floor + round + 13.3 * (i + 1), inset: 0 })),
    ...corner.map((a) => ({
      y: roof - round * (1 - Math.sin(a)),
      inset: round * (1 - Math.cos(a))
    }))
  ];
  return loft(
    sections.map((section) => ({ ...section, outline: bodyOutline })),
    shoulder
  );
};

const prism = () => {
  const levels: [number, number, number, number][] = [
    [96, 80, -66, 0],
    [112, 78, -76, 0],
    [122, 74, -90, 0],
    [133, 70, -99, 0],
    [146, 66, -101, 0],
    [158, 62, -96, 0],
    [170, 58, -83, 0],
    [181, 54, -62, 0],
    [189, 50, -38, 0],
    [195, 46, -18, 0],
    [198, 40, -4, 0],
    [199, 34, 6, 0]
  ];
  return loft(
    levels.map(([y, half, front, inset]) => {
      const nose = Math.min(44, half * 0.72);
      return {
        y,
        inset,
        outline: [
          [-half, 20],
          [-half * 0.94, -26],
          [-nose, front + 9],
          [-nose * 0.6, front],
          [0, front - 1],
          [nose * 0.6, front],
          [nose, front + 9],
          [half * 0.94, -26],
          [half, 20],
          [half * 0.95, 60],
          [half * 0.8, 70],
          [0, 71],
          [-half * 0.8, 70],
          [-half * 0.95, 60]
        ]
      };
    })
  );
};

const gear = (radius: number, teeth: number, relief: number, depth: number, bevel = 1.2) => {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < teeth; i++)
    for (const [at, r] of [
      [0.04, radius - relief],
      [0.14, radius],
      [0.42, radius + 0.15],
      [0.7, radius],
      [0.8, radius - relief]
    ]) {
      const angle = ((i + at) / teeth) * Math.PI * 2;
      points.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
    }
  return slab(new THREE.Shape(points), depth, bevel, 2);
};

const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(
    points.map(([r, z]) => new THREE.Vector2(r, z)),
    128
  ).rotateX(-Math.PI / 2);

const lens = (camera: Parts, black: THREE.Material, grip: THREE.Material) => {
  const at: Point = [0, 0, 0];
  camera.mesh(
    turned([
      [94, 60],
      [112, 62],
      [112, 72],
      [101, 74],
      [101, 90],
      [104, 92],
      [104, 134],
      [100, 135],
      [100, 139],
      [105, 141],
      [105, 218],
      [109, 221],
      [109, 245],
      [107, 248],
      [102, 248],
      [98, 245],
      [93, 228],
      [86, 212]
    ]),
    black,
    at
  );
  camera.mesh(gear(108, 58, 4, 38), grip, [0, 0, -113]);
  camera.mesh(gear(110.5, 58, 4.5, 74), grip, [0, 0, -180]);
  camera.mesh(
    turned([
      [108.6, 227],
      [110.6, 228],
      [110.6, 232],
      [108.6, 233]
    ]),
    matte(0xe9b41c, 0.38),
    at
  );
  for (const [radius, depth] of [
    [97, 240],
    [94, 233],
    [90, 222]
  ])
    camera.ring(matte(0x101113, 0.4), [0, 0, -depth], radius, 1.1, 'z');
  const glass = camera.mesh(
    new THREE.SphereGeometry(165, 64, 24, 0, Math.PI * 2, 0, 0.552),
    'optic',
    [0, 0, -72]
  );
  glass.rotation.x = -Math.PI / 2;
};

const redMark = () => {
  const ring = ringOf({ y: 0, inset: -0.9, outline: bodyOutline });
  const strip = ring.filter(({ x, z }) => z < -70 && x > 106 && x < 178);
  const positions: number[] = [];
  const index: number[] = [];
  strip.forEach(({ x, z }, i) => {
    const t = i / (strip.length - 1);
    const drop = 23 * (1 - Math.abs(t - 0.4) / (t < 0.4 ? 0.4 : 0.6)) ** 1.25;
    const crest = shoulder(x, 92, z);
    positions.push(x, crest, z, x, crest - drop, z);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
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

const controls = (camera: Parts, black: THREE.Material, grip: THREE.Material) => {
  const silver = matte(0xdcdddf, 0.28);
  const lie = (geometry: THREE.BufferGeometry) => geometry.rotateX(-Math.PI / 2);
  camera.mesh(lie(slab(tile(86, 52, 7), 4, 1.2)), matte(0x1a1b1d, 0.5), [110, 125.5, 17]);
  camera.mesh(lie(slab(tile(72, 38, 3), 3, 0.6)), matte(0x9aa38f, 0.3), [110, 126.8, 17]);
  for (const x of [146, 114]) {
    camera.drum(black, [x, shoulder(x, 125, -27), -27], 7.5, 8, 'y', 32).rotation.x = -0.36;
  }
  const seat = new THREE.Vector3(137, shoulder(137, 125, -56), -56);
  for (const [surface, radius, rise, tall] of [
    [black, 20, 1, 8],
    [grip, 16.5, 4, 8],
    [black, 11, 8, 7]
  ] as [THREE.Material, number, number, number][]) {
    const disc = camera.drum(
      surface,
      [seat.x, seat.y + rise * 0.91, seat.z - rise * 0.41],
      radius,
      tall,
      'y',
      48
    );
    disc.rotation.x = -0.42;
  }
  const wheel = camera.mesh(gear(24, 26, 1.8, 11), black, [140, shoulder(140, 104, -82), -75]);
  wheel.rotation.x = -Math.PI / 2 - 0.2;
  camera.mesh(redMark(), matte(0xd8232e, 0.42, true), [0, 0, 0]);
  camera.mesh(new THREE.SphereGeometry(8, 32, 20), silver, [92, 86, -67]);

  camera.mesh(lie(gear(36, 34, 2, 17)), grip, [-97, 134, 11]);
  camera.mesh(lie(gear(33.5, 34, 2, 18)), grip, [-97, 152, 11]);
  camera.drum(black, [-97, 161.5, 11], 27, 3, 'y', 64);

  camera.box(matte(0x161719, 0.5), [0, 199, 19], [50, 6, 50], 2, 3);
  for (const side of [-1, 1]) {
    camera.box(silver, [side * 22, 203, 19], [10, 5, 48], 1.6, 3);
    const [x, y, z]: Point = [side > 0 ? 200 : -157, 96, 6];
    camera.drum(silver, [x - side * 3, y + 3, z], 4.5, 12, 'x', 24);
    camera.ring(silver, [x + side * 5, y - 4, z], 9, 2.4, 'z');
  }
  camera.box(matte(0x17191b, 0.2), [-10, -12, 66], [186, 140, 4], 1.8, 3);
};

export const buildCamera = (rack: Parts) => {
  const camera = rack.group('Camera', 'photos');
  camera.root.position.set(0.384, 0.7782, 1.735);
  camera.root.rotation.y = 0.14;
  camera.root.scale.setScalar(unit);
  const black = matte(0x37383c, 0.6);
  const grip = matte(0x2b2c2f, 0.82);
  camera.mesh(shell(), black, [0, 0, 0]);
  camera.mesh(prism(), black, [0, 0, 0]);
  lens(camera, black, grip);
  controls(camera, black, grip);
};
