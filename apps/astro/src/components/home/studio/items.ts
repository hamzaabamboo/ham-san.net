import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { Point } from './parts';

type Placement = {
  id: string;
  at: Point;
  height: number;
  turn: number;
  tilt?: number;
  target?: string;
};

const left = -Math.PI / 2;

const placements: Placement[] = [
  { id: 'chair', at: [-0.62, 0.018, -0.78], height: 0.84, turn: left - 0.16 },
  { id: 'plush-raven', at: [0.93, 0.426, -1.62], height: 0.25, turn: -0.12, target: 'nesoberi' },
  { id: 'beanbag', at: [1.99, 0, 0.557], height: 0.6, turn: left + 0.35 },
  { id: 'plush-peach', at: [0.66, 0.766, -1.62], height: 0.3, turn: 0.15, target: 'nesoberi' }
];

export const furnish = async (room: THREE.Object3D) => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: collection } = await loader.loadAsync('/models/studio/items.glb');
  for (const { id, at, height, turn, tilt = 0, target } of placements) {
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
    });
    holder.add(item);
    holder.position.set(...at);
    holder.rotation.set(0, turn, tilt);
    holder.scale.setScalar(height);
    room.add(holder);
  }
};
