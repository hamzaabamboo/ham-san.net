import * as THREE from 'three';
import designs from '../../../assets/cards/cards.json';
import type { Parts } from './parts';
import { slab, tile } from './sculpt';

export const cardDesigns = designs;
export const cardSize = { width: 0.091, height: 0.055, thick: 0.0009 };
const [columns, rows] = [4, Math.ceil((designs.length * 2) / 4)];
const backOfFirst = designs.length;
const { width, height, thick } = cardSize;
const deskTop = 0.7203;
const pivot = { x: -1.035, z: -0.198, reach: 0.128 };
const spread = 0.118;

const inCell = (cell: number, u: number, v: number): [number, number] => [
  ((cell % columns) + 0.004 + u * 0.992) / columns,
  (rows - 1 - Math.floor(cell / columns) + 0.006 + v * 0.988) / rows
];

const stock = () => {
  const card = slab(tile(width, height, 0.0007), thick, 0);
  const { position, normal, uv } = card.attributes;
  const sides: number[][] = [[], [], []];
  for (let i = 0; i < uv.count; i++) {
    const side = Math.round(normal.getZ(i));
    const u = position.getX(i) / width;
    uv.setXY(i, 0.5 + (side < 0 ? -u : u), 0.5 + position.getY(i) / height);
    sides[side > 0 ? 0 : side < 0 ? 1 : 2].push(i);
  }
  return { card, sides };
};

export const heldCard = () => {
  const { card, sides } = stock();
  card.setIndex(sides.flat());
  let start = 0;
  sides.forEach(({ length }, side) => {
    card.addGroup(start, length, side);
    start += length;
  });
  return card;
};

const deskCard = (design: number) => {
  const { card, sides } = stock();
  const { uv } = card.attributes;
  const [front, back, edge] = sides;
  for (const i of front) uv.setXY(i, ...inCell(design, uv.getX(i), uv.getY(i)));
  for (const i of back) uv.setXY(i, ...inCell(design + backOfFirst, uv.getX(i), uv.getY(i)));
  for (const i of edge) uv.setXY(i, ...inCell(backOfFirst, 0.03, 0.96));
  return card;
};

export const cellOf = (map: THREE.Texture, cell: number) => {
  const part = map.clone();
  const upright = map.flipY;
  const below = (Math.floor(cell / columns) + 1) / rows;
  part.repeat.set(1 / columns, (upright ? 1 : -1) / rows);
  part.offset.set((cell % columns) / columns, upright ? 1 - below : below);
  part.needsUpdate = true;
  return part;
};

const sketch = () => {
  const [w, h] = [128, 78];
  const canvas = document.createElement('canvas');
  canvas.width = w * columns;
  canvas.height = h * rows;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  designs.forEach(({ colour, stripes }, design) => {
    [design, design + designs.length].forEach((cell, back) => {
      pen.save();
      pen.beginPath();
      pen.rect((cell % columns) * w, Math.floor(cell / columns) * h, w, h);
      pen.clip();
      pen.translate((cell % columns) * w, Math.floor(cell / columns) * h);
      pen.fillStyle = colour;
      if (!stripes.length) pen.fillRect(back ? w - 7 : 0, 0, 7, h);
      stripes.toReversed().forEach((stripe, i) => {
        const reach = [29, 22, 16, 10][i];
        pen.fillStyle = stripe;
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.lineTo(reach, 0);
        pen.lineTo(0, reach);
        pen.moveTo(w, h);
        pen.lineTo(w - reach, h);
        pen.lineTo(w, h - reach);
        pen.fill();
      });
      pen.fillStyle = '#2b2b30';
      if (back) pen.fillRect(48, 12, 30, 30);
      else pen.fillRect(16, 30, 34, 10);
      pen.fillStyle = '#8b8b90';
      for (const y of back ? [52, 60] : [10, 16, 48, 58, 65]) pen.fillRect(16, y, 56, 2);
      pen.restore();
    });
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

export const layNamecards = (desk: Parts) => {
  const pile = desk.group('Name cards', 'namecard');
  const look = new THREE.MeshStandardMaterial({ map: sketch(), roughness: 0.42 });
  const upright = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 1, 0)
    )
  );
  const up = new THREE.Vector3(0, 1, 0);
  designs.forEach(({ variant }, design) => {
    const layer = designs.length - 1 - design;
    const lean = (layer - (designs.length - 1) / 2) * spread;
    const card = pile.mesh(deskCard(design), look, [
      pivot.x - Math.cos(lean) * pivot.reach,
      deskTop + thick * (layer + 0.5),
      pivot.z - Math.sin(lean) * pivot.reach
    ]);
    card.name = `Namecard ${variant}`;
    card.quaternion.setFromAxisAngle(up, -lean).multiply(upright);
  });
};
