import * as THREE from 'three';
import type { RoomEvents, RoomTicket } from '~/utils/room-things';
import { Parts, pause } from '../parts';
import type { Finishes } from '../surfaces';
import { unify } from '../unify';
import {
  atlas,
  clamp,
  degToRad,
  dice,
  lerp,
  plain,
  printed,
  sheet,
  smootherstep,
  type Card,
  type Pen
} from './paper';
import {
  paintBlank,
  paintSign,
  paintTab,
  paintTicket,
  paintYear,
  stubs,
  type Year
} from './ticket-face';

const ticket = { wide: 0.25, tall: 0.0938 };
const board = 0.011;
const inner = { wide: 0.262, front: 0.09, back: 0.075 };
const rise = { front: 0.088, side: 0.066, back: 0.09 };
const tab = { wide: 0.05, tall: 0.0215 };
const swing = 5;
const facesOver = 60;
const ahead = new THREE.Matrix4().makeTranslation(0, 0, 0.0004);
const stubOf = (date: string) => Number(date.slice(0, 4)) % stubs.length;
export const boxAt = { x: 2.33, z: 1.29, turn: -Math.PI / 2 + 0.05 };

export type TicketWords = {
  shows: string;
  venues: string;
  next: string;
  favourite: string;
  open: string;
};
type Entry = { ticket?: RoomTicket; order: number; year?: Year };

const filed = (tickets: RoomTicket[]) => {
  const oldest = [...tickets].reverse();
  const entries: Entry[] = [];
  oldest.forEach((one, i) => {
    const year = one.date.slice(0, 4);
    if (year !== oldest[i - 1]?.date.slice(0, 4)) {
      const count = oldest.filter(({ date }) => date.startsWith(year)).length;
      entries.push({ order: i, year: { year, count } });
    }
    entries.push({ ticket: one, order: i + 1 });
  });
  return entries;
};

export const ticketBox = async (
  events: RoomEvents,
  words: TicketWords,
  palette: Finishes,
  mobile: boolean
) => {
  const { tickets, upcoming, venues, favourite } = events;
  const entries = filed(tickets);
  const years = entries.flatMap((entry, at) => (entry.year ? [{ ...entry.year, at }] : []));
  const step = Math.min(0.0009, 0.5 / entries.length);
  const run = entries.length * step;
  const deep = board * 2 + inner.front + run + inner.back;
  const wide = inner.wide + board * 2;

  const parts = new Parts(palette, 'Ticket box', 'events');
  const group = parts.root;
  group.position.set(boxAt.x, 0, boxAt.z);
  group.rotation.y = boxAt.turn;
  const wood = 'laminate';
  parts.box(wood, [0, rise.front / 2 + 0.002, -board / 2], [wide, rise.front, board], 0.0025, 3);
  parts.box(
    wood,
    [0, rise.back / 2 + 0.002, board / 2 - deep],
    [wide, rise.back, board],
    0.0025,
    3
  );
  for (const side of [-1, 1])
    parts.box(
      wood,
      [(side * (wide - board)) / 2, rise.side / 2 + 0.002, -deep / 2],
      [board, rise.side, deep - board * 1.9],
      0.0025,
      3
    );
  parts.box(wood, [0, 0.007, -deep / 2], [wide - board, 0.008, deep - board]);
  for (const x of [-1, 1])
    for (const z of [-0.035, 0.035 - deep])
      parts.drum('rubber', [x * (wide / 2 - 0.03), 0.0015, z], 0.009, 0.003, 'y', 20);

  const cell = { width: 256, height: 96 };
  const papers = await atlas(
    [
      ...stubs.map((colour) => ({
        ...cell,
        draw: (pen: Pen) => paintBlank(pen, colour, cell.width, cell.height)
      })),
      ...years.map((year) => ({
        ...cell,
        draw: (pen: Pen) => paintYear(pen, year, cell.width, cell.height)
      }))
    ],
    1024,
    pause
  );
  let past = 0;
  const pack = printed(
    papers.map,
    entries.map(({ ticket: one }) =>
      one ? papers.rects[stubOf(one.date)] : papers.rects[stubs.length + past++]
    )
  );
  pack.castShadow = true;
  pack.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -deep / 2), deep);
  group.add(pack);
  const tabCell = { width: 128, height: 55 };
  const tabs = await atlas(
    years.map((year) => ({
      ...tabCell,
      draw: (pen: Pen) => paintTab(pen, year, tabCell.width, tabCell.height)
    })),
    1024
  );
  const flags = printed(tabs.map, tabs.rects);
  group.add(flags);

  const plate = { wide: wide - 0.03, tall: rise.front - 0.022 };
  const signs: THREE.Mesh[] = [];
  const front = new THREE.Mesh(
    new THREE.PlaneGeometry(plate.wide, plate.tall),
    plain(
      sheet(1280, Math.round((1280 * plate.tall) / plate.wide), (pen) =>
        paintSign(pen, [pen.canvas.width, pen.canvas.height], String(tickets.length), words.shows)
      )
    )
  );
  front.position.set(0, rise.front / 2 + 0.002, 0.0026);
  front.receiveShadow = true;
  signs.push(front);
  for (const y of [-1, 1])
    parts.box(
      'brass',
      [0, rise.front / 2 + 0.002 + (y * (plate.tall + 0.002)) / 2, 0.002],
      [plate.wide + 0.008, 0.004, 0.005],
      0.0015
    );
  for (const x of [-1, 1])
    parts.box(
      'brass',
      [(x * (plate.wide + 0.002)) / 2, rise.front / 2 + 0.002, 0.002],
      [0.004, plate.tall + 0.004, 0.005],
      0.0015
    );

  const strip = 0.052;
  [
    upcoming[0] && {
      big: upcoming[0].date.replaceAll('-', '.'),
      small: `${words.next} ${upcoming[0].title}`
    },
    favourite && {
      big: favourite.name,
      small: words.favourite.replace('{count}', String(favourite.count))
    },
    { big: String(venues), small: words.venues }
  ]
    .filter((sign) => !!sign)
    .forEach(({ big, small }, i) => {
      const tall = ticket.tall + 0.012 + strip * (i + 1);
      const [w, h] = [1180, Math.round((1180 * tall) / ticket.wide)];
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(ticket.wide, tall, 0.0016).translate(0, tall / 2, 0),
        plain(sheet(w, h, (pen) => paintSign(pen, [w, h], big, small, (h * strip) / tall)))
      );
      card.position.set(0, 0.011, board + 0.05 - i * 0.015 - deep);
      card.rotation.x = -0.12;
      card.castShadow = card.receiveShadow = true;
      signs.push(card);
    });
  signs.forEach((sign) => group.add(sign));

  const leaf = new THREE.PlaneGeometry(1, 1);
  const [fineWide, fineTall] = mobile ? [512, 192] : [768, 288];
  const readable = Array.from({ length: 7 }, () => {
    const map = sheet(fineWide, fineTall, () => {});
    const mesh = new THREE.Mesh(leaf, plain(map));
    unify(mesh);
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.visible = false;
    group.add(mesh);
    return { map, mesh, at: -1 };
  });
  let unread = 0;

  const depthOf = (at: number) => board + inner.front + at * step;
  const hidden = new Set<number>();
  let place = 0;
  let drawn = -1;
  const lay = () => {
    const cells = pack.instanceMatrix.array;
    let year = 0;
    entries.forEach((entry, at) => {
      const past = place - at;
      const over = smootherstep(past / swing + 0.5, 0, 1);
      const back = degToRad(13 + 17 * Math.exp(-Math.max(0, -past) / 46));
      const fore = degToRad(-47 - 9 * Math.min(1, Math.max(0, past) / 140));
      const lean = -lerp(back, fore, over);
      const [cos, sin] = [Math.cos(lean), Math.sin(lean)];
      const size = hidden.has(at) ? 1e-5 : 1;
      const [w, h] = [ticket.wide * size, (ticket.tall - 0.0016 * dice(at)) * size];
      const [x, y, z] = [(dice(at + 31) - 0.5) * 0.005, 0.0115, -depthOf(at)];
      cells.set(
        [
          w,
          0,
          0,
          0,
          0,
          h * cos,
          h * sin,
          0,
          0,
          -sin,
          cos,
          0,
          x,
          y + (h / 2) * cos,
          z + (h / 2) * sin,
          1
        ],
        at * 16
      );
      if (!entry.year) return;
      const up = h + tab.tall / 2 - 0.0006;
      const slot = ((year % 5) - 2) * (tab.wide - 0.0005);
      flags.instanceMatrix.array.set(
        [
          tab.wide,
          0,
          0,
          0,
          0,
          tab.tall * cos,
          tab.tall * sin,
          0,
          0,
          -sin,
          cos,
          0,
          slot,
          y + up * cos,
          z + up * sin,
          1
        ],
        year++ * 16
      );
    });
    pack.instanceMatrix.needsUpdate = flags.instanceMatrix.needsUpdate = true;
    drawn = place;
    read();
  };
  const read = () => {
    const first = Math.max(0, Math.ceil(place - swing / 2));
    const wanted = readable
      .map((_, i) => first + i)
      .filter((at) => entries[at]?.ticket && !hidden.has(at));
    const spare = readable.filter(({ at }) => !wanted.includes(at));
    unread = 0;
    for (const at of wanted) {
      let page = readable.find((one) => one.at === at);
      if (!page && unread < 2) {
        page = spare.pop();
        if (!page) continue;
        page.at = at;
        const pen = (page.map.image as HTMLCanvasElement).getContext('2d')!;
        paintTicket(pen, entries[at].ticket!, entries[at].order, fineWide, fineTall);
        page.map.needsUpdate = true;
        unread++;
      }
      if (!page) {
        unread = 9;
        continue;
      }
      pack.getMatrixAt(at, page.mesh.matrix);
      page.mesh.matrix.multiply(ahead);
      page.mesh.matrixWorldNeedsUpdate = true;
    }
    readable.forEach(({ mesh, at }) => (mesh.visible = wanted.includes(at)));
  };
  lay();

  const level = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.07);
  const touch = new THREE.Vector3();
  const count = entries.length;
  return {
    group,
    update(share: number, at: number, delta: number, instant: boolean) {
      const goal = at >= 0 ? at : clamp(share, 0, 1) * (count - 1);
      const gap = goal - place;
      if (instant || Math.abs(gap) < 0.02) place = goal;
      else place += gap * (1 - Math.exp(-(at >= 0 ? 11 : 7) * delta));
      if (place === drawn) {
        if (!unread) return false;
        read();
        return true;
      }
      lay();
      return true;
    },
    at(ray: THREE.Raycaster) {
      if (ray.ray.intersectPlane(level, touch)) {
        group.worldToLocal(touch);
        const at = (-touch.z - board - inner.front) / step;
        if (Math.abs(touch.x) < inner.wide / 2 && at > -24 && at < count + 12)
          return Math.round(clamp(at, 0, count - 1));
      }
      return ray.intersectObject(pack, false)[0]?.instanceId ?? -1;
    },
    onSign(ray: THREE.Raycaster) {
      const [hit] = ray.intersectObjects([...signs, pack], false);
      return Boolean(hit) && hit.object !== pack;
    },
    facing: (at: number) => (Math.abs(at - place) < facesOver ? Math.round(place) : at),
    yearAt: (at: number) => entries[at]?.year?.year,
    take(at: number): Card {
      const { ticket: one, order } = entries[at];
      const [width, height] = [1330, 500];
      group.updateMatrixWorld(true);
      const from = new THREE.Matrix4();
      pack.getMatrixAt(at, from);
      return {
        key: `ticket-${at}`,
        map: sheet(width, height, (pen) =>
          paintTicket(pen, one!, order, width, height, words.open)
        ),
        width,
        height,
        thick: 0.003,
        from: from.premultiply(pack.matrixWorld),
        href: one!.url,
        away: true,
        hide(on) {
          if (on) hidden.add(at);
          else hidden.delete(at);
          lay();
        }
      };
    }
  };
};
export type TicketBox = Awaited<ReturnType<typeof ticketBox>>;
