import * as THREE from 'three';
import type { RoomProject } from '~/utils/room-things';
import {
  cream,
  face,
  fetchPicture,
  fitted,
  ink,
  orange,
  sheet,
  steady,
  wrap,
  type Pen
} from './paper';

const [W, H] = [1920, 1080];
const columns = 32;
const [step, line] = [58, 39];
const [thumbWide, thumbTall] = [54, 35];
const wide = { x: 44, y: 44, w: 1180, h: 800 };
const compact = { x: 0, y: 0, w: W, h: 736 };
const arrow = 290;
const arrowTarget = 24;
const [panelWidth, panelHeight] = [0.624, 0.351];
const mostKept = 10;
export const flips = 8;
const pointerSettles = 110;

type Found = { thumb: number; turn: number; sign: boolean };

const reachable = (src: string) =>
  import.meta.env.DEV || import.meta.env.PUBLIC_ROOM_FREE_VIEW
    ? src.replace('https://s3.ham-san.net', '/dev-media')
    : src;

const cover = (pen: Pen, picture: ImageBitmap, x: number, y: number, w: number, h: number) => {
  const scale = Math.max(w / picture.width, h / picture.height);
  const across = picture.width * scale;
  pen.save();
  pen.beginPath();
  pen.rect(x, y, w, h);
  pen.clip();
  pen.drawImage(picture, x + (w - across) / 2, y, across, picture.height * scale);
  pen.restore();
};

const contain = (pen: Pen, picture: ImageBitmap, { x, y, w, h }: typeof wide) => {
  const scale = Math.min(w / picture.width, h / picture.height);
  const [across, down] = [picture.width * scale, picture.height * scale];
  pen.drawImage(picture, x + (w - across) / 2, y + (h - down) / 2, across, down);
};

const pointAt = (pen: Pen, x: number, way: 1 | -1) => {
  const y = (compact.h + H) / 2;
  pen.beginPath();
  pen.moveTo(x + way * 52, y);
  pen.lineTo(x - way * 40, y - 72);
  pen.lineTo(x - way * 40, y + 72);
  pen.fill();
};

export const projectScreen = (
  projects: RoomProject[],
  words: string,
  locale: string,
  small: boolean,
  signal: AbortSignal,
  changed: () => void
) => {
  const total = projects.length;
  const gridTop = H - Math.ceil(total / columns) * line - 26;
  const gridLeft = (W - columns * step) / 2 + 2;
  const thumbAt = (i: number) =>
    [gridLeft + (i % columns) * step, gridTop + Math.floor(i / columns) * line] as const;
  let browsing = false;
  let strip: HTMLCanvasElement | undefined;
  const makeStrip = () => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const tiles = canvas.getContext('2d')!;
    tiles.imageSmoothingQuality = 'high';
    tiles.fillStyle = ink;
    tiles.fillRect(0, 0, W, H);
    tiles.fillStyle = '#3a3226';
    projects.forEach((_, i) => tiles.fillRect(...thumbAt(i), thumbWide, thumbTall));
    return canvas;
  };

  let current = 0;
  const map = sheet(W, H, () => {});
  const pen = (map.image as HTMLCanvasElement).getContext('2d')!;
  const counter = () => words.replace('{n}', String(current + 1)).replace('{total}', String(total));

  const paintWide = ({ title, text, year }: RoomProject) => {
    const x = 1280;
    const width = W - x - 44;
    pen.fillStyle = orange;
    face(pen, 38);
    pen.fillText(counter(), x, 88, width);
    pen.fillStyle = cream;
    const name = fitted(pen, title, {
      width,
      height: 340,
      from: 92,
      to: 44,
      tight: 0.035,
      leading: 1.06
    });
    name.rows.forEach((row, k) => pen.fillText(row, x - 3, 112 + name.size + k * name.step));
    let y = 112 + name.rows.length * name.step + 44;
    face(pen, 38, 700);
    for (const row of wrap(pen, text, width, 6)) pen.fillText(row, x, (y += 52));
    pen.fillStyle = orange;
    pen.fillText(year, x, y + 74);
    if (!browsing) return;
    const [left, top] = thumbAt(current);
    pen.strokeStyle = orange;
    pen.lineWidth = 6;
    pen.strokeRect(left - 1, top - 1, thumbWide + 2, thumbTall + 2);
  };
  const paintCompact = ({ title }: RoomProject) => {
    const width = W - arrow * 2;
    pen.textAlign = 'center';
    pen.fillStyle = cream;
    const name = fitted(pen, title, {
      width,
      height: 200,
      from: 132,
      to: 78,
      tight: 0.03,
      leading: 1.04
    });
    const top = compact.h + 26 + (200 - name.rows.length * name.step) / 2;
    name.rows.forEach((row, k) => pen.fillText(row, W / 2, top + name.size * 0.9 + k * name.step));
    pen.fillStyle = orange;
    face(pen, 72);
    pen.fillText(counter(), W / 2, H - 34, width);
    if (browsing) {
      pointAt(pen, arrow / 2, -1);
      pointAt(pen, W - arrow / 2, 1);
    }
    pen.textAlign = 'left';
  };
  const paint = (picture?: ImageBitmap) => {
    if (browsing && strip) pen.drawImage(strip, 0, 0);
    else {
      pen.fillStyle = ink;
      pen.fillRect(0, 0, W, H);
    }
    pen.save();
    if (!small && !browsing) pen.translate(0, (H - gridTop) / 2);
    if (picture) contain(pen, picture, small ? compact : wide);
    (small ? paintCompact : paintWide)(projects[current]);
    pen.restore();
    map.needsUpdate = true;
    changed();
  };

  const kept = new Map<number, ImageBitmap>();
  const coming = new Map<number, Promise<ImageBitmap | undefined>>();
  const read = (src?: string) =>
    src ? fetchPicture(reachable(src), signal).catch(() => undefined) : Promise.resolve(undefined);
  const request = (i: number) => {
    const picture = kept.get(i);
    if (picture) return Promise.resolve(picture);
    const known = coming.get(i);
    if (known) return known;
    const next = read(projects[i].src).then((image) => {
      coming.delete(i);
      if (!image) return;
      if (signal.aborted) {
        image.close();
        return;
      }
      kept.set(i, image);
      for (const [old, bitmap] of kept) {
        if (kept.size <= mostKept) break;
        if (old === current || old === i) continue;
        kept.delete(old);
        bitmap.close();
      }
      return image;
    });
    coming.set(i, next);
    return next;
  };
  let settling = 0;
  const show = (i: number) => {
    if (i === current) return;
    current = i;
    paint(kept.get(i));
    window.clearTimeout(settling);
    if (kept.has(i)) return;
    settling = window.setTimeout(() => {
      void request(i).then((picture) => {
        if (picture && current === i && !signal.aborted) paint(picture);
      });
    }, pointerSettles);
  };
  const turn = (by: number) => show((current + by + total) % total);
  paint();
  signal.addEventListener('abort', () => {
    window.clearTimeout(settling);
    kept.forEach((picture) => picture.close());
    kept.clear();
  });

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(panelWidth, panelHeight).rotateY(Math.PI / 2),
    steady(map)
  );
  mesh.name = 'Project screen';
  mesh.userData.roomTarget = 'projects';
  mesh.position.set(-1.6622, 1.1555, -0.84);
  const point = new THREE.Vector3();
  const across = (panelWidth * (W - arrow)) / (2 * W);
  const down = (panelHeight * compact.h) / (2 * H);
  let coverReady: Promise<void> | undefined;
  let stripReady: Promise<void> | undefined;
  let early = false;
  const loadThumbs = async (strip: HTMLCanvasElement) => {
    const waiting = projects.map((_, i) => i);
    const thumbs = strip.getContext('2d')!;
    const next = async (): Promise<void> => {
      const i = waiting.shift();
      if (i === undefined || signal.aborted) return;
      const picture = await read(projects[i].thumb);
      if (picture && !signal.aborted) cover(thumbs, picture, ...thumbAt(i), thumbWide, thumbTall);
      picture?.close();
      return next();
    };
    await Promise.all(Array.from({ length: 6 }, next));
  };
  return {
    mesh,
    show,
    turn,
    load(interactive = true) {
      if (interactive !== browsing) {
        browsing = interactive;
        if (browsing && !small) strip ??= makeStrip();
        paint(kept.get(current));
      }
      if (!coverReady) {
        const first = current;
        coverReady = request(first).then((picture) => {
          if (!signal.aborted && first === current) paint(picture);
        });
      }
      if (browsing && strip) {
        const target = strip;
        stripReady ??= coverReady.then(async () => {
          await loadThumbs(target);
          if (!signal.aborted) paint(kept.get(current));
        });
      }
      return stripReady ?? coverReady;
    },
    prepare: () => void request((current + 1) % total),
    ahead() {
      if (early) return;
      early = true;
      for (let i = 0; i <= flips; i++) void request((current + i) % total);
    },
    href: () => `/${locale}/projects/${projects[current].slug}`,
    find(
      ray: THREE.Raycaster,
      pointer: THREE.Vector2,
      canvas: HTMLCanvasElement
    ): Found | undefined {
      if (small && browsing) {
        for (const turn of [-1, 1]) {
          point
            .set(0, -down, -turn * across)
            .applyMatrix4(mesh.matrixWorld)
            .project(ray.camera);
          if (
            Math.abs(point.z) <= 1 &&
            Math.abs(point.x - pointer.x) * canvas.clientWidth <= arrowTarget &&
            Math.abs(point.y - pointer.y) * canvas.clientHeight <= arrowTarget
          )
            return { thumb: -1, turn, sign: false };
        }
      }
      const [hit] = ray.intersectObject(mesh, false);
      if (!hit?.uv) return;
      const x = hit.uv.x * W;
      const y = (1 - hit.uv.y) * H;
      if (small) {
        const side = y < compact.h ? 0 : x < arrow ? -1 : x > W - arrow ? 1 : 0;
        return { thumb: -1, turn: side, sign: false };
      }
      const column = Math.floor((x - gridLeft) / step);
      const at = Math.floor((y - gridTop) / line) * columns + column;
      const onThumb = y >= gridTop && column >= 0 && column < columns && at < total;
      return { thumb: onThumb ? at : -1, turn: 0, sign: x > 1240 && y < 110 };
    }
  };
};
export type ProjectScreen = ReturnType<typeof projectScreen>;
