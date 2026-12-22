import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Parts, Point } from './parts';
import { pleats } from './sculpt';

const columns = 8;
const rows = 3;

type Row = { x: number; y: number; from: number; to: number; count: number; height: number };

const lineups: Row[] = [
  { x: 3.16, y: 1.752, from: -1.62, to: -1.12, count: 7, height: 0.2 },
  { x: 3.06, y: 1.752, from: -1.6, to: -1.14, count: 7, height: 0.165 },
  { x: 2.97, y: 1.752, from: -1.62, to: -1.12, count: 7, height: 0.13 },
  { x: 3.14, y: 1.452, from: -1.02, to: -0.6, count: 6, height: 0.19 },
  { x: 3.0, y: 1.452, from: -1.0, to: -0.6, count: 6, height: 0.15 },
  ...[0, 1].flatMap((level) =>
    [0, 1, 2].flatMap((column) => {
      const z = 0.4733 - 0.3933 * column;
      const y = 1.092 + level * 0.3;
      return [
        { x: 3.17, y, from: z - 0.15, to: z + 0.15, count: 5, height: 0.2 },
        { x: 3.05, y, from: z - 0.13, to: z + 0.13, count: 4, height: 0.155 }
      ];
    })
  ),
  { x: 3.12, y: 1.692, from: -0.45, to: 0.62, count: 9, height: 0.17 }
];

const stands = (room: Parts, map: THREE.Texture) => {
  const figures: THREE.BufferGeometry[] = [];
  const bases: THREE.BufferGeometry[] = [];
  let design = 0;
  for (const { x, y, from, to, count, height } of lineups) {
    for (let i = 0; i < count; i++) {
      const cell = (design++ * 7) % (columns * rows);
      const tall = height * (0.92 + 0.08 * Math.sin(design * 2.1));
      const width = (tall * 2) / 3;
      const figure = new THREE.PlaneGeometry(width, tall);
      const { uv } = figure.attributes;
      for (let v = 0; v < uv.count; v++)
        uv.setXY(
          v,
          ((cell % columns) + uv.getX(v)) / columns,
          (rows - 1 - Math.floor(cell / columns) + uv.getY(v)) / rows
        );
      const z = THREE.MathUtils.lerp(from, to, count > 1 ? i / (count - 1) : 0.5);
      const turn = -Math.PI / 2 + 0.16 * Math.sin(design * 1.7);
      const at = new THREE.Vector3(x + 0.008 * Math.sin(design * 3.1), y, z);
      figures.push(figure.rotateY(turn).translate(at.x, at.y + tall / 2 + 0.003, at.z));
      bases.push(
        new THREE.CylinderGeometry(width * 0.3, width * 0.3, 0.003, 20).translate(
          at.x,
          at.y + 0.0015,
          at.z
        )
      );
    }
  }
  const acrylic = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    roughness: 0.22,
    side: THREE.DoubleSide
  });
  const printed = room.mesh(mergeGeometries(figures), acrylic, [0, 0, 0]);
  printed.name = 'Acrylic stands';
  room.mesh(mergeGeometries(bases), 'glass', [0, 0, 0]);
  [...figures, ...bases].forEach((geometry) => geometry.dispose());
};

const handwriting = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#f7f6f1';
  pen.fillRect(0, 0, 768, 1024);
  pen.lineCap = 'round';
  let state = 11;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  for (let line = 0; line < 27; line++) {
    const y = 70 + line * 34;
    pen.strokeStyle = random() < 0.16 ? '#a8443c' : '#2e3340';
    pen.lineWidth = 2.6;
    let x = 60 + (line % 5 ? 26 : 0);
    const end = 260 + random() * 440;
    while (x < end) {
      const word = 22 + random() * 58;
      pen.beginPath();
      pen.moveTo(x, y);
      for (let step = 0; step < word; step += 5)
        pen.lineTo(x + step, y + Math.sin(step * 0.9 + random()) * (4 + random() * 7));
      pen.stroke();
      x += word + 12;
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

export const hangPrints = (room: Parts, print: (name: string) => THREE.Texture) => {
  const sheet = (
    owner: Parts,
    map: THREE.Texture,
    center: Point,
    size: [number, number],
    facing: number,
    roughness = 0.5
  ) => {
    const mesh = owner.mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshStandardMaterial({ map, roughness }),
      center
    );
    mesh.rotation.y = facing;
    mesh.castShadow = false;
    return mesh;
  };
  const walls = room.group('Wall prints');
  sheet(walls, print('poster-sky'), [-1.777, 1.64, -1.18], [0.45, 0.6], Math.PI / 2, 0.28);
  sheet(walls, print('poster-yellow'), [0.76, 1.55, 1.847], [0.5, 0.667], Math.PI, 0.28);
  const notes = room.group('Handwritten notes', 'notes');
  sheet(notes, handwriting(), [-1.777, 1.5, -1.585], [0.31, 0.413], Math.PI / 2, 0.85);

  const tapestry = room.group('Tapestry');
  tapestry.rod('enamel', [2.58, 2.09, -1.7], [3.2, 2.09, -1.7], 0.006);
  sheet(tapestry, print('tapestry-blue'), [2.89, 1.49, -1.698], [0.6, 1.2], 0, 0.9);

  const darts = room.group('Dart banner', 'darts');
  sheet(darts, print('banner-floral'), [0.795, 1.135, -1.758], [0.56, 0.28], 0, 0.92);

  const towels = room.group('Live towels', 'events');
  const cloth = new THREE.MeshStandardMaterial({
    map: print('towels'),
    roughness: 0.95,
    side: THREE.DoubleSide
  });
  for (let i = 0; i < 4; i++) {
    const geometry = pleats(0.19, 0.86, 3, 0.011);
    const { uv } = geometry.attributes;
    for (let v = 0; v < uv.count; v++)
      uv.setXY(v, (i + uv.getX(v) / (0.19 * 9)) / 4, uv.getY(v) / (0.86 * 4));
    const towel = towels.mesh(geometry, cloth, [3.212, 0.97 - 0.03 * (i % 2), 0.79 + i * 0.225]);
    towel.rotation.y = -Math.PI / 2;
    for (const side of [-0.06, 0.06])
      towels.box(
        'enamel',
        [3.214, 1.405 - 0.03 * (i % 2), 0.79 + i * 0.225 + side],
        [0.018, 0.034, 0.012],
        0.003
      );
  }
  stands(room.group('Acrylic line-up', 'hobbies'), print('stands'));

  return (['day', 'night'] as const).map((phase) => {
    const view = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 6.4),
      new THREE.MeshBasicMaterial({
        map: print(`backdrop-${phase}`),
        color: new THREE.Color().setScalar(phase === 'day' ? 1.7 : 1.15),
        fog: false
      })
    );
    view.position.set(0.3, 1.75, -6.6);
    view.userData.roomBackdrop = phase;
    view.raycast = () => {};
    return view;
  });
};
