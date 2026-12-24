import * as THREE from 'three';
import { roomCopy } from '../../room-copy';
import type { TargetId } from '../bindings';
import { blue, cream, face, plain, sheet } from './paper';

type Spot = {
  id?: TargetId;
  at: [number, number, number];
  turn: number;
  flat: boolean;
  size?: number;
};
const facing = -Math.PI / 3;
const top = 0.3612;
const spots: Spot[] = [
  { id: 'rubik', at: [1.957, top, -0.553], turn: facing, flat: true },
  { id: 'kendama', at: [2.245, top, -0.575], turn: facing, flat: true },
  { id: 'yoyo', at: [1.93, top, -0.312], turn: facing, flat: true },
  { id: 'penspinning', at: [2.036, top, -0.4], turn: facing, flat: true },
  { id: 'cardistry', at: [1.712, top, -0.449], turn: facing, flat: true },
  { id: 'darts', at: [0.79, 1.071, -1.478], turn: 0, flat: false, size: 2.3 },
  { id: 'juggling', at: [0.92, 0.094, -1.478], turn: 0, flat: false, size: 2.3 }
];

export const hobbyLabels = (locale: string, all: string, mobile: boolean) => {
  const names = roomCopy[locale as keyof typeof roomCopy] ?? roomCopy.en;
  const group = new THREE.Group();
  group.name = 'Hobby labels';
  const type = mobile ? 0.0175 : 0.0135;
  const fine = 9000;
  const label = (words: string, size: number, { id, at, turn, flat }: Spot) => {
    const probe = document.createElement('canvas').getContext('2d')!;
    face(probe, size * fine, 800, 0.02);
    const wide = probe.measureText(words).width / fine + size * 1.3;
    const tall = size * 1.85;
    const shape = new THREE.PlaneGeometry(wide, tall);
    if (flat) shape.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(
      shape,
      plain(
        sheet(Math.round(wide * fine), Math.round(tall * fine), (pen) => {
          pen.fillStyle = blue;
          pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
          pen.fillStyle = cream;
          face(pen, size * fine, 800, 0.02);
          pen.fillText(words, size * 0.65 * fine, size * 1.27 * fine);
        })
      )
    );
    mesh.position.set(...at);
    mesh.rotation.y = turn;
    mesh.receiveShadow = true;
    if (id) mesh.userData.roomTarget = id;
    group.add(mesh);
    return mesh;
  };
  spots.forEach((spot) =>
    label(names[spot.id as keyof typeof names] as string, type * (spot.size ?? 1), spot)
  );
  const sign = label(all, type * 1.7, {
    at: [1.6435, 0.327, -0.61],
    turn: -Math.PI / 2,
    flat: false
  });
  return {
    group,
    onSign: (ray: THREE.Raycaster) => ray.intersectObject(sign, false).length > 0
  };
};
export type HobbyLabels = ReturnType<typeof hobbyLabels>;
