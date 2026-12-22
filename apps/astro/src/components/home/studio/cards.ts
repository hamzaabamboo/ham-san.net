import * as THREE from 'three';
import { mergeGeometries as fuse } from 'three/addons/utils/BufferGeometryUtils.js';
import { type Parts } from './parts';
import { slab } from './sculpt';
import { fill, finish, origin, type Pen, print, range, rounded, tableTop } from './toy-kit';

const cardStock = (height: number) => {
  const stock = slab(rounded(0.0315, 0.044, 0.0035), height, 0).rotateX(-Math.PI / 2);
  const { position, normal, uv } = stock.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) / 0.063 + 0.5, 0.5 - position.getZ(i) / 0.088);
  const corners = range(uv.count, (i) => i);
  return [1, -1, 0].map((side) =>
    stock.clone().setIndex(corners.filter((i) => Math.round(normal.getY(i)) === side))
  );
};

const suits = [
  'M16 3L27 16A6 6 0 0 1 17 21L20 29H12L15 21A6 6 0 0 1 5 16Z',
  'M16 28L5 15A6.5 6.5 0 0 1 16 8A6.5 6.5 0 0 1 27 15Z',
  'M12 12A6 6 0 1 1 20 12A6 6 0 1 1 18 21L20 29H12L14 21A6 6 0 1 1 12 12Z',
  'M16 3L26 16L16 29L6 16Z'
];
const pipRows = [[3], [0, 6], [0, 3, 6], [], [3], [], [1.5], [1.5, 4.5], [3], [1, 5]];

const pip = (pen: Pen, suit: number, x: number, y: number, size: number, turn = 1) => {
  const scale = (size / 32) * turn;
  pen.setTransform(scale, 0, 0, scale, x - 16 * scale, y - 16 * scale);
  pen.fill(new Path2D(suits[suit]));
};

const drawFaces = (pen: Pen) => {
  fill(pen, '#fbfaf6', 0, 0, 1024, 1074);
  for (let card = 0; card < 12; card++) {
    const [left, top] = [(card % 4) * 256, Math.floor(card / 4) * 358];
    const count = 10 - (card % 10);
    const mark = (x: number, row: number, size = 52) =>
      pip(pen, card % 4, left + x, top + 61 + row * 39.4, size, row > 3 ? -1 : 1);
    pen.fillStyle = card % 2 ? '#c3202f' : '#17181c';
    const side = count < 4 ? 0 : count < 6 ? 2 : count < 9 ? 3 : 4;
    for (let i = 0; i < side; i++) [80, 176].forEach((x) => mark(x, (i * 6) / (side - 1)));
    pipRows[count - 1].forEach((row) => mark(128, row, count === 1 ? 104 : 52));
    mark(24, -0.8, 32);
    mark(232, 6.8, 32);
  }
};

const drawBack = (pen: Pen) => {
  fill(pen, '#f7f5ef', 0, 0, 256, 358);
  fill(pen, '#1c2f5c', 14, 14, 228, 330);
  pen.fillStyle = '#b9c6e4';
  for (let i = 0; i < 209; i++)
    pip(pen, 3, 29 + (i % 11) * 19.8, 29 + Math.floor(i / 11) * 16.67, i % 2 ? 20 : 11);
};

export const cards = (room: Parts) => {
  const looks = [
    finish({
      name: 'Card face suits',
      map: print(1024, 1074, drawFaces),
      color: 0xece4d3,
      roughness: 0.45
    }),
    finish({ name: 'Card back print', map: print(256, 358, drawBack), roughness: 0.45 }),
    finish({ name: 'Card edge unprinted paper', color: 0xefebe0, roughness: 0.8 })
  ];
  const group = room.group('Cardistry', 'cardistry');
  const spread = range(12, (i) => {
    const parts = cardStock(0.0003);
    const { uv } = parts[0].attributes;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, (uv.getX(k) + (i % 4)) / 4, (uv.getY(k) + 2 - Math.floor(i / 4)) / 3);
    const dx = (i - 5.5) * 0.011;
    return parts.map((part) => {
      part.translate(-0.0315, 0, 0).rotateZ(i ? -0.034 : 0);
      return part.rotateY(dx * -1.64).translate(dx + 0.0315, 0, dx * dx * 0.82);
    });
  });
  const deck = range(14, (i) => {
    const [top, , edge] = cardStock(0.0008);
    const turn = 0.08 + Math.sin(i * 2.7) * 0.014;
    return [top, edge].map((part) => part.rotateY(turn).translate(0, i * 0.0008 + 0.0001, 0));
  });
  const lay = (name: string, x: number, z: number, stacks: THREE.BufferGeometry[][], from = 0) => {
    const node = group.group(name);
    node.root.position.set(x, tableTop + 0.0005, z);
    stacks[0].forEach((_, role) =>
      node.mesh(fuse(stacks.map((stack) => stack[role])), looks[role + from], origin)
    );
  };
  lay('Skill toy card spread', 1.79, -0.522, spread);
  lay('Skill toy cardistry deck', 1.752, -0.652, deck, 1);
};
