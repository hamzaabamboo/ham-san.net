import * as THREE from 'three';
import { roomFile } from '../files';
import { steady } from './paper';

export const windowView = (night: () => boolean, changed: () => void) => {
  const map = new THREE.Texture();
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.MirroredRepeatWrapping;
  map.repeat.x = 2;
  map.offset.x = -0.5;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 5.38), steady(map));
  mesh.material.side = THREE.FrontSide;
  mesh.name = 'Window view';
  mesh.position.set(1.2, 1.62, -3.5);
  mesh.raycast = () => {};
  mesh.visible = false;
  let shown = '';
  const load = async (time: string) => {
    shown = time;
    const image = new Image();
    image.src = roomFile(`street-${time}.avif`);
    await image.decode();
    if (shown !== time) return;
    map.image = image;
    map.needsUpdate = true;
    changed();
  };
  return {
    mesh,
    show(on: boolean) {
      mesh.visible = on && Boolean(map.image);
      const time = night() ? 'night' : 'day';
      if (on && shown !== time) void load(time).catch(() => (shown = ''));
    }
  };
};
