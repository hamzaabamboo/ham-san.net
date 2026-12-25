import * as THREE from 'three';
import { balconyDoor } from './door';
import type { Finishes } from './surfaces';
import { pleats } from './sculpt';

const gathered = 0.405;
const panels = [
  {
    cloth: 'olive',
    open: -1.515,
    closed: -1.209,
    width: 0.46,
    top: 2.205,
    bottom: 0.03,
    z: -1.735
  },
  { cloth: 'olive', open: 0.05, closed: -0.11, width: 0.46, top: 2.205, bottom: 0.03, z: -1.735 },
  { cloth: 'powder', open: 1.36, closed: 1.665, width: 0.42, top: 2.205, bottom: 0.32, z: -1.752 },
  { cloth: 'powder', open: 2.94, closed: 2.64, width: 0.42, top: 2.205, bottom: 0.32, z: -1.752 }
] as const;

export const hangCurtains = (side: THREE.Object3D, palette: Finishes, room: THREE.Object3D) => {
  const time = { value: 0 };
  const sway = (material: THREE.Material, breeze: number) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.sway = time;
      shader.uniforms.breeze = { value: breeze };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float sway, breeze;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float hangs = max(0., .5 - position.y);
          float gust = pow(.5 + .5 * sin(sway * .62 + position.x * .4), 3.);
          transformed.z += .011 * sin(position.x * 9. + sway * 1.3) * hangs;
          transformed.z += breeze * gust * pow(hangs, 1.6) *
            (.72 + .28 * sin(position.x * 7. - sway * 2.6));`
        );
    };
  };
  sway(palette.olive, 0.06);
  sway(palette.powder, 0.06);
  sway(palette.sheer, 0.04);
  const hang = (
    material: THREE.Material,
    x: number,
    z: number,
    width: number,
    top: number,
    bottom: number,
    folds: number,
    depth: number
  ) => {
    const panel = new THREE.Mesh(pleats(width, top - bottom, folds, depth), material);
    panel.position.set(x, (top + bottom) / 2, z);
    panel.receiveShadow = true;
    side.add(panel);
    return panel;
  };
  const veil = hang(palette.sheer, -0.2, -1.83, 0.3, 2.19, 0.03, 9, 0.014);
  hang(palette.sheer, -1.42, -1.83, 0.3, 2.19, 0.03, 9, 0.014);
  const drapes = panels.map(({ cloth, open, closed, width, top, bottom, z }) => ({
    mesh: hang(palette[cloth], open, z, width, top, bottom, 8, 0.034),
    open,
    closed
  }));
  for (const { mesh } of drapes.slice(0, 2)) mesh.userData.roomTarget = 'balcony';
  const doorside = drapes[1].mesh;
  const door = balconyDoor(room);
  return {
    time,
    draw(amount: number) {
      for (const { mesh, open, closed } of drapes) {
        mesh.position.x = THREE.MathUtils.lerp(open, closed, amount);
        mesh.scale.x = THREE.MathUtils.lerp(1, 1 / gathered, amount);
      }
      doorside.position.x = THREE.MathUtils.lerp(doorside.position.x, 0.175, door.amount);
      doorside.scale.x = THREE.MathUtils.lerp(doorside.scale.x, 0.66, door.amount);
      veil.position.x = THREE.MathUtils.lerp(-0.2, 0.09, door.amount);
      veil.scale.x = THREE.MathUtils.lerp(1, 0.5, door.amount);
    }
  };
};
