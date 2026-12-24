import * as THREE from 'three';
import type { Parts } from './parts';
import { matte } from './mattes';
import { lathe, slab } from './sculpt';
import { trinkets } from './trinkets';

const shrine = (room: Parts) => {
  const gate = room.group('Yellow torii', 'hobbies');
  gate.root.position.set(3.185, 1.805, -0.235);
  gate.root.rotation.y = -Math.PI / 2;
  const yellow = matte(0xf4d12c);
  const beam = (width: number, y: number, thick: number, lift: number) => {
    const half = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-half, y + lift);
    shape.quadraticCurveTo(0, y - lift * 0.6, half, y + lift);
    shape.lineTo(half * 1.04, y + lift + thick);
    shape.quadraticCurveTo(0, y - lift * 0.6 + thick, -half * 1.04, y + lift + thick);
    gate.mesh(slab(shape, 0.028, 0.002), yellow, [0, 0, 0]);
  };
  gate.box(yellow, [0, 0.008, 0], [0.24, 0.016, 0.07], 0.004, 3);
  for (const side of [-1, 1]) {
    gate.drum(yellow, [side * 0.066, 0.115, 0], 0.011, 0.2, 'y', 32);
    gate.drum(yellow, [side * 0.066, 0.024, 0], 0.015, 0.018, 'y', 32);
    gate.box(yellow, [side * 0.106, 0.035, 0.012], [0.012, 0.04, 0.012], 0.002);
    gate.box(yellow, [side * 0.106, 0.063, 0.012], [0.026, 0.022, 0.024], 0.003);
    const roof = gate.mesh(new THREE.ConeGeometry(0.024, 0.016, 4), yellow, [
      side * 0.106,
      0.082,
      0.012
    ]);
    roof.rotation.y = Math.PI / 4;
  }
  gate.box(yellow, [0, 0.165, 0], [0.18, 0.014, 0.018], 0.002);
  beam(0.21, 0.198, 0.014, 0.004);
  beam(0.24, 0.214, 0.017, 0.007);
  gate.box(matte(0xe2b91f), [0, 0.182, 0.013], [0.03, 0.036, 0.008], 0.002);

  const blue = room.group('Blue torii', 'hobbies');
  blue.root.position.set(3.075, 1.451, -0.672);
  blue.root.rotation.y = -Math.PI / 2;
  const sky = matte(0x8b9fd6);
  const cream = matte(0xf1dc9c);
  blue.box(sky, [0, 0.004, 0.01], [0.21, 0.008, 0.07], 0.002);
  const plate = (points: [number, number][], surface: THREE.Material, z: number, thick = 0.006) =>
    blue.mesh(
      slab(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), thick, 0.0008, 2),
      surface,
      [0, 0, z]
    );
  for (const side of [-1, 1]) {
    plate(
      [
        [side * 0.05, 0.006],
        [side * 0.066, 0.006],
        [side * 0.06, 0.19],
        [side * 0.047, 0.19]
      ],
      sky,
      0
    );
    const [near, far] = [side * 0.068, side * 0.098];
    plate(
      [
        [near, 0.006],
        [far, 0.006],
        [far, 0.082],
        [(near + far) / 2, 0.1],
        [near, 0.082]
      ],
      cream,
      0.026
    );
    plate(
      [
        [near - side * 0.004, 0.08],
        [(near + far) / 2, 0.1],
        [far + side * 0.004, 0.08],
        [far + side * 0.004, 0.088],
        [(near + far) / 2, 0.11],
        [near - side * 0.004, 0.088]
      ],
      sky,
      0.029
    );
    const lion = side * 0.034;
    blue.mesh(new THREE.SphereGeometry(0.0125, 24, 16), sky, [lion, 0.022, 0.034]);
    blue.mesh(new THREE.SphereGeometry(0.0105, 24, 16), cream, [lion, 0.041, 0.036]);
    blue.mesh(new THREE.SphereGeometry(0.0078, 20, 14), sky, [lion, 0.044, 0.041]);
  }
  plate(
    [
      [-0.092, 0.15],
      [0.092, 0.15],
      [0.092, 0.163],
      [-0.092, 0.163]
    ],
    sky,
    0
  );
  plate(
    [
      [-0.1, 0.19],
      [0.1, 0.19],
      [0.118, 0.217],
      [0, 0.206],
      [-0.118, 0.217]
    ],
    sky,
    0
  );
  plate(
    [
      [-0.017, 0.15],
      [0.017, 0.15],
      [0.017, 0.196],
      [-0.017, 0.196]
    ],
    cream,
    0.007
  );
};

const noodleCup = (room: Parts) => {
  const cup = room.group('Noodle cup', 'hobbies');
  cup.root.position.set(3.0, 0.716, 0.212);
  cup.root.scale.set(1.5, 1.15, 1.5);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = '#f8f5ee';
  ink.fillRect(0, 0, 1024, 512);
  ink.fillStyle = '#c59a4a';
  for (let x = 0; x < 1024; x += 16) {
    ink.fillRect(x, 52, 8, 46);
    ink.fillRect(x, 410, 8, 46);
  }
  ink.fillStyle = ink.strokeStyle = '#dd2a2c';
  for (const y of [36, 108, 398, 468]) ink.fillRect(0, y, 1024, 6);
  ink.lineWidth = 20;
  ink.lineCap = 'round';
  for (const start of [40, 552]) {
    for (const y of [210, 262, 314]) {
      ink.beginPath();
      ink.moveTo(start, y);
      ink.bezierCurveTo(start + 60, y - 50, start + 100, y + 50, start + 170, y - 6);
      ink.stroke();
    }
    ink.beginPath();
    ink.arc(start + 300, 180, 62, 0, Math.PI);
    ink.fill();
    ink.beginPath();
    ink.ellipse(start + 330, 320, 70, 46, -0.3, 0, Math.PI * 2);
    ink.stroke();
    for (const [x, y] of [
      [215, 160],
      [230, 350],
      [430, 230]
    ]) {
      ink.beginPath();
      ink.arc(start + x, y, 13, 0, Math.PI * 2);
      ink.fill();
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  cup.mesh(
    new THREE.CylinderGeometry(0.056, 0.042, 0.19, 64, 1, true),
    new THREE.MeshStandardMaterial({ map, roughness: 0.55 }),
    [0, 0.096, 0]
  ).rotation.y = 2.2;
  cup.mesh(
    new THREE.TorusGeometry(0.0565, 0.0026, 12, 64),
    matte(0xf8f5ee),
    [0, 0.191, 0]
  ).rotation.x = Math.PI / 2;
  cup.mesh(
    lathe([
      [0.001, 0.02],
      [0.041, 0.02],
      [0.0545, 0.19]
    ]),
    matte(0xe9e4da, 0.8, true),
    [0, 0, 0]
  );
  for (const [x, z, tall, lean, turn, tint] of [
    [0.018, -0.006, 0.2, 0.1, 0.2, 0xaadcf0],
    [0.004, 0.008, 0.185, -0.08, -0.3, 0xf4f1ea],
    [-0.008, -0.012, 0.16, 0.12, 0.3, 0xf39a3e],
    [-0.02, 0.01, 0.165, -0.1, -0.1, 0xc9b8ea]
  ]) {
    const sleeve = cup.box(
      matte(tint, 0.5),
      [x, 0.105 + tall / 2, z],
      [0.004, tall, 0.048],
      0.0015
    );
    sleeve.rotation.set(lean, turn, 0);
  }
};

const cheerFan = (room: Parts) => {
  const fan = room.group('Cheer fan', 'cheerfan');
  fan.root.position.set(3.215, 0.47, 1.08);
  fan.root.rotation.set(0.25, -Math.PI / 2, 0, 'YXZ');
  const orange = matte(0xf58a1f);
  fan.drum(matte(0x151518, 0.2), [0, 0, 0], 0.112, 0.006, 'z', 72);
  const frill = new THREE.CatmullRomCurve3(
    Array.from({ length: 180 }, (_, i) => {
      const a = (i / 180) * Math.PI * 2;
      const r = 0.121 + 0.0065 * Math.sin(a * 36);
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.004 * Math.cos(a * 36));
    }),
    true
  );
  fan.mesh(new THREE.TubeGeometry(frill, 720, 0.0075, 10, true), matte(0xe3b04a, 0.45), [0, 0, 0]);
  fan.box(orange, [0, -0.19, 0], [0.022, 0.14, 0.009], 0.004, 3);
  const bothSides = (piece: THREE.BufferGeometry, x: number, y: number) =>
    [-1, 1].forEach((side) => fan.mesh(piece.clone(), orange, [x, y, side * 0.0045]));
  const star = (x: number, y: number, r: number) => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
      const reach = i % 2 ? r * 0.46 : r;
      shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * reach, Math.sin(a) * reach);
    }
    bothSides(slab(shape, 0.003, 0.0006, 2), x, y);
  };
  const heart = (x: number, y: number, s: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -s);
    shape.bezierCurveTo(-s * 1.5, 0, -s * 0.9, s * 1.1, 0, s * 0.4);
    shape.bezierCurveTo(s * 0.9, s * 1.1, s * 1.5, 0, 0, -s);
    bothSides(slab(shape, 0.003, 0.0006, 2), x, y);
  };
  star(0, 0, 0.036);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 + (i / 8) * Math.PI * 2;
    if (i % 2) star(Math.cos(a) * 0.076, Math.sin(a) * 0.076, 0.021);
    else heart(Math.cos(a) * 0.076, Math.sin(a) * 0.076, 0.016);
  }
};

const pyramid = (room: Parts) => {
  const puzzle = room.group('Pyramid puzzle', 'hobbies');
  puzzle.root.position.set(1.745, 0.36, -0.84);
  puzzle.root.rotation.y = 0.5;
  const s = 0.058;
  const corners = [
    new THREE.Vector3(-s / 2, 0, s * 0.2887),
    new THREE.Vector3(s / 2, 0, s * 0.2887),
    new THREE.Vector3(0, 0, -s * 0.5774),
    new THREE.Vector3(0, s * 0.8165, 0)
  ];
  const middle = corners
    .reduce((sum, corner) => sum.add(corner), new THREE.Vector3())
    .multiplyScalar(0.25);
  const tile = (points: THREE.Vector3[], surface: THREE.Material, inset: number, lift: number) => {
    const center = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(1 / 3);
    const normal = points[1]
      .clone()
      .sub(points[0])
      .cross(points[2].clone().sub(points[0]))
      .normalize();
    const flat = points.map((p) => p.clone().lerp(center, inset).addScaledVector(normal, lift));
    const geometry = new THREE.BufferGeometry().setFromPoints(flat);
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2));
    geometry.computeVertexNormals();
    puzzle.mesh(geometry, surface, [0, 0, 0]);
  };
  [
    [0, 1, 3, 0xf6d32c],
    [1, 2, 3, 0x2f9e58],
    [2, 0, 3, 0x2b62c4],
    [0, 2, 1, 0xd8312f]
  ].forEach(([i, j, k, tint]) => {
    const a = corners[i];
    let [b, c] = [corners[j], corners[k]];
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    if (normal.dot(a.clone().sub(middle)) < 0) [b, c] = [c, b];
    tile([a, b, c], matte(0x17181a), 0, 0);
    const at = (u: number, v: number) =>
      a
        .clone()
        .addScaledVector(b.clone().sub(a), u / 3)
        .addScaledVector(c.clone().sub(a), v / 3);
    for (let u = 0; u < 3; u++)
      for (let v = 0; u + v < 3; v++) {
        tile([at(u, v), at(u + 1, v), at(u, v + 1)], matte(tint), 0.1, 0.0007);
        if (u + v < 2)
          tile([at(u + 1, v), at(u + 1, v + 1), at(u, v + 1)], matte(tint), 0.1, 0.0007);
      }
  });
};

export const shelfware = (room: Parts) => {
  shrine(room);
  noodleCup(room);
  cheerFan(room);
  pyramid(room);
  trinkets(room);
};
