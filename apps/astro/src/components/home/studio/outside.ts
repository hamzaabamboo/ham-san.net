import type * as THREE from 'three';
import { balcony } from './balcony';
import { slideDoor } from './door';
import type { Parts } from './parts';
import { createSky } from './sky';
import { createSkyline } from './skyline';

const build = (room: Parts) => {
  const shared = { time: { value: 0 }, night: { value: 0 } };
  const phone = window.matchMedia('(pointer: coarse)').matches;
  const terrace = balcony(room, phone);
  const slide = slideDoor(room.root);
  const meshes = createSkyline(shared, phone);
  return {
    objects: [createSky(shared), ...meshes] as THREE.Object3D[],
    set(night: boolean) {
      shared.night.value = Number(night);
      terrace.set(night);
    },
    tick(seconds: number) {
      shared.time.value = seconds;
      terrace.tick(seconds);
      slide(!seconds);
    }
  };
};

export const outside: (
  room: Parts,
  print: (name: string) => THREE.Texture
) => ReturnType<typeof build> = build;
