import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Parts, Point } from './parts';
import { pleats } from './sculpt';

const columns = 12;
const rows = 9;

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
  { x: 3.12, y: 1.692, from: -0.62, to: -0.08, count: 7, height: 0.17 }
];

const stands = (room: Parts, map: THREE.Texture) => {
  const figures: THREE.BufferGeometry[] = [];
  const bases: THREE.BufferGeometry[] = [];
  let design = 0;
  for (const { x, y, from, to, count, height } of lineups) {
    for (let i = 0; i < count; i++) {
      const cell = (design++ * 41) % (columns * rows);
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
  const left = Math.PI / 2;
  sheet(walls, print('poster-group'), [-1.777, 1.64, -1.18], [0.45, 0.6], left, 0.28);
  sheet(walls, print('poster-yellow'), [0.76, 1.87, 1.847], [0.6, 0.6], Math.PI, 0.28);
  sheet(walls, print('print-portrait'), [0.8, 1.3, 1.847], [0.39, 0.52], Math.PI, 0.28);
  const notes = room.group('Handwritten notes', 'notes');
  sheet(notes, print('poster-notes'), [-1.777, 1.55, -1.585], [0.31, 0.55], left, 0.85);

  const tapestry = room.group('Tapestry');
  tapestry.rod('enamel', [2.66, 2.12, -1.7], [3.12, 2.12, -1.7], 0.006);
  sheet(tapestry, print('tapestry-blue-dress'), [2.89, 1.47, -1.698], [0.43, 1.29], 0, 0.9);

  const darts = room.group('Dart banner', 'darts');
  sheet(darts, print('dart-banner'), [0.795, 1.155, -1.758], [0.56, 0.224], 0, 0.92);

  const frames = room.group('Framed pictures', 'hobbies');
  for (const [index, name] of ['frame-1', 'frame-2', 'tapestry-portrait-dark'].entries()) {
    const z = 0.52 - index * 0.21;
    frames.box('veneer', [3.232, 1.8, z], [0.012, 0.21, 0.162], 0.002);
    sheet(frames, print(name), [3.2255, 1.8, z], [0.142, 0.19], -left, 0.3);
  }

  const towels = room.group('Live towels', 'events');
  const cloth = new THREE.MeshStandardMaterial({
    map: print('towels'),
    roughness: 0.95,
    side: THREE.DoubleSide
  });
  const width = 0.142;
  const height = 0.78;
  for (let i = 0; i < 6; i++) {
    const geometry = pleats(width, height, 2, 0.008);
    const { uv } = geometry.attributes;
    for (let v = 0; v < uv.count; v++)
      uv.setXY(v, (i + uv.getX(v) / (width * 9)) / 6, uv.getY(v) / (height * 4));
    const drop = 0.03 * (i % 2);
    const z = 0.75 + i * 0.156;
    const towel = towels.mesh(geometry, cloth, [3.212, 1.0 - drop, z]);
    towel.rotation.y = -Math.PI / 2;
    for (const side of [-0.045, 0.045])
      towels.box('enamel', [3.214, 1.395 - drop, z + side], [0.018, 0.034, 0.012], 0.003);
  }
  stands(room.group('Acrylic line-up', 'hobbies'), print('stands'));

  return (['day', 'night'] as const).map((phase) => {
    const view = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 5),
      new THREE.MeshBasicMaterial({
        map: print(`backdrop-${phase}`),
        color: new THREE.Color().setScalar(phase === 'day' ? 1.45 : 1.1),
        fog: false
      })
    );
    view.position.set(0.3, 1.75, -6.6);
    view.userData.roomBackdrop = phase;
    view.raycast = () => {};
    return view;
  });
};
