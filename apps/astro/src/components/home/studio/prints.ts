import * as THREE from 'three';
import type { Parts, Point } from './parts';
import { pleats } from './sculpt';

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
