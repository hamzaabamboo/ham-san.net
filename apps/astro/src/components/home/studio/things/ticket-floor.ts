import * as THREE from 'three';
import type { RoomEvents, RoomTicket } from '~/utils/room-things';
import { pause } from '../parts';
import {
  atlas,
  blue,
  clamp,
  cream,
  dice,
  face,
  fitted,
  ink,
  plain,
  printed,
  sheet,
  smootherstep,
  toward,
  type Card,
  type Pen
} from './paper';

const colours = ['#ff8fb8', '#fff4e2', '#7fe0c8', '#c3a6ff', '#ffd84d'];
const [wide, deep] = [0.36, 0.135];
const area = { x0: -1.62, x1: 3.12, z0: -1.72, z1: 1.72 };
export const mainSign = { x: 0.42, z: 0.42, turn: -0.84 };

export type TicketWords = {
  shows: string;
  venues: string;
  next: string;
  favourite: string;
  open: string;
};

const stub = (pen: Pen, w: number, h: number, colour: string, words: string, print = ink) => {
  const u = h / 100;
  pen.fillStyle = colour;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = 'rgb(23 19 10 / .12)';
  pen.fillRect(0, 0, w, u * 1.2);
  pen.fillRect(0, h - u * 1.2, w, u * 1.2);
  pen.fillStyle = print;
  for (let y = 4; y < 100; y += 9) pen.fillRect(w - 52 * u, y * u, 1.6 * u, 5 * u);
  pen.save();
  pen.translate(w - 24 * u, h / 2);
  pen.rotate(Math.PI / 2);
  pen.textAlign = 'center';
  face(pen, 24 * u);
  pen.fillText(words, 0, 9 * u, 92 * u);
  pen.restore();
};

const ticketFace = (
  pen: Pen,
  { date, title, venue }: RoomTicket,
  order: number,
  w: number,
  h: number,
  link?: string
) => {
  const u = h / 100;
  stub(pen, w, h, colours[Number(date.slice(0, 4)) % colours.length], String(order));
  face(pen, 17 * u);
  pen.fillText(date.replaceAll('-', '.'), 9 * u, 24 * u);
  const { rows, size, step } = fitted(pen, title, {
    width: w - 72 * u,
    height: 45 * u,
    from: 19 * u,
    to: 8 * u
  });
  rows.forEach((row, k) => pen.fillText(row, 9 * u, 29 * u + size * 0.95 + k * step));
  face(pen, (link ? 9 : 12) * u, 700);
  pen.fillText(venue, 9 * u, (link ? 84 : 90) * u, w - 72 * u);
  if (!link) return;
  face(pen, 6 * u, 700);
  pen.fillText(link, 9 * u, 94 * u);
  pen.fillRect(9 * u, 95.4 * u, pen.measureText(link).width, 0.6 * u);
};

const signFace = (pen: Pen, w: number, h: number, big: string, small: string) => {
  const u = h / 100;
  stub(pen, w, h, blue, 'HAM', cream);
  const room = w - 78 * u;
  let size = 66 * u;
  do face(pen, size, 800, 0.05);
  while (pen.measureText(big).width > room && (size *= 0.94) > 12 * u);
  pen.fillText(big, 10 * u, 34 * u + size * 0.36);
  const lines = fitted(pen, small, { width: room, height: 26 * u, from: 20 * u, to: 8 * u });
  lines.rows.forEach((row, k) =>
    pen.fillText(row, 12 * u, 68 * u + lines.size * 0.9 + k * lines.step, room)
  );
};

export const ticketFloor = async (events: RoomEvents, words: TicketWords, mobile: boolean) => {
  const { tickets, upcoming, venues, favourite } = events;
  const cell = mobile ? { width: 160, height: 60 } : { width: 256, height: 96 };
  const { map, rects } = await atlas(
    tickets.map((ticket, n) => ({
      ...cell,
      draw: (pen: Pen) => ticketFace(pen, ticket, tickets.length - n, cell.width, cell.height)
    })),
    mobile ? 2048 : 4096,
    pause
  );
  const mesh = printed(map, rects, true);
  const group = new THREE.Group();
  group.name = 'Ticket floor';
  group.add(mesh);

  const signs = [
    { ...mainSign, w: 1.6, big: String(tickets.length), small: words.shows },
    { x: 0, z: 0.8, turn: -0.88, w: 0.9, big: String(venues), small: words.venues },
    favourite && {
      x: 0.52,
      z: -0.3,
      turn: -0.8,
      w: 0.82,
      big: favourite.name,
      small: words.favourite.replace('{count}', String(favourite.count))
    },
    upcoming[0] && {
      x: 1.12,
      z: 0.36,
      turn: -0.88,
      w: 0.82,
      big: upcoming[0].date.replaceAll('-', '.'),
      small: `${words.next} ${upcoming[0].title}`
    }
  ]
    .filter((sign) => !!sign)
    .map((sign, k) => {
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(sign.w, sign.w * 0.375).rotateX(-Math.PI / 2),
        plain(sheet(1280, 480, (pen) => signFace(pen, 1280, 480, sign.big, sign.small)))
      );
      board.castShadow = board.receiveShadow = true;
      group.add(board);
      return { ...sign, board, wait: 0.7 + k * 0.05 };
    });

  const spots = tickets.map((_, n) => {
    const order = tickets.length - 1 - n;
    return {
      x: area.x0 + (area.x1 - area.x0) * ((0.5 + order * 0.7548776662) % 1),
      z: area.z0 + (area.z1 - area.z0) * ((0.5 + order * 0.5698402909) % 1),
      turn: mainSign.turn + (dice(n) - 0.5) * 1.3,
      level: 0.012 + order * 0.00006,
      vx: 0,
      vz: 0,
      spin: 0
    };
  });
  const body = new THREE.Object3D();
  const local = new THREE.Vector3();
  let amount = 0;
  let drawn = -1;
  const hidden = new Set<number>();
  let sliding = false;

  const lay = () => {
    spots.forEach((spot, n) => {
      const t = clamp((amount * 1.5 - dice(n + 40) * 0.95) / 0.55, 0, 1);
      const left = 1 - t;
      const sway = Math.sin(t * 9 + n) * left;
      body.position.set(
        spot.x + sway * 0.22,
        spot.level + left ** 1.4 * 3.4,
        spot.z + Math.cos(t * 7 + n) * left * 0.16
      );
      body.rotation.set(
        Math.sin(t * 13 + n * 2) * left * 1.1,
        spot.turn + left * 5 * (dice(n + 9) - 0.5),
        Math.cos(t * 11 + n) * left * 1.1,
        'YXZ'
      );
      const size = hidden.has(n) ? 1e-5 : Math.max(1e-5, Math.min(1, t * 6));
      body.scale.set(wide * size, 1, deep * size);
      body.updateMatrix();
      mesh.setMatrixAt(n, body.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    for (const { board, x, z, turn, wait } of signs) {
      const t = clamp((amount - wait) / 0.14, 0, 1);
      board.visible = t > 0;
      board.position.set(x, 0.05 + (1 - smootherstep(t, 0, 1)) * 2.6, z);
      board.rotation.set(Math.sin(t * 8) * (1 - t) * 0.5, turn + (1 - t) * 1.4, 0, 'YXZ');
    }
    group.visible = amount > 0;
    drawn = amount;
  };
  lay();

  const push = (hand: THREE.Vector3, speed: THREE.Vector3) => {
    const force = speed.length();
    for (const spot of spots) {
      const dx = spot.x - hand.x;
      const dz = spot.z - hand.z;
      const near = 1 - Math.hypot(dx, dz) / 0.3;
      if (near <= 0) continue;
      spot.vx += near * (speed.x * 0.5 + dx * force * 1.6);
      spot.vz += near * (speed.z * 0.5 + dz * force * 1.6);
      spot.spin += (dx * speed.z - dz * speed.x) * near * 9;
      sliding = true;
    }
  };
  const slide = (delta: number) => {
    sliding = false;
    const slow = Math.exp(-5.5 * delta);
    for (const spot of spots) {
      if (Math.abs(spot.vx) + Math.abs(spot.vz) + Math.abs(spot.spin) < 0.004) continue;
      sliding = true;
      spot.x = clamp(spot.x + spot.vx * delta, area.x0, area.x1);
      spot.z = clamp(spot.z + spot.vz * delta, area.z0, area.z1);
      spot.turn += spot.spin * delta;
      spot.vx *= slow;
      spot.vz *= slow;
      spot.spin *= slow;
    }
  };

  return {
    group,
    get settled() {
      return amount > 0.98;
    },
    get landing() {
      return amount > 0.7 && amount < 1;
    },
    push,
    update(on: boolean, delta: number, reduced: boolean) {
      amount = reduced ? Number(on) : toward(amount, on, delta, 2.8);
      if (sliding) slide(delta);
      else if (amount === drawn) return false;
      lay();
      return true;
    },
    onSign: (ray: THREE.Raycaster) =>
      ray.intersectObjects(
        signs.map(({ board }) => board),
        false
      ).length > 0,
    find(point: THREE.Vector3) {
      let found = -1;
      spots.forEach((spot, n) => {
        local
          .set(point.x - spot.x, 0, point.z - spot.z)
          .applyAxisAngle(THREE.Object3D.DEFAULT_UP, -spot.turn);
        const over = Math.abs(local.x) < wide / 2 && Math.abs(local.z) < deep / 2;
        if (over && (found < 0 || spot.level > spots[found].level)) found = n;
      });
      return found;
    },
    take(n: number): Card {
      const [width, height] = [1330, 500];
      const from = new THREE.Matrix4();
      mesh.getMatrixAt(n, from);
      from.multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
      return {
        key: `ticket-${n}`,
        map: sheet(width, height, (pen) =>
          ticketFace(pen, tickets[n], tickets.length - n, width, height, words.open)
        ),
        width,
        height,
        thick: 0.003,
        from,
        href: tickets[n].url,
        away: true,
        hide(on) {
          if (on) hidden.add(n);
          else hidden.delete(n);
          lay();
        }
      };
    }
  };
};
export type TicketFloor = Awaited<ReturnType<typeof ticketFloor>>;
