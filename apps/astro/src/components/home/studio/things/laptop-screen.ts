import * as THREE from 'three';
import { currentNow } from '~/utils/listen-time';
import type { NowTile, RoomNow } from '~/utils/live-stats';
import {
  sky,
  clamp,
  cream,
  face,
  fetchPicture,
  fitted,
  ink,
  orange,
  sheet,
  smootherstep,
  steady,
  type Pen
} from './paper';

const [W, H] = [1600, 1026];
const [wide, tall] = [0.292, 0.1872];
const looks = [
  [orange, ink],
  [sky, ink],
  [cream, ink],
  ['#2b2338', cream]
];
const bars = { x: W - 176, y: 92, wide: 22, gap: 16, tall: 62 };
const countTime = 1.1;
const drawEvery = 0.05;

type Area = { x: number; y: number; w: number; h: number };
type Spot = Area & { href: string; away: boolean };

const areas = (count: number, top: number, small: boolean): Area[] => {
  const columns = small || (!top && count > 2) ? 2 : Math.max(1, count);
  const rows = Math.ceil(count / columns);
  const h = (H - top) / rows;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const across = Math.min(columns, count - row * columns);
    return { x: (W / across) * (i % columns), y: top + h * row, w: W / across, h };
  });
};

const tileFace = (
  pen: Pen,
  { label, detail, unit }: NowTile,
  figure: string,
  { x, y, w, h }: Area,
  [ground, print]: string[],
  small: boolean
) => {
  pen.fillStyle = ground;
  pen.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w) + 1, Math.ceil(h) + 1);
  pen.fillStyle = print;
  const edge = w * 0.075;
  const inner = w - edge * 2;
  let size = Math.min(h * (small ? 0.46 : 0.44), w * 0.34);
  const words = () => {
    face(pen, size, 800, 0.05);
    const number = pen.measureText(figure).width;
    face(pen, size * 0.42, 800, 0.02);
    return { number, all: number + (unit ? size * 0.1 + pen.measureText(unit).width : 0) };
  };
  while (words().all > inner) size *= 0.95;
  const base = y + edge * 0.7 + size * 0.86;
  const { number } = words();
  if (unit) pen.fillText(unit, x + edge + number + size * 0.1, base);
  face(pen, size, 800, 0.05);
  pen.fillText(figure, x + edge, base);
  const from = small ? 64 : Math.min(58, w * 0.1);
  const space = y + h - base - edge * 0.6;
  const name = fitted(pen, label, {
    width: inner,
    height: space * (detail && !small ? 0.58 : 1),
    from,
    to: 26
  });
  name.rows.forEach((row, k) =>
    pen.fillText(row, x + edge, base + edge * 0.35 + name.size * 0.95 + k * name.step, inner)
  );
  if (!detail || small) return;
  face(pen, Math.min(name.size * 0.8, 42), 700);
  pen.fillText(detail, x + edge, y + h - edge * 0.8, inner);
};

const record = (pen: Pen, side: number) => {
  pen.fillStyle = orange;
  pen.fillRect(0, 0, side, side);
  for (const [reach, colour] of [
    [0.42, ink],
    [0.33, '#2c251a'],
    [0.32, ink],
    [0.25, '#2c251a'],
    [0.24, ink],
    [0.15, sky],
    [0.02, cream]
  ] as const) {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.arc(side / 2, side / 2, side * reach, 0, Math.PI * 2);
    pen.fill();
  }
};

export const laptopScreen = (
  first: RoomNow,
  locale: string,
  small: boolean,
  signal: AbortSignal,
  changed: () => void,
  latest?: () => Promise<RoomNow | undefined>
) => {
  const number = new Intl.NumberFormat(locale);
  const map = sheet(W, H, () => {});
  const pen = (map.image as HTMLCanvasElement).getContext('2d')!;
  const flat = steady(map);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall).rotateY(Math.PI / 2), flat);
  mesh.name = 'Laptop screen';
  mesh.position.set(0.0052, 0.104, 0);
  const jumping = Array.from({ length: 4 }, (_, i) => {
    const bar = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateY(Math.PI / 2).translate(0, 0.5, 0),
      steady(
        sheet(4, 4, (dot) => {
          dot.fillStyle = orange;
          dot.fillRect(0, 0, 4, 4);
        })
      )
    );
    const x = bars.x + i * (bars.wide + bars.gap) + bars.wide / 2;
    bar.position.set(0.0004, tall * (0.5 - bars.y / H), wide * (0.5 - x / W));
    bar.scale.set(1, 0.001, (bars.wide / W) * wide);
    mesh.add(bar);
    return bar;
  });

  let now = currentNow(first);
  let cover: ImageBitmap | undefined;
  let coverOf = '';
  let artwork = 0;
  let spots: Spot[] = [];
  let counted = 0;
  let waited = 0;
  let clock = 0;

  const paintMusic = (height: number) => {
    const { music } = now;
    if (!music) return;
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, height, height);
    pen.clip();
    if (cover) pen.drawImage(cover, 0, 0, height, height);
    else record(pen, height);
    pen.restore();
    const x = height + 56;
    const width = W - x - 56;
    pen.fillStyle = orange;
    face(pen, small ? 62 : 46);
    pen.fillText(music.state, x, small ? 92 : 86, width - 160);
    pen.fillStyle = cream;
    const room = height - (small ? 230 : 290);
    const track = fitted(pen, music.track, {
      width,
      height: room,
      from: small ? 104 : 108,
      to: small ? 62 : 46,
      leading: 1.08
    });
    const top = small ? 116 : 122;
    track.rows.forEach((row, k) =>
      pen.fillText(row, x - 3, top + track.size + k * track.step, width)
    );
    face(pen, small ? 62 : 54, 700);
    const y = top + track.rows.length * track.step + (small ? 78 : 76);
    pen.fillText(music.artist, x, y, width);
    if (!music.total || small) return;
    pen.fillStyle = orange;
    face(pen, 38, 700);
    pen.fillText(music.total, x, height - 48, width);
  };
  const paint = () => {
    const top = now.music ? Math.round(H * (small ? 0.42 : 0.55)) : 0;
    pen.fillStyle = ink;
    pen.fillRect(0, 0, W, H);
    paintMusic(top);
    const places = areas(now.tiles.length, top, small);
    now.tiles.forEach((tile, i) => {
      const share = smootherstep(clamp(counted * 1.35 - i * 0.12, 0, 1), 0, 1);
      const figure = number.format(Math.round(tile.count * share));
      tileFace(pen, tile, figure, places[i], looks[i % looks.length], small);
    });
    spots = now.tiles.map(({ href, away }, i) => ({ ...places[i], href, away }));
    if (now.music) spots.push({ x: 0, y: 0, w: W, h: top, href: now.music.href, away: true });
    map.needsUpdate = true;
    changed();
  };
  const readCover = async () => {
    const src = now.music?.cover ?? '';
    if (src === coverOf) return;
    coverOf = src;
    const version = ++artwork;
    cover?.close();
    cover = undefined;
    if (!src) return;
    const picture = await fetchPicture(src, signal).catch(() => undefined);
    if (!picture) return;
    if (version !== artwork || signal.aborted) return picture.close();
    cover = picture;
    paint();
  };
  let nextRead = 0;
  const display = (next: RoomNow) => {
    if (JSON.stringify(next) === JSON.stringify(now)) return;
    now = next;
    mesh.visible = !!now.tiles.length || !!now.music;
    void readCover();
    paint();
  };
  const schedule = () => {
    const at = performance.now();
    nextRead = at + (now.pending ? 3000 : 30000);
  };
  const refresh = async (read: () => Promise<RoomNow | undefined>) => {
    nextRead = Infinity;
    const value = await read().catch(() => undefined);
    if (signal.aborted) return;
    if (value) display(currentNow(value));
    schedule();
  };
  mesh.visible = !!now.tiles.length || !!now.music;
  schedule();
  void readCover();
  paint();
  signal.addEventListener('abort', () => cover?.close());

  return {
    mesh,
    get empty() {
      return !first.tiles.length && !first.music;
    },
    update(near: boolean, seen: boolean, delta: number, reduced: boolean) {
      const at = performance.now();
      const current = currentNow(now);
      if (current !== now) {
        display(current);
        if (nextRead !== Infinity) nextRead = at;
      }
      if (near && latest && at >= nextRead) void refresh(latest);
      let moved = false;
      if (counted < 1 && (seen || reduced)) {
        counted = reduced ? 1 : Math.min(1, counted + delta / countTime);
        waited += delta;
        if (waited > drawEvery || counted === 1) {
          waited = 0;
          paint();
        }
        moved = true;
      }
      const playing = near && Boolean(now.music?.playing);
      if (playing && !reduced) clock += delta;
      jumping.forEach((bar, i) => {
        const beat = 0.5 + 0.5 * Math.sin(clock * (5.2 + i * 1.7) + i * 1.9);
        const high = playing ? 0.25 + 0.75 * beat : 0.001;
        const next = (high * bars.tall * tall) / H;
        if (Math.abs(bar.scale.y - next) < 1e-6) return;
        bar.scale.y = next;
        moved = true;
      });
      return moved;
    },
    find(ray: THREE.Raycaster) {
      const [hit] = ray.intersectObject(mesh, false);
      if (!hit?.uv) return;
      const [x, y] = [hit.uv.x * W, (1 - hit.uv.y) * H];
      return spots.find(
        (spot) => x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h
      );
    }
  };
};
export type LaptopScreen = ReturnType<typeof laptopScreen>;
