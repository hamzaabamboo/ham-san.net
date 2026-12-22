import * as THREE from 'three';
import type { Parts } from './parts';
import { slab, tile } from './sculpt';

const unit = 0.0235;
const low = 0.9545;
const high = low - unit * 36;
const [back, front] = [-1.5765, -1.3795];
const [foot, deck] = [0.737, 0.805];
const [left, right] = [1.0625, 0.0975];
const fall = -1.5315;
const lean = [0.13, -0.13, 0, 0.16, 0, -0.16];

const shade = (color: number, roughness: number) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const shell = () => {
  const plan = new THREE.Shape(
    [
      [back, left],
      [front, left],
      [front, low + 0.0008],
      [fall, low + 0.0008],
      [fall, high - 0.0008],
      [front, high - 0.0008],
      [front, right],
      [back, right]
    ].map(([x, z]) => new THREE.Vector2(x, -z))
  );
  return slab(plan, deck - foot, 0.0022, 3).rotateX(-Math.PI / 2);
};

const ebonyKey = () => {
  const [length, height] = [0.094, 0.0165];
  const side = new THREE.Shape(
    [
      [0, 0],
      [length, 0],
      [length - 0.011, height - 0.0015],
      [length - 0.0145, height],
      [0, height]
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const geometry = slab(side, 0.0122, 0.0009, 3);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++)
    position.setZ(
      i,
      position.getZ(i) * (1 - 0.24 * THREE.MathUtils.clamp(position.getY(i) / height, 0, 1))
    );
  geometry.computeVertexNormals();
  return geometry;
};

const controls = (instrument: Parts) => {
  const spot = (across: number, deep: number, y = deck): [number, number, number] => [
    front + (back - front) * deep,
    y,
    left + (low - left) * across
  ];
  const slot = shade(0x050506, 0.9);
  const rubber = shade(0x34363a, 0.6);
  const button = shade(0x4a4d52, 0.55);
  const white = shade(0xe8eaec, 0.6);
  const blue = shade(0x3f7fc4, 0.6);
  for (const across of [0.3, 0.7]) {
    const [x, y, z] = spot(across, 0.27);
    instrument.mesh(slab(tile(0.042, 0.018, 0.004), 0.001, 0.0002).rotateX(-Math.PI / 2), slot, [
      x,
      y + 0.0002,
      z
    ]);
    instrument.drum(rubber, [x, y - 0.0115, z], 0.0185, 0.0125, 'z', 56);
    for (const turn of [-0.5, -0.25, 0, 0.25, 0.5])
      instrument.box(
        turn ? rubber : button,
        [x + Math.sin(turn) * 0.0186, y - 0.0115 + Math.cos(turn) * 0.0186, z],
        [0.0014, 0.0014, 0.0115],
        0.0005
      );
  }
  for (let i = 0; i < 4; i++)
    instrument.box(
      button,
      spot(0.2 + i * 0.19, 0.53, deck + 0.001),
      [0.0075, 0.004, 0.013],
      0.0018,
      3
    );
  for (let row = 0; row < 4; row++)
    for (const deep of [0.65, 0.75]) {
      const [x, y, z] = spot(0.2 + row * 0.19, deep);
      if (row || deep < 0.7) instrument.drum(white, [x, y + 0.0006, z], 0.0021, 0.0016, 'y', 16);
      instrument.box(blue, [x - 0.0065, y + 0.0002, z], [0.0016, 0.0006, 0.009]);
    }
  instrument.box(white, spot(0.2, 0.75, deck + 0.001), [0.007, 0.004, 0.012], 0.0018, 3);
  instrument.box(button, spot(0.62, 0.89, deck + 0.001), [0.006, 0.004, 0.012], 0.0018, 3);
  const [x, y, z] = spot(0.24, 0.885);
  instrument.drum(rubber, [x, y + 0.001, z], 0.0118, 0.002, 'y', 40);
  instrument.mesh(new THREE.CylinderGeometry(0.0088, 0.0102, 0.014, 40), rubber, [x, y + 0.009, z]);
  instrument.box(white, [x + 0.005, y + 0.0162, z], [0.0065, 0.0006, 0.0012]);
};

const stand = (instrument: Parts) => {
  for (const side of [-1, 1]) {
    const x = -1.48 + 0.03 * side;
    const z = 0.58 + side * 0.39;
    instrument.rod('steel', [x, 0.03, 0.2], [x, 0.715, 0.96], 0.014, 20);
    instrument.rod('steel', [x, 0.03, 0.96], [x, 0.715, 0.2], 0.014, 20);
    instrument.rod('steel', [-1.65, 0.024, z], [-1.306, 0.024, z], 0.015, 20);
    instrument.rod('steel', [-1.6, 0.722, z], [-1.356, 0.722, z], 0.015, 20);
  }
  instrument.drum('steel', [-1.48, 0.372, 0.58], 0.03, 0.09, 'x', 32);
};

export const piano = (room: Parts) => {
  const instrument = room.group('Piano', 'piano');
  const black = shade(0x1b1c1e, 0.55);
  instrument.mesh(shell(), black, [0, (foot + deck) / 2, 0]);
  instrument.box(
    black,
    [(back + front) / 2 - 0.002, 0.756, (left + right) / 2],
    [front - back - 0.004, 0.038, left - right - 0.004],
    0.003,
    3
  );
  const reach = front - fall - 0.001;
  const ivoryShape = instrument.box(
    'porcelain',
    [0, 0, 0],
    [reach, 0.02, unit - 0.0012],
    0.0016,
    3
  );
  ivoryShape.removeFromParent();
  const ivory = ivoryShape.geometry;
  const ebony = ebonyKey();
  const satin = shade(0x131315, 0.38);
  const ink = shade(0x8d9196, 0.7);
  let count = 0;
  for (let i = 0; i < 36; i++) {
    const z = low - (i + 0.5) * unit;
    instrument.mesh(ivory, 'porcelain', [front - reach / 2, 0.787, z]).name =
      `Keyboard white key ${String(i + 1).padStart(2, '0')}`;
    if (i % 2 === 0)
      instrument.box(ink, [fall - 0.008, deck + 0.0001, z], [0.0035, 0.0004, 0.0014]);
    if (i === 35 || [2, 6].includes(i % 7)) continue;
    instrument.mesh(ebony, satin, [fall + 0.0005, 0.7935, z + unit * (lean[i % 7] - 0.5)]).name =
      `Keyboard black key ${String(++count).padStart(2, '0')}`;
  }
  controls(instrument);
  stand(instrument);
};
