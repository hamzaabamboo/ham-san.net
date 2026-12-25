import * as THREE from 'three';
import type { RoomJob, RoomNote } from '~/utils/room-things';
import { pause } from '../parts';
import {
  atlas,
  blue,
  cream,
  dice,
  face,
  fitted,
  ink,
  plain,
  sheet,
  wrap,
  orange,
  type Card,
  type Pen
} from './paper';

const covers = [
  '#ff8fb8',
  '#8ecbf2',
  '#7fe0c8',
  '#c3a6ff',
  '#ffd84d',
  '#fff4e2',
  '#ff6f61',
  '#3d6fe0',
  '#1f7a5c',
  '#2b2338'
];
const dark = new Set(['#3d6fe0', '#1f7a5c', '#2b2338']);
const row = { from: -1.632, to: -0.972, y: 1.087, front: 2.93, deep: 0.2, tall: 0.292 };

export type ShelfWords = { shelf: string; note: string; job: string; present: string };
type Volume = { title: string; year: string; colour: string; note?: RoomNote; job?: RoomJob };

const clearRow = (room: THREE.Object3D) => {
  const shelf = room.getObjectByName('Books');
  if (!(shelf instanceof THREE.Mesh) || !shelf.geometry.index) return;
  const { index, attributes } = shelf.geometry;
  const perBook = 36;
  const centre = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const kept: number[] = [];
  for (let i = 0; i < index.count; i += perBook) {
    centre.setScalar(0);
    for (let k = 0; k < perBook; k++)
      centre.add(corner.fromBufferAttribute(attributes.position, index.getX(i + k)));
    centre.divideScalar(perBook);
    const { x, y, z } = centre;
    if (x > 2.8 && y > 1.09 && y < 1.375 && z > -1.66 && z < -0.95) continue;
    for (let k = 0; k < perBook; k++) kept.push(index.getX(i + k));
  }
  shelf.geometry.setIndex(kept);
};

const spineFace = (pen: Pen, { title, year, colour }: Volume, w: number, h: number) => {
  pen.fillStyle = colour;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = dark.has(colour) ? cream : ink;
  pen.translate(w / 2, 0);
  pen.rotate(Math.PI / 2);
  pen.textBaseline = 'middle';
  face(pen, w * 0.58, 800, 0.02);
  pen.fillText(wrap(pen, title, h * 0.82, 1)[0] ?? '', w * 0.4, 2);
  pen.textAlign = 'right';
  face(pen, w * 0.42, 700);
  pen.fillText(year, h - w * 0.36, 2);
};

const coverFace = (
  pen: Pen,
  { title, colour, note, job }: Volume,
  words: ShelfWords,
  w: number,
  h: number
) => {
  const edge = w * 0.075;
  const inner = w - edge * 2;
  pen.fillStyle = colour;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = dark.has(colour) ? cream : ink;
  const heading = job ? job.role : title;
  const { rows, size, step } = fitted(pen, heading, {
    width: inner,
    height: h * (note?.text ? 0.42 : 0.6),
    from: w * 0.135,
    to: w * 0.055,
    tight: 0.03,
    leading: 1.12
  });
  rows.forEach((line, k) => pen.fillText(line, edge, edge + size + k * step));
  let y = edge + rows.length * step + size * 0.5;
  if (job) {
    face(pen, w * 0.062, 700);
    pen.fillText(job.place, edge, (y += w * 0.09), inner);
    const years = job.to === job.from ? job.from : `${job.from}–${job.to ?? words.present}`;
    pen.fillText(years, edge, (y += w * 0.08), inner);
  }
  const link = job ? words.job : words.note;
  if (note?.text) {
    face(pen, w * 0.04, 500);
    const leading = w * 0.063;
    const space = Math.floor((h - edge * 2.6 - y) / leading);
    wrap(pen, note.text, inner, Math.max(1, space)).forEach((line) =>
      pen.fillText(line, edge, (y += leading))
    );
  }
  face(pen, w * 0.042, 700);
  pen.fillText(link, edge, h - edge);
  pen.fillRect(edge, h - edge + w * 0.012, pen.measureText(link).width, w * 0.005);
  if (!note) return;
  pen.textAlign = 'right';
  pen.fillText(note.date.replaceAll('-', '.'), w - edge, h - edge);
};

export const noteShelf = async (
  notes: RoomNote[],
  jobs: RoomJob[],
  words: ShelfWords,
  locale: string,
  room: THREE.Object3D
) => {
  const volumes: Volume[] = [
    ...jobs.map((job) => ({ title: job.place, year: job.from, colour: orange, job })),
    ...notes.map((note, i) => ({
      title: note.title,
      year: note.date.slice(0, 4),
      colour: covers[Math.floor(dice(i + 7) * covers.length)],
      note
    }))
  ];
  const pitch = Math.min(0.03, (row.to - row.from) / volumes.length);
  const { map, rects } = await atlas(
    volumes.map((volume) => ({
      width: 64,
      height: 1000,
      draw: (pen: Pen) => spineFace(pen, volume, 64, 1000)
    })),
    2112,
    pause
  );
  const spine = new THREE.MeshStandardMaterial({ map, roughness: 0.5 });
  const leaves = new THREE.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.9 });
  const boards = new Map(
    [...covers, orange].map((colour) => [
      colour,
      new THREE.MeshStandardMaterial({ color: colour, roughness: 0.6 })
    ])
  );
  const group = new THREE.Group();
  group.name = 'Note shelf';
  group.userData.roomTarget = 'notes';
  const books = volumes.map(({ colour }, i) => {
    const tall = row.tall - dice(i) * 0.03;
    const geometry = new THREE.BoxGeometry(row.deep, tall, pitch - 0.0012);
    const { uv } = geometry.attributes;
    const [u0, v0, u1, v1] = rects[i];
    for (let v = 4; v < 8; v++)
      uv.setXY(v, u0 + (u1 - u0) * uv.getX(v), v0 + (v1 - v0) * uv.getY(v));
    const board = boards.get(colour)!;
    const mesh = new THREE.Mesh(geometry, [leaves, spine, leaves, leaves, board, board]);
    mesh.position.set(row.front + row.deep / 2, row.y + tall / 2, row.from + pitch * (i + 0.5));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = 'Note';
    group.add(mesh);
    return { mesh, home: mesh.position.x, out: 0 };
  });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.034).rotateY(-Math.PI / 2),
    plain(
      sheet(1200, 170, (pen) => {
        pen.fillStyle = blue;
        pen.fillRect(0, 0, 1200, 170);
        pen.fillStyle = cream;
        face(pen, 108, 800, 0.025);
        const text = words.shelf
          .replace('{notes}', String(notes.length))
          .replace('{jobs}', String(jobs.length));
        pen.fillText(text, 36, 122, 1130);
      })
    )
  );
  label.name = 'Shelf label';
  label.position.set(2.904, 1.067, row.from + 0.12);
  group.add(label);
  return {
    group,
    fit: () => clearRow(room),
    update(open: number, over: number, delta: number, reduced: boolean, far = 0.075) {
      let moved = false;
      books.forEach((book, i) => {
        const near = Math.max(0, 1 - Math.abs(open * books.length * 1.25 - i - 3) / 4);
        const wave = reduced ? 0 : Math.max(0, Math.sin(open * Math.PI)) * near * 0.7;
        const goal = i === over ? 1 : wave;
        const next = reduced ? goal : book.out + (goal - book.out) * (1 - Math.exp(-13 * delta));
        if (Math.abs(next - book.out) > 0.0005) moved = true;
        book.out = next;
        book.mesh.position.x = book.home - next * (i === over ? 0.075 : far);
        book.mesh.rotation.z = far > 0.1 && i !== over ? next * 0.16 : 0;
      });
      return moved;
    },
    onSign: (ray: THREE.Raycaster) => ray.intersectObject(label, false).length > 0,
    find(ray: THREE.Raycaster) {
      const [hit] = ray.intersectObjects(
        books.map(({ mesh }) => mesh),
        false
      );
      return hit ? books.findIndex(({ mesh }) => mesh === hit.object) : -1;
    },
    take(i: number): Card {
      const { mesh } = books[i];
      const volume = volumes[i];
      const [width, height] = [1000, 1400];
      return {
        key: `note-${i}`,
        map: sheet(width, height, (pen) => coverFace(pen, volume, words, width, height)),
        width,
        height,
        thick: 0.03,
        from: new THREE.Matrix4().compose(
          mesh.position.clone().add(new THREE.Vector3(-0.1, 0, 0)),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)),
          new THREE.Vector3(pitch, row.tall, 1)
        ),
        href: volume.note ? `/${locale}/notes/${volume.note.id}` : `/${locale}/about`,
        away: false,
        hide: (on) => {
          mesh.visible = !on;
        }
      };
    }
  };
};
export type NoteShelf = Awaited<ReturnType<typeof noteShelf>>;
