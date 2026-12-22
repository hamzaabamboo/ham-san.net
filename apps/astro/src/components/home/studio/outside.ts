import * as THREE from 'three';
import type { Parts } from './parts';

const balcony = (room: Parts) => {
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

export const outside = (room: Parts, print: (name: string) => THREE.Texture) => {
  balcony(room);
  const views = (['day', 'night'] as const).map((phase) => {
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
  return {
    objects: views as THREE.Object3D[],
    set(night: boolean) {
      for (const view of views) view.visible = (view.userData.roomBackdrop === 'night') === night;
    },
    tick(seconds: number) {
      void seconds;
    }
  };
};
