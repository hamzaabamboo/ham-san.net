import * as THREE from 'three';
import type { RoomEvents } from '~/utils/room-things';
import { bladeLevels } from '../blades';
import { face, sheet, steady } from './paper';

const [across, down, dot] = [160, 18, 8];
const pitch = 0.005;
const [wallX, middleY, middleZ] = [3.204, 1.525, 1.085];
const story = 5.5;
const lit = '#ffa047';

export const showLights = ({ tickets }: RoomEvents) => {
  const years = new Map<number, number[]>();
  for (const { date } of tickets) {
    const [year, month] = date.split('-').map(Number);
    const months = years.get(year) ?? Array<number>(12).fill(0);
    months[month - 1] += 1;
    years.set(year, months);
  }
  const order = [...years.keys()].sort((a, b) => a - b);
  const busiest = Math.max(1, ...[...years.values()].flat());
  const total = (year: number) => years.get(year)!.reduce((sum, value) => sum + value, 0);

  const small = document.createElement('canvas');
  small.width = across;
  small.height = down;
  const draft = small.getContext('2d', { willReadFrequently: true })!;
  const map = sheet(across * dot, down * dot, () => {});
  const pen = (map.image as HTMLCanvasElement).getContext('2d')!;
  let said = '';
  const say = (left: string, right: string) => {
    const words = `${left} ${right}`;
    if (words === said) return;
    said = words;
    draft.fillStyle = '#000';
    draft.fillRect(0, 0, across, down);
    draft.fillStyle = '#fff';
    face(draft, 17, 800);
    draft.textBaseline = 'middle';
    draft.fillText(left, 3, down / 2 + 1);
    draft.textAlign = 'right';
    draft.fillText(right, across - 3, down / 2 + 1);
    draft.textAlign = 'left';
    const { data } = draft.getImageData(0, 0, across, down);
    pen.fillStyle = '#15110b';
    pen.fillRect(0, 0, across * dot, down * dot);
    for (const [on, colour] of [
      [false, '#2c241a'],
      [true, lit]
    ] as const) {
      pen.fillStyle = colour;
      pen.beginPath();
      for (let y = 0; y < down; y++)
        for (let x = 0; x < across; x++) {
          if (data[(y * across + x) * 4] > 110 !== on) continue;
          const [cx, cy] = [(x + 0.5) * dot, (y + 0.5) * dot];
          pen.moveTo(cx + 3, cy);
          pen.arc(cx, cy, 3, 0, Math.PI * 2);
        }
      pen.fill();
    }
    map.needsUpdate = true;
  };

  const group = new THREE.Group();
  group.name = 'Show board';
  const [wide, tall] = [across * pitch, down * pitch];
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), steady(map));
  screen.position.x = -0.0125;
  screen.rotation.y = -Math.PI / 2;
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, tall + 0.014, wide + 0.014),
    new THREE.MeshStandardMaterial({ color: 0x1b1712, roughness: 0.6 })
  );
  back.castShadow = true;
  group.add(back, screen);
  group.position.set(wallX, middleY, middleZ);

  let passed = 0;
  let on = false;
  let year = order.at(-1)!;
  say(String(year), String(total(year)));
  const spots = Array.from(
    { length: 12 },
    (_, i) => new THREE.Vector3(3.215, 1.72, 0.73 + i * 0.0645)
  );
  const near = new THREE.Vector3();
  return {
    group,
    get year() {
      return year;
    },
    under(ray: THREE.Raycaster) {
      let best = -1;
      let least = 0.035;
      spots.forEach((spot, i) => {
        ray.ray.closestPointToPoint(spot, near);
        near.sub(spot).setY(Math.max(0, Math.abs(near.y) - 0.09));
        const apart = near.length();
        if (apart < least) [least, best] = [apart, i];
      });
      return best;
    },
    update(active: boolean, month: number, delta: number, reduced: boolean, share?: number) {
      if (active && !on) passed = 0;
      on = active;
      if (reduced) passed = story;
      else passed = share === undefined ? Math.min(story, passed + delta) : share * story;
      const step = Math.floor((passed / story) * order.length);
      year = order[Math.min(order.length - 1, active ? step : order.length - 1)];
      const months = years.get(year)!;
      if (month >= 0 && active)
        say(`${year}.${String(month + 1).padStart(2, '0')}`, String(months[month]));
      else say(String(year), String(total(year)));
      let moving = active && share === undefined && passed < story;
      const ease = 1 - Math.exp(-(reduced ? 60 : 9) * delta);
      for (let i = 0; i < 12; i++) {
        const share = Math.sqrt(months[i] / busiest);
        const goal = active ? (months[i] ? 0.22 + share * 1.35 : 0.015) : 1;
        const lift = active && i === month ? goal * 1.5 + 0.3 : goal;
        const gap = lift - bladeLevels[i];
        if (Math.abs(gap) < 0.004) continue;
        bladeLevels[i] += gap * ease;
        moving = true;
      }
      return moving;
    }
  };
};
export type ShowLights = ReturnType<typeof showLights>;
