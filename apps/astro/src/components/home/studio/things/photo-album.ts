import * as THREE from 'three';
import { leaves, type RoomAlbum } from '~/utils/room-photos';
import {
  sky,
  clamp,
  dice,
  face,
  fetchPicture,
  ink,
  sheet,
  smootherstep,
  white,
  wrap,
  type Card,
  type Pen
} from './paper';
import { deal, paintGloss, paintPage, type Page } from './album-page';
import { binding, book, cloth, cover, page as size, weave } from './album-book';
import { paintCover, paintLining } from './album-cover';

const turnTime = 0.9;
const slideTime = 0.8;
const leaning = 1.31;
const shelf = 1.412;
const lidRoom = book.across + 0.02;
export const albumTurns = leaves + 1;
const leafEvery = 4;
export const leafing = () => {
  let waited = 0;
  let more = 0;
  return (delta: number, reached: number) => {
    if (!reached) {
      waited = more = 0;
      return 0;
    }
    waited = delta ? waited + delta : 0;
    if (waited > leafEvery) {
      waited = 0;
      more++;
    }
    const loop = (albumTurns - 1) * 2;
    const at = (reached + more) % loop;
    return Math.max(1, Math.min(at, loop - at));
  };
};
export const albumSpot = (landscape: boolean) =>
  landscape ? { x: 0.79, z: shelf - book.along / 2 } : { x: 0.47, z: shelf - lidRoom };

type Sheet = {
  look: THREE.MeshStandardMaterial;
  page?: Page;
  own?: { map: THREE.CanvasTexture; gloss: THREE.CanvasTexture };
  ready: boolean;
  pictures: Map<number, ImageBitmap>;
  lifted: Set<number>;
};
export type AlbumWords = { photos: string; tag: string; all: string; onX: string };
export type AlbumHit = { sign: true } | { sign: false; at: number; print: number };

const source = (src: string, name: string) => `${src}?format=webp&name=${name}`;

const blackCard = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#2b231c';
  pen.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const light = dice(i + 5) > 0.5;
    pen.fillStyle = light ? 'rgb(255 236 210 / .045)' : 'rgb(0 0 0 / .1)';
    pen.fillRect(dice(i) * 256, dice(i + 0.5) * 256, 1 + dice(i + 9) * 3, 1);
  }
  return canvas;
};

export const photoAlbum = (
  { posts: chosen, count, span }: RoomAlbum,
  words: AlbumWords,
  small: boolean,
  signal: AbortSignal,
  changed: () => void
) => {
  const fine = small ? 2300 : 3900;
  const candidates = chosen.filter(({ photos: { length } }) => length > 1).concat(chosen);
  const front =
    candidates.flatMap((post) => post.photos).find(({ ratio }) => ratio >= 0.64 && ratio <= 1) ??
    candidates[0]?.photos[0];
  const group = new THREE.Group();
  group.name = 'Photo album';
  group.userData.roomTarget = 'photos';
  let turned = false;
  let placed = false;
  let laid = 0;

  const penOf = (map: THREE.Texture) => (map.image as HTMLCanvasElement).getContext('2d')!;
  const canvasOf = (across: number, along: number, scale: number) =>
    sheet(Math.round(across * scale), Math.round(along * scale), () => {});
  const fibre = blackCard();
  const card = document.createElement('canvas').getContext('2d')!.createPattern(fibre, 'repeat')!;
  const plainMap = sheet(256, 256, (pen) => pen.drawImage(fibre, 0, 0));
  const plainGloss = sheet(4, 4, (pen) => {
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, 4, 4);
  });
  plainGloss.colorSpace = THREE.NoColorSpace;
  const sheets = Array.from(
    { length: leaves * 2 },
    (): Sheet => ({
      look: new THREE.MeshStandardMaterial({
        map: plainMap,
        roughness: 0.94,
        roughnessMap: plainGloss,
        emissive: 0xffffff,
        emissiveMap: plainMap,
        emissiveIntensity: 0.2
      }),
      ready: false,
      pictures: new Map(),
      lifted: new Set()
    })
  );

  const threads = weave(small ? 256 : 512, 72);
  const lid = canvasOf(cover.across, cover.along, fine * 0.7);
  const [opening, closing] = [0, 1].map(() => canvasOf(cover.across, cover.along, fine * 0.5));
  const printed = (map: THREE.Texture, roughness: number) =>
    new THREE.MeshStandardMaterial({ map, roughness });
  const parts = binding({
    blue: cloth(threads, new THREE.Color(sky).getHex()),
    linen: cloth(threads, 0xe6d3b1),
    edge: new THREE.MeshStandardMaterial({ color: 0xf3e6cf, roughness: 0.95 }),
    lid: printed(lid, 0.9),
    opening: printed(opening, 0.85),
    closing: printed(closing, 0.85),
    faces: Array.from({ length: leaves }, (_, n) => [sheets[n * 2].look, sheets[n * 2 + 1].look])
  });
  group.add(parts.group);

  let frontPicture: ImageBitmap | undefined;
  const paintBoards = () => {
    const shown = { fine: fine * 0.7, turned, threads, caption: words.photos };
    paintCover(penOf(lid), {
      ...shown,
      count: count ? String(count) : '',
      ratio: front?.ratio,
      picture: frontPicture
    });
    const lined = { fine: fine * 0.5, turned };
    paintLining(penOf(opening), {
      ...lined,
      words: [words.tag, span].filter(Boolean),
      sign: false
    });
    paintLining(penOf(closing), { ...lined, words: [words.all], sign: true });
    lid.needsUpdate = opening.needsUpdate = closing.needsUpdate = true;
    changed();
  };

  const paint = (page: Sheet) => {
    if (!page.own) return;
    const { pictures, lifted } = page;
    const back = sheets.indexOf(page) % 2 === 1;
    paintPage(penOf(page.own.map), page.page, { fine, turned, back, card, pictures, lifted });
    page.own.map.needsUpdate = true;
    changed();
  };
  const dress = ({ look }: Sheet, map: THREE.Texture, gloss: THREE.Texture) => {
    look.map = look.emissiveMap = map;
    look.roughnessMap = gloss;
  };
  const release = (page: Sheet) => {
    dress(page, plainMap, plainGloss);
    page.own?.map.dispose();
    page.own?.gloss.dispose();
    page.own = undefined;
    page.ready = false;
    page.pictures.forEach((picture) => picture.close());
    page.pictures.clear();
  };
  const load = async (page: Sheet) => {
    if (page.own || !page.page) return;
    const own = {
      map: canvasOf(size.across, size.along, fine),
      gloss: canvasOf(size.across, size.along, 500)
    };
    own.gloss.colorSpace = THREE.NoColorSpace;
    paintGloss(penOf(own.gloss), page.page, 500, turned);
    page.own = own;
    const pictures = await Promise.all(
      page.page.photos.map(({ src }) =>
        fetchPicture(source(src, small ? 'small' : 'medium'), signal).catch(() => undefined)
      )
    );
    if (signal.aborted || page.own !== own) return pictures.forEach((picture) => picture?.close());
    pictures.forEach((picture, i) => picture && page.pictures.set(i, picture));
    dress(page, own.map, own.gloss);
    page.ready = true;
    paint(page);
  };

  const turns = Array.from({ length: albumTurns }, () => 0);
  const settle = () => {
    parts.lay(turns);
    const share = smootherstep(laid, 0, 1);
    const angle = leaning * (1 - share);
    const deep = turned ? book.across : book.along;
    const foot = shelf - deep * Math.cos(angle) - (turned ? lidRoom * share : 0);
    group.position.set(albumSpot(!turned).x, 0.0008, foot);
    group.rotation.x = -angle;
    group.updateMatrixWorld(true);
  };

  const opened = () => turns.filter((t) => t > 0.5).length;
  const facing = () => {
    const right = (opened() - 1) * 2;
    return [sheets[right - 1], sheets[right]].filter((page) => !!page);
  };

  if (front) {
    void fetchPicture(source(front.src, 'small'), signal)
      .then((picture) => {
        if (signal.aborted) return picture.close();
        frontPicture = picture;
        paintBoards();
      })
      .catch(() => undefined);
  }

  signal.addEventListener('abort', () => {
    sheets.forEach(({ pictures }) => {
      pictures.forEach((picture) => picture.close());
      pictures.clear();
    });
    frontPicture?.close();
  });

  return {
    group,
    ask() {
      const right = Math.max(0, (opened() - 1) * 2);
      sheets.forEach((page, at) => {
        if (at >= right - 3 && at <= right + 4) void load(page);
        else if (page.ready && (at < right - 5 || at > right + 6)) release(page);
      });
    },
    get ready() {
      return facing().every((page) => page.ready || !page.page);
    },
    stand(landscape: boolean) {
      if (placed && turned === !landscape) return;
      placed = true;
      turned = !landscape;
      parts.group.rotation.y = turned ? Math.PI / 2 : Math.PI;
      parts.group.position.z = turned ? book.across : book.along / 2;
      const dealt = deal(chosen, sheets.length, turned);
      sheets.forEach((page, at) => {
        release(page);
        page.lifted.clear();
        page.page = dealt[at];
      });
      paintBoards();
      settle();
    },
    update(goal: number, delta: number, instant: boolean) {
      let moved = false;
      const flat = goal > 0 || turns[0] > 0;
      const now = instant
        ? Number(goal > 0)
        : clamp(laid + (flat ? delta : -delta) / slideTime, 0, 1);
      if (now !== laid) {
        laid = now;
        moved = true;
      }
      for (let i = 0; i < albumTurns; i++) {
        const on = !!front && i < goal;
        if (turns[i] === Number(on)) continue;
        const before = on ? (turns[i - 1] ?? (laid - 0.72) * 2) : 1 - (turns[i + 1] ?? 0);
        if (!instant && before < 0.22) continue;
        turns[i] = instant ? Number(on) : clamp(turns[i] + (on ? delta : -delta) / turnTime, 0, 1);
        moved = true;
      }
      if (moved) settle();
      return moved;
    },
    find(ray: THREE.Raycaster): AlbumHit | undefined {
      const open = opened();
      if (!open) return ray.intersectObject(parts.lid, false).length ? { sign: true } : undefined;
      for (const [n, back] of [
        [open - 1, 0],
        [open - 2, 1]
      ]) {
        const mesh = parts.leaves[n];
        const hit =
          mesh &&
          ray.intersectObject(mesh, false).find((touch) => touch.face?.materialIndex === back);
        if (!hit?.uv) continue;
        const at = n * 2 + back;
        const { page, pictures, lifted } = sheets[at];
        const [px, py] = [hit.uv.x, 1 - hit.uv.y];
        const [x, y] = turned
          ? [(1 - py) * size.along, px * size.across]
          : [px * size.across, py * size.along];
        const print = (page?.prints ?? []).findIndex(
          (spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h
        );
        if (print >= 0 && pictures.has(print) && !lifted.has(print))
          return { sign: false, at, print };
        return;
      }
      return open === albumTurns && ray.intersectObject(parts.base, false).length
        ? { sign: true }
        : undefined;
    },
    take({ at, print }: Extract<AlbumHit, { sign: false }>, sharper: () => void): Card {
      const held = sheets[at];
      const original = held.page!;
      const { name, event, date, url, src, ratio } = original.photos[print];
      const { x, y, w, h, tilt } = original.prints[print];
      const width = ratio > 1.1 ? 1300 : 900;
      const edge = width * 0.045;
      const inner = width - edge * 2;
      const down = Math.round(inner / ratio);
      const height = Math.round(down + edge + 250);
      const map = sheet(width, height, (pen: Pen) => {
        pen.fillStyle = white;
        pen.fillRect(0, 0, width, height);
        pen.fillStyle = ink;
        let line = down + edge + 72;
        face(pen, 52, 800, 0.02);
        pen.fillText(name, edge, line, inner * 0.72);
        face(pen, 30, 700);
        pen.textAlign = 'right';
        pen.fillText(date.replaceAll('-', '.'), width - edge, line);
        pen.textAlign = 'left';
        for (const row of wrap(pen, event, inner, 2)) pen.fillText(row, edge, (line += 44), inner);
        const link = pen.measureText(words.onX).width;
        pen.fillText(words.onX, edge, height - 34);
        pen.fillRect(edge, height - 27, link, 3);
        pen.drawImage(held.pictures.get(print)!, edge, edge, inner, down);
      });
      void fetchPicture(source(src, 'medium'), signal)
        .then((picture) => {
          penOf(map).drawImage(picture, edge, edge, inner, down);
          picture.close();
          map.needsUpdate = true;
          sharper();
        })
        .catch(() => undefined);
      const [cx, cy] = [x + w / 2, y + h / 2];
      const [px, py] = turned
        ? [cy / size.across, 1 - cx / size.along]
        : [cx / size.across, cy / size.along];
      const spot = parts.spot(at >> 1, Boolean(at % 2), px, py);
      group.updateMatrixWorld(true);
      const start = parts.group.matrixWorld
        .clone()
        .multiply(new THREE.Matrix4().makeTranslation(spot))
        .multiply(new THREE.Matrix4().makeRotationY((turned ? Math.PI / 2 : 0) - tilt))
        .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))
        .multiply(new THREE.Matrix4().makeScale(w, h, 1));
      return {
        key: `photo-${at}-${print}`,
        map,
        width,
        height,
        thick: 0.004,
        from: start,
        href: url,
        away: true,
        canReturn: () => held.page === original,
        hide(on) {
          if (held.page !== original) return;
          if (on) held.lifted.add(print);
          else held.lifted.delete(print);
          paint(held);
        }
      };
    }
  };
};
export type PhotoAlbum = ReturnType<typeof photoAlbum>;
