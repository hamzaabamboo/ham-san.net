import * as THREE from 'three';
import type { RoomPhoto } from '~/utils/room-things';
import {
  blue,
  clamp,
  cream,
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
import { arrange, type Print } from './album-page';

const leaves = 8;
const side = 0.32;
const cover = { wide: side * 1.03, tall: side * 1.05, thick: 0.005 };
const gap = 0.0012;
const bends = 14;
const turnTime = 0.75;
const paper = '#f7eddb';
export const albumAt = { x: 0.75, z: 1, side };
export const albumTurns = leaves + 1;

type Post = { photos: RoomPhoto[] };
type Face = {
  post?: Post;
  prints: Print[];
  map: THREE.Texture;
  look: THREE.MeshStandardMaterial;
  asked: boolean;
  ready: boolean;
  pictures: Map<number, ImageBitmap>;
  lifted: Set<number>;
};
type Leaf = {
  front: THREE.Mesh;
  back: THREE.Mesh;
  faces: [Face, Face];
  place: THREE.BufferAttribute;
  lean: THREE.BufferAttribute;
};
export type AlbumWords = { photos: string; all: string; onX: string };
export type AlbumHit = { sign: true } | { sign: false; face: Face; print: number; left: boolean };

const groupPosts = (photos: RoomPhoto[]) => {
  const posts: Post[] = [];
  for (const photo of photos) {
    const latest = posts.at(-1);
    if (latest?.photos[0].url === photo.url && latest.photos.length < 4) latest.photos.push(photo);
    else posts.push({ photos: [photo] });
  }
  return posts;
};

const varied = (posts: Post[], count: number) => {
  const seen = new Set<string>();
  const [first, rest]: Post[][] = [[], []];
  for (const post of posts) {
    const { name, event } = post.photos[0];
    const fresh = !seen.has(name) || !seen.has(event);
    (fresh ? first : rest).push(post);
    seen.add(name).add(event);
  }
  return [...first, ...rest].slice(0, count);
};

const source = (src: string, size: string) => `${src}?format=webp&name=${size}`;

const leafShape = (flip: boolean) => {
  const geometry = new THREE.BufferGeometry();
  const spots = (bends + 1) * 2;
  const uv = new Float32Array(spots * 2);
  const index: number[] = [];
  for (let i = 0; i <= bends; i++)
    for (let row = 0; row < 2; row++) {
      const across = i / bends;
      uv.set([flip ? 1 - across : across, row], (i * 2 + row) * 2);
      if (i < bends && !row) {
        const [a, b, c, d] = [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 3];
        index.push(a, c, b, b, c, d);
      }
    }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
};

export const photoAlbum = (
  photos: RoomPhoto[],
  { photos: caption, all, onX }: AlbumWords,
  small: boolean,
  signal: AbortSignal,
  changed: () => void
) => {
  const size = small ? 768 : 1024;
  const posts = varied(groupPosts(photos), leaves * 2);
  const group = new THREE.Group();
  group.name = 'Photo album';
  group.userData.roomTarget = 'photos';
  group.position.set(albumAt.x, 0.001, albumAt.z);
  let turned = false;

  const upright = (pen: Pen, draw: () => void) => {
    pen.save();
    if (turned) {
      pen.translate(0, size);
      pen.rotate(-Math.PI / 2);
    }
    draw();
    pen.restore();
  };
  const penOf = (map: THREE.Texture) => (map.image as HTMLCanvasElement).getContext('2d')!;
  const lit = (map: THREE.Texture, which: THREE.Side) =>
    new THREE.MeshStandardMaterial({
      map,
      side: which,
      roughness: 0.78,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.22
    });

  const paint = (page: Face) => {
    const pen = penOf(page.map);
    upright(pen, () => {
      pen.fillStyle = paper;
      pen.fillRect(0, 0, size, size);
      if (!page.post) return;
      page.prints.forEach(({ x, y, w, h, tilt }, i) => {
        const picture = page.pictures.get(i);
        pen.save();
        pen.translate((x + w / 2) * size, (y + h / 2) * size);
        pen.rotate(tilt);
        const [across, down] = [w * size, h * size];
        const rim = size * 0.011;
        if (page.lifted.has(i) || !picture) {
          pen.strokeStyle = 'rgb(23 19 10 / .16)';
          pen.lineWidth = size * 0.003;
          pen.strokeRect(-across / 2, -down / 2, across, down);
        } else {
          pen.shadowColor = 'rgb(40 24 8 / .38)';
          pen.shadowBlur = size * 0.014;
          pen.shadowOffsetY = size * 0.005;
          pen.fillStyle = white;
          pen.fillRect(-across / 2, -down / 2, across, down);
          pen.shadowColor = 'transparent';
          const ratio = page.post!.photos[i].ratio;
          const wide = Math.min(across - rim * 2, (down - rim * 2) * ratio);
          pen.drawImage(picture, -wide / 2, -wide / ratio / 2, wide, wide / ratio);
        }
        pen.restore();
      });
      const [{ name, event, date }] = page.post.photos;
      const [edge, inner] = [size * 0.07, size * 0.86];
      pen.fillStyle = ink;
      face(pen, size * 0.034, 800, 0.02);
      pen.fillText(name, edge, size * 0.885, inner * 0.7);
      face(pen, size * 0.026, 700);
      pen.textAlign = 'right';
      pen.fillText(date.replaceAll('-', '.'), size - edge, size * 0.885);
      pen.textAlign = 'left';
      face(pen, size * 0.026, 500);
      const [line] = wrap(pen, event, inner, 1);
      pen.fillText(line ?? '', edge, size * 0.93, inner);
    });
    page.map.needsUpdate = true;
    changed();
  };
  const blank = (post: Post | undefined, which: THREE.Side): Face => {
    const map = sheet(size, size, () => {});
    const page: Face = {
      post,
      prints: post ? arrange(post.photos.map(({ ratio }) => ratio)) : [],
      map,
      look: lit(map, which),
      asked: false,
      ready: false,
      pictures: new Map(),
      lifted: new Set()
    };
    return page;
  };
  const load = async (page: Face) => {
    if (page.asked) return;
    page.asked = true;
    paint(page);
    await Promise.all(
      (page.post?.photos ?? []).map(async ({ src }, i) => {
        const picture = await fetchPicture(source(src, 'small'), signal).catch(() => undefined);
        if (signal.aborted) return picture?.close();
        if (picture) page.pictures.set(i, picture);
      })
    );
    if (signal.aborted) return;
    page.ready = true;
    paint(page);
  };

  const pages = Array.from({ length: leaves }, (_, i): Leaf => {
    const faces: Leaf['faces'] = [
      blank(posts[i * 2], THREE.FrontSide),
      blank(posts[i * 2 + 1], THREE.BackSide)
    ];
    const place = new THREE.BufferAttribute(new Float32Array((bends + 1) * 6), 3);
    const lean = new THREE.BufferAttribute(new Float32Array((bends + 1) * 6), 3);
    const [front, back] = faces.map((page, which) => {
      const shape = leafShape(Boolean(which));
      shape.setAttribute('position', place);
      shape.setAttribute('normal', lean);
      const mesh = new THREE.Mesh(shape, page.look);
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.castShadow = !which;
      group.add(mesh);
      return mesh;
    });
    return { front, back, faces, place, lean };
  });

  const cloth = new THREE.MeshStandardMaterial({ color: blue, roughness: 0.85 });
  const block = new THREE.BoxGeometry(cover.wide, cover.thick, cover.tall).translate(
    cover.wide / 2,
    0,
    0
  );
  const art = sheet(size, size, () => {});
  const inside = sheet(size, size, () => {});
  const emboss = (map: THREE.Texture, big: string, small: string) => {
    const pen = penOf(map);
    upright(pen, () => {
      pen.fillStyle = blue;
      pen.fillRect(0, 0, size, size);
      pen.fillStyle = cream;
      face(pen, size * 0.34, 800, 0.055);
      if (big) pen.fillText(big, size * 0.08, size * 0.42, size * 0.84);
      face(pen, size * (big ? 0.105 : 0.15), 800, 0.03);
      wrap(pen, small, size * 0.84, 2).forEach((line, i) =>
        pen.fillText(line, size * 0.088, size * ((big ? 0.58 : 0.48) + i * 0.15), size * 0.84)
      );
    });
    map.needsUpdate = true;
  };
  const signs = () => {
    emboss(art, String(photos.length), caption);
    emboss(inside, '', all);
  };
  signs();
  const board = (top: THREE.Texture | undefined) => {
    const mesh = new THREE.Mesh(
      block,
      [0, 1, 2, 3, 4, 5].map((i) => (i === 2 && top ? lit(top, THREE.FrontSide) : cloth))
    );
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const [lid, base] = [board(art), board(inside)];
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.003, cover.tall), cloth);
  spine.position.y = 0.0016;
  spine.receiveShadow = true;
  group.add(spine);

  const bottom = cover.thick + 0.001;
  const edges = new THREE.MeshStandardMaterial({ color: 0xefe3cd, roughness: 0.95 });
  const [unread, read] = [1, -1].map((way) => {
    const pile = new THREE.Mesh(
      new THREE.BoxGeometry(side * 0.995, 1, side * 0.99).translate((way * side) / 2, 0.5, 0),
      edges
    );
    pile.position.y = bottom;
    pile.castShadow = pile.receiveShadow = true;
    group.add(pile);
    return pile;
  });

  const total = leaves + 2;
  const turns = Array.from({ length: total }, () => 0);
  let laid = '';

  const lay = (leaf: Leaf, i: number, t: number) => {
    const rest = THREE.MathUtils.lerp(
      bottom + (leaves - i) * gap,
      bottom + (i + 1) * gap,
      smootherstep(t, 0, 1)
    );
    let [x, y] = [0, rest];
    for (let k = 0; k <= bends; k++) {
      const u = k / bends;
      const angle = Math.PI * smootherstep(clamp(t * 1.32 - 0.32 * (1 - u), 0, 1), 0, 1);
      if (k) {
        x += (Math.cos(angle) * side) / bends;
        y += (Math.sin(angle) * side) / bends;
      }
      for (let row = 0; row < 2; row++) {
        leaf.place.setXYZ(k * 2 + row, x, y, side * (row ? -0.5 : 0.5));
        leaf.lean.setXYZ(k * 2 + row, -Math.sin(angle), Math.cos(angle), 0);
      }
    }
    leaf.place.needsUpdate = leaf.lean.needsUpdate = true;
  };
  const swing = (mesh: THREE.Mesh, t: number, from: number, to: number) => {
    const share = smootherstep(t, 0, 1);
    mesh.rotation.z = Math.PI * share;
    mesh.position.y = THREE.MathUtils.lerp(from, to, share) + Math.sin(Math.PI * share) * 0.002;
  };
  const settle = () => {
    pages.forEach((leaf, i) => lay(leaf, i, turns[i + 1]));
    const inside = turns.slice(1, -1);
    const waiting = inside.filter((t) => t === 0).length;
    const done = inside.filter((t) => t === 1).length;
    unread.scale.y = Math.max(0.0002, (waiting - 0.5) * gap);
    read.scale.y = Math.max(0.0002, (done - 0.5) * gap);
    unread.visible = turns[total - 1] === 0;
    read.visible = turns[0] === 1;
    const half = cover.thick / 2;
    swing(lid, turns[0], bottom + (leaves + 1) * gap + half, half);
    swing(base, turns[total - 1], half, bottom + (leaves + 1) * gap + half);
  };
  settle();

  const top = () => turns.filter((t) => t > 0.5).length;
  const near = () => {
    const open = top() - 1;
    return pages.filter((_, i) => i >= open - 1 && i <= open + 2);
  };
  const shown = () => {
    const open = top() - 1;
    return [pages[open - 1]?.faces[1], pages[open]?.faces[0]].filter((page) => !!page);
  };

  return {
    group,
    ask() {
      near().forEach((leaf) => leaf.faces.forEach((page) => void load(page)));
    },
    get ready() {
      return shown().every((page) => page.ready);
    },
    get moving() {
      return turns.some((t) => t > 0 && t < 1);
    },
    stand(landscape: boolean) {
      if (turned === !landscape && laid) return;
      turned = !landscape;
      laid = String(turned);
      group.rotation.y = Math.PI + (turned ? -Math.PI / 2 : 0);
      group.updateMatrixWorld(true);
      signs();
      pages.forEach((leaf) => leaf.faces.forEach((page) => page.asked && paint(page)));
    },
    update(goal: number, delta: number, reduced: boolean) {
      let moved = false;
      for (let i = 0; i < total; i++) {
        const on = i < goal;
        if (turns[i] === Number(on)) continue;
        const before = on ? turns[i - 1] : 1 - (turns[i + 1] ?? 0);
        if (!reduced && before !== undefined && before < 0.22) continue;
        turns[i] = reduced ? Number(on) : clamp(turns[i] + (on ? delta : -delta) / turnTime, 0, 1);
        moved = true;
      }
      if (moved) settle();
      return moved;
    },
    find(ray: THREE.Raycaster): AlbumHit | undefined {
      const open = top() - 1;
      if (open < 0) return ray.intersectObject(lid, false).length ? { sign: true } : undefined;
      if (open > leaves)
        return ray.intersectObject(base, false).length ? { sign: true } : undefined;
      for (const [leaf, which] of [
        [pages[open], 0],
        [pages[open - 1], 1]
      ] as const) {
        if (!leaf) continue;
        const [hit] = ray.intersectObject(which ? leaf.back : leaf.front, false);
        if (!hit?.uv) continue;
        const [px, py] = [hit.uv.x, 1 - hit.uv.y];
        const [x, y] = turned ? [1 - py, px] : [px, py];
        const page = leaf.faces[which];
        const print = page.prints.findIndex(
          (spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h
        );
        if (print >= 0 && page.pictures.has(print) && !page.lifted.has(print))
          return { sign: false, face: page, print, left: Boolean(which) };
        return;
      }
      return open === leaves && ray.intersectObject(base, false).length
        ? { sign: true }
        : undefined;
    },
    take(
      { face: page, print, left }: Extract<AlbumHit, { sign: false }>,
      sharper: () => void
    ): Card {
      const { name, event, date, url, src, ratio } = page.post!.photos[print];
      const { x, y, w, h, tilt } = page.prints[print];
      const width = ratio > 1.1 ? 1300 : 900;
      const edge = width * 0.045;
      const inner = width - edge * 2;
      const down = Math.round(inner / ratio);
      const height = Math.round(down + edge + 250);
      const map = sheet(width, height, (pen) => {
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
        const link = pen.measureText(onX).width;
        pen.fillText(onX, edge, height - 34);
        pen.fillRect(edge, height - 27, link, 3);
        pen.drawImage(page.pictures.get(print)!, edge, edge, inner, down);
      });
      void fetchPicture(source(src, 'medium'), signal)
        .then((picture) => {
          penOf(map).drawImage(picture, edge, edge, inner, down);
          picture.close();
          map.needsUpdate = true;
          sharper();
        })
        .catch(() => undefined);
      const [across, along] = [(x + w / 2 - (left ? 1 : 0)) * side, (y + h / 2 - 0.5) * side];
      const spot = turned
        ? new THREE.Vector3((y + h / 2 - (left ? 1 : 0)) * side, 0, (0.5 - x - w / 2) * side)
        : new THREE.Vector3(across, 0, along);
      spot.y = bottom + leaves * gap + 0.002;
      group.updateMatrixWorld(true);
      const from = group.matrixWorld
        .clone()
        .multiply(new THREE.Matrix4().makeTranslation(spot))
        .multiply(new THREE.Matrix4().makeRotationY((turned ? Math.PI / 2 : 0) - tilt))
        .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))
        .multiply(new THREE.Matrix4().makeScale(w * side, h * side, 1));
      return {
        key: url + print,
        map,
        width,
        height,
        thick: 0.004,
        from,
        href: url,
        away: true,
        hide(on) {
          if (on) page.lifted.add(print);
          else page.lifted.delete(print);
          paint(page);
        }
      };
    },
    dispose() {
      pages.forEach((leaf) =>
        leaf.faces.forEach((page) => page.pictures.forEach((picture) => picture.close()))
      );
    }
  };
};
export type PhotoAlbum = ReturnType<typeof photoAlbum>;
