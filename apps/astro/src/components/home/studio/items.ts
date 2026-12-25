import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { cloth } from './cloth';
import { roomBlob } from './files';
import type { Point } from './parts';

type Placement = {
  id: string;
  at: Point;
  height: number;
  turn: number;
  spin?: Point;
  target?: string;
};

const left = -Math.PI / 2;
const plush = (id: string, at: Point, height: number, turn = 0): Placement => ({
  id: `plush-${id}`,
  at,
  height,
  turn,
  target: 'nesoberi'
});

export const furniture: Placement[] = [
  { id: 'chair', at: [-0.62, 0.018, -0.78], height: 0.84, turn: left - 0.16, target: 'chair' },
  { id: 'beanbag', at: [1.99, 0, 0.557], height: 0.6, turn: left + 0.35 }
];

export const softThings: Placement[] = [
  plush('peach', [0.64, 0.766, -1.6], 0.25, 0.12),
  plush('purple-suit', [0.82, 0.766, -1.58], 0.19, -0.05),
  plush('pink-bear', [0.955, 0.766, -1.56], 0.2, -0.12),
  plush('blonde', [0.31, 0.402, 1.6], 0.21, Math.PI - 0.1),
  plush('tealeye', [0.985, 0.766, -1.71], 0.25, -0.15),
  plush('ginger', [0.605, 0.426, -1.62], 0.145, 0.1),
  plush('sleepy', [0.81, 0.426, -1.63], 0.19, -0.04),
  plush('raven', [1.0, 0.426, -1.6], 0.22, -0.16),
  {
    ...plush('white-round', [2.42, 0.125, -1.62], 0.25),
    spin: [-0.3, -0.12, 0]
  },
  { ...plush('striped-dog', [2.27, 0.114, -1.46], 0.24, 0.2), target: 'dog' },
  plush('chick', [2.57, 0.114, -1.45], 0.21, -0.25),
  plush('cat', [0.4, 0.122, 1.59], 0.2, Math.PI + 0.15),
  plush('twintail', [3.09, 1.748, 0.49], 0.125, left - 0.12),
  plush('twintail', [3.08, 1.748, 0.6], 0.15, left + 0.18),
  plush('twintail', [3.19, 1.806, 0.52], 0.16, left - 0.05),
  plush('twintail', [3.2, 1.806, 0.625], 0.15, left + 0.25),
  plush('twintail', [3.08, 1.748, -0.345], 0.15, left - 0.2),
  { id: 'lucky-cat', at: [2.95, 1.451, -0.645], height: 0.062, turn: left + 0.2 },
  {
    id: 'cap',
    at: [3.222, 1.985, 1.38],
    height: 0.15,
    turn: 0,
    spin: [Math.PI / 2 - 0.4, 0, Math.PI / 2],
    target: 'events'
  }
];

export const furnish = async (room: THREE.Object3D, file: string, placements: Placement[]) => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const data = await (await roomBlob(`${file}.bin`)).arrayBuffer();
  const { scene: collection } = await loader.parseAsync(data, '');
  const pictures = new Set<HTMLImageElement>();
  collection.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const image = object.material.map?.image;
    if (image instanceof HTMLImageElement) pictures.add(image);
  });
  await Promise.all([...pictures].map((image) => image.decode().catch(() => undefined)));
  for (const { id, at, height, turn, spin, target } of placements) {
    const source = collection.getObjectByName(id);
    if (!source) throw new Error(`Room item is missing: ${id}`);
    const holder = new THREE.Group();
    const item = source.clone(true);
    holder.name = `Item ${id}`;
    if (target) holder.userData.roomTarget = target;
    item.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = object.receiveShadow = true;
      const { material } = object;
      if (!(material instanceof THREE.MeshStandardMaterial)) return;
      if (material.map) material.map.anisotropy = 4;
      if (id === 'chair') material.color.set(0xf2dbca);
    });
    holder.add(item);
    holder.position.set(...at);
    holder.rotation.set(...(spin ?? ([0, turn, 0] as Point)));
    holder.scale.setScalar(height);
    holder.updateMatrix();
    holder.userData.home = holder.matrix.clone();
    room.add(holder);
    if (id === 'beanbag')
      item.traverse((object) => {
        if (object instanceof THREE.Mesh) cloth(object);
      });
  }
};
