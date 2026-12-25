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
  stands?: boolean;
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

const beside: Record<string, [number, number]> = {
  rubik: [2.022, -0.505],
  kendama: [2.11, -0.312],
  yoyo: [1.79, -0.3],
  penspinning: [1.93, -0.36],
  cardistry: [1.722, -0.488]
};
const upright = { size: 0.0078, turn: -0.98, lean: -0.38 };
const extra = {
  en: ['Jump rope', 'Balisong comb'],
  ja: ['縄跳び', 'バリソンコーム'],
  th: ['กระโดดเชือก', 'หวีบาลิซอง']
};
const standing = (): Spot[] =>
  spots.map((spot) => {
    const at = spot.flat && beside[spot.id ?? ''];
    return at ? { ...spot, at: [at[0], top, at[1]], stands: true } : spot;
  });

export const hobbyLabels = (locale: string, all: string, mobile: boolean, stands = false) => {
  const names = roomCopy[locale as keyof typeof roomCopy] ?? roomCopy.en;
  const group = new THREE.Group();
  group.name = 'Hobby labels';
  const type = mobile ? 0.0175 : 0.0135;
  const fine = 9000;
  const label = (words: string, size: number, { id, at, turn, flat, stands }: Spot) => {
    const probe = document.createElement('canvas').getContext('2d')!;
    face(probe, size * fine, 800, 0.02);
    const wide = probe.measureText(words).width / fine + size * 1.3;
    const tall = size * 1.85;
    const shape = new THREE.PlaneGeometry(wide, tall);
    if (stands) shape.rotateX(upright.lean).translate(0, (tall / 2) * Math.cos(upright.lean), 0);
    else if (flat) shape.rotateX(-Math.PI / 2);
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
    mesh.rotation.y = stands ? upright.turn : turn;
    mesh.receiveShadow = true;
    if (id) mesh.userData.roomTarget = id;
    group.add(mesh);
    return mesh;
  };
  (stands ? standing() : spots).forEach((spot) =>
    label(
      names[spot.id as keyof typeof names] as string,
      spot.stands ? upright.size : type * (spot.size ?? 1),
      spot
    )
  );
  if (stands) {
    const [rope, comb] = extra[locale as keyof typeof extra] ?? extra.en;
    const place = { turn: 0, flat: false, stands: true };
    label(rope, 0.021, { ...place, at: [1.36, 0.002, -1.02] });
    label(comb, upright.size, { ...place, at: [2.29, top, -0.52] });
  }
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
