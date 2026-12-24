import * as THREE from 'three';
import type { RoomPhoto } from '~/utils/room-things';
import { pause } from '../parts';
import {
  atlas,
  blue,
  clamp,
  cream,
  dice,
  face,
  fetchPicture,
  ink,
  overshoot,
  printed,
  sheet,
  toward,
  white,
  wrap,
  type Card,
  type Pen,
  type Rect
} from './paper';

const [left, right, wall, low, high] = [-1.76, 3.25, 1.845, 0.05, 2.29];
const wide = right - left;
const shares = [0.8, 0.8, 1.25, 0.8, 2.75, 0.8, 1.25, 0.8, 0.8, 0.8];
const rim = 0.035;
const sign = -1;
export const perPage = 20;

type Spot = { i: number; x: number; y: number; w: number; h: number; z: number };
export type PhotoWords = { photos: string; onX: string };

const arrange = (photos: RoomPhoto[]) => {
  const ratio = (i: number) => (i === sign ? 1.15 : (photos[i].ratio + rim * 2) / (1 + rim * 2.6));
  const hang = (scale: number) => {
    const rows: { items: number[]; tall: number }[] = [];
    let next = 0;
    for (const share of shares) {
      const target = share * scale;
      const items = share > 2 ? [sign] : [];
      let sum = items.length ? ratio(sign) : 0;
      while (next < photos.length && sum * target < wide) {
        items.push(next);
        sum += ratio(next++);
      }
      if (items.length) rows.push({ items, tall: wide / Math.max(sum, (wide / target) * 0.9) });
    }
    return { rows, used: next, tall: rows.reduce((total, { tall }) => total + tall, 0) };
  };
  let [small, large] = [0.02, 0.8];
  for (let i = 0; i < 30; i++) {
    const middle = (small + large) / 2;
    if (hang(middle).used < photos.length) large = middle;
    else small = middle;
  }
  const { rows, tall } = hang(small);
  const squeeze = Math.min(1, (high - low) / tall);
  const spots: Spot[] = [];
  let top = high;
  for (const row of rows) {
    const h = row.tall * squeeze;
    let x = right - (wide - row.items.reduce((sum, i) => sum + ratio(i) * h, 0)) / 2;
    for (const i of row.items) {
      const w = ratio(i) * h;
      spots.push({ i, x: x - w / 2, y: top - h / 2, w: w - 0.008, h: h - 0.008, z: wall });
      x -= w;
    }
    top -= h;
  }
  return spots;
};

const settle = async (spots: Spot[], doors: THREE.Object3D[]) => {
  const before = doors.map(({ scale, visible }) => ({ scale: scale.clone(), visible }));
  const stand = (up: boolean) =>
    doors.forEach((door, i) => {
      if (up) door.scale.setScalar(1);
      else door.scale.copy(before[i].scale);
      door.visible = up || before[i].visible;
      door.updateMatrixWorld(true);
    });
  const ray = new THREE.Raycaster();
  const inward = new THREE.Vector3(0, 0, 1);
  const from = new THREE.Vector3();
  const row = 24;
  for (let start = 0; start < spots.length; start += row) {
    doors.forEach(({ scale, visible }, i) => {
      before[i].scale.copy(scale);
      before[i].visible = visible;
    });
    stand(true);
    for (const spot of spots.slice(start, start + row))
      for (let u = -2; u <= 2; u++)
        for (let v = -3; v <= 3; v++) {
          from.set(spot.x + (u * spot.w) / 4.2, spot.y + (v * spot.h) / 6.2, 1.55);
          ray.set(from, inward);
          for (const { point } of ray.intersectObjects(doors, true))
            spot.z = Math.min(spot.z, point.z);
        }
    stand(false);
    await pause();
  }
};

const signCard = (pen: Pen, w: number, h: number, count: string, words: string) => {
  pen.fillStyle = blue;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = cream;
  face(pen, h * 0.46, 800, 0.055);
  pen.fillText(count, w * 0.06, h * 0.52, w * 0.88);
  face(pen, h * 0.17, 800, 0.03);
  pen.fillText(words, w * 0.075, h * 0.8, w * 0.86);
};

const source = (src: string, size: string) => `${src}?format=webp&name=${size}`;

export const photoWall = async (
  photos: RoomPhoto[],
  { photos: caption, onX }: PhotoWords,
  room: THREE.Object3D,
  mobile: boolean,
  signal: AbortSignal
) => {
  const spots = arrange(photos);
  await settle(
    spots,
    ['Entry', 'Wall prints'].flatMap((name) => room.getObjectByName(name) ?? [])
  );
  const group = new THREE.Group();
  group.name = 'Photo wall';
  const body = new THREE.Object3D();
  const spots3d = spots.map(({ x, y, w, h, z }, n) => {
    body.position.set(x, y, z - 0.005 - (n % 5) * 0.0012);
    body.rotation.set(0, Math.PI, (dice(n) - 0.5) * 0.035);
    body.scale.set(w, h, 1);
    body.updateMatrix();
    return body.matrix.clone();
  });
  const pages = Array.from({ length: Math.ceil(spots.length / perPage) }, (_, page) => ({
    from: page * perPage,
    items: spots.slice(page * perPage, (page + 1) * perPage),
    mesh: undefined as THREE.InstancedMesh | undefined,
    sheet: undefined as { image: HTMLCanvasElement; rects: Rect[] } | undefined,
    lost: new Set<number>(),
    failed: false,
    amount: 0,
    drawn: -1
  }));
  type Page = (typeof pages)[number];
  const hidden = new Set<number>();

  const lay = (page: Page) => {
    const { mesh, amount, from } = page;
    if (!mesh) return;
    page.items.forEach(({ x, y, w, h, z }, k) => {
      const n = from + k;
      const start = ((right - x) / wide) * 0.95 + dice(n) * 0.18;
      const t = clamp((amount * 1.55 - start) / 0.4, 0, 1);
      const absent = hidden.has(n) || page.lost.has(k);
      if (t >= 1 && !absent) return mesh.setMatrixAt(k, spots3d[n]);
      const swing = (1 - overshoot(t)) * 1.75;
      const size = absent ? 0 : Math.min(1, t * 5);
      body.position.set(
        x,
        y + (h / 2) * (1 - Math.cos(swing)),
        z - 0.006 - Math.abs(Math.sin(swing)) * (h / 2) - (1 - t) * 0.5
      );
      body.rotation.set(-swing, Math.PI, (dice(n) - 0.5) * (0.035 + (1 - t) * 1.6));
      body.scale.set(Math.max(1e-5, w * size), Math.max(1e-5, h * size), 1);
      body.updateMatrix();
      mesh.setMatrixAt(k, body.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.boundingSphere = null;
    mesh.visible = amount > 0;
    page.drawn = amount;
  };

  const load = async (page: Page, arrived: (mesh: THREE.InstancedMesh) => Promise<void>) => {
    const pictures = await Promise.all(
      page.items.map(({ i, h }) =>
        i === sign
          ? null
          : fetchPicture(source(photos[i].src, h > 0.3 ? 'small' : '360x360'), signal).catch(
              () => null
            )
      )
    );
    if (signal.aborted) return;
    pictures.forEach((picture, k) => {
      if (!picture && page.items[k].i !== sign) page.lost.add(k);
    });
    const reach = mobile ? 0.62 : 1;
    const cells = page.items.map(({ i, w, h }, k) => {
      const height = Math.round(clamp(h * 1150, 170, 460) * reach);
      const width = Math.round((height * w) / h);
      const picture = pictures[k];
      return {
        width,
        height,
        draw(pen: Pen) {
          if (i === sign) return signCard(pen, width, height, String(photos.length), caption);
          pen.fillStyle = white;
          pen.fillRect(0, 0, width, height);
          const edge = (height / (1 + rim * 2.6)) * rim;
          if (picture) pen.drawImage(picture, edge, edge, width - edge * 2, height - edge * 2.6);
        }
      };
    });
    const { map, rects } = await atlas(cells, mobile ? 1024 : 2048, pause);
    pictures.forEach((picture) => picture?.close());
    if (signal.aborted) return map.dispose();
    const mesh = printed(map, rects);
    mesh.userData.first = page.from;
    page.mesh = mesh;
    page.sheet = { image: map.image as HTMLCanvasElement, rects };
    lay(page);
    await arrived(mesh);
    group.add(mesh);
  };

  let asked = false;
  return {
    group,
    load(arrived: (mesh: THREE.InstancedMesh) => Promise<void>) {
      if (asked) return;
      asked = true;
      const waiting = [...pages];
      const next = async (): Promise<void> => {
        const page = waiting.shift();
        if (!page || signal.aborted) return;
        await load(page, arrived).catch((error: unknown) => {
          page.failed = true;
          if (!signal.aborted) console.error('Photos did not load', error);
        });
        return next();
      };
      void Promise.all([next(), next(), next()]);
    },
    get complete() {
      return pages.every(({ mesh, failed, amount }) => failed || (mesh && amount >= 1));
    },
    update(on: boolean, delta: number, reduced: boolean) {
      let moved = false;
      for (const page of pages) {
        if (!page.mesh) continue;
        page.amount = reduced ? Number(on) : toward(page.amount, on, delta, 2.2);
        if (page.amount === page.drawn) continue;
        lay(page);
        moved = true;
      }
      return moved;
    },
    find(ray: THREE.Raycaster) {
      const meshes = pages.flatMap(({ mesh, amount }) => (mesh && amount > 0.9 ? [mesh] : []));
      const [hit] = ray.intersectObjects(meshes, false);
      return hit ? hit.object.userData.first + hit.instanceId! : -1;
    },
    isSign: (n: number) => spots[n].i === sign,
    take(n: number, sharper: () => void): Card {
      const { name, event, date, url, src, ratio } = photos[spots[n].i];
      const page = pages[Math.floor(n / perPage)];
      const width = ratio > 1.1 ? 1300 : 900;
      const edge = width * 0.045;
      const inner = width - edge * 2;
      const tall = Math.round(inner / ratio);
      const height = Math.round(tall + edge + 250);
      const words = (pen: Pen) => {
        pen.fillStyle = white;
        pen.fillRect(0, 0, width, height);
        pen.fillStyle = ink;
        let y = tall + edge + 72;
        face(pen, 52, 800, 0.02);
        pen.fillText(name, edge, y, inner * 0.72);
        face(pen, 30, 700);
        pen.textAlign = 'right';
        pen.fillText(date.replaceAll('-', '.'), width - edge, y);
        pen.textAlign = 'left';
        for (const line of wrap(pen, event, inner, 2)) pen.fillText(line, edge, (y += 44), inner);
        const link = pen.measureText(onX).width;
        pen.fillText(onX, edge, height - 34);
        pen.fillRect(edge, height - 27, link, 3);
        const { image, rects } = page.sheet!;
        const [u0, v0, u1, v1] = rects[n % perPage];
        const [w, h] = [(u1 - u0) * image.width, (v1 - v0) * image.height];
        const frame = (h / (1 + rim * 2.6)) * rim;
        const at = [u0 * image.width + frame, (1 - v1) * image.height + frame] as const;
        pen.drawImage(image, ...at, w - frame * 2, h - frame * 2.6, edge, edge, inner, tall);
      };
      const map = sheet(width, height, words);
      void fetchPicture(source(src, 'medium'), signal)
        .then((picture) => {
          const pen = (map.image as HTMLCanvasElement).getContext('2d')!;
          pen.drawImage(picture, edge, edge, inner, tall);
          picture.close();
          map.needsUpdate = true;
          sharper();
        })
        .catch(() => undefined);
      return {
        key: `photo-${n}`,
        map,
        width,
        height,
        thick: 0.004,
        from: spots3d[n].clone(),
        href: url,
        away: true,
        hide(on) {
          if (on) hidden.add(n);
          else hidden.delete(n);
          lay(page);
        }
      };
    }
  };
};
export type PhotoWall = Awaited<ReturnType<typeof photoWall>>;
