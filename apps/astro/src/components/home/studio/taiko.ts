import * as THREE from 'three';
import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { lathe, surface } from './sculpt';

const face = 0.102;
const seams = [0.152, 0.074, -0.098];
const outline: [number, number][] = [
  [0.156, face],
  [0.155, 0.118],
  [0.143, 0.136],
  [0.121, 0.147],
  [0.098, 0.15],
  [0.074, 0.151],
  [0.03, 0.155],
  [-0.02, 0.156],
  [-0.064, 0.152],
  [-0.098, 0.146],
  [-0.12, 0.139],
  [-0.138, 0.121],
  [-0.148, 0.092],
  [-0.152, 0.05],
  [-0.153, 0]
];
const aqua = 0x62cbc8;
const cotton = 0xf8f3e9;

const curve = new THREE.CatmullRomCurve3(
  outline.map(([z, r]) => new THREE.Vector3(z, r, 0)),
  false,
  'centripetal'
);
const dent = (angle: number, z: number) => {
  let depth = 0.0017 * Math.sin(3 * angle + z * 19) + 0.0012 * Math.sin(5 * angle - z * 33 + 1.2);
  for (const seam of seams) {
    const away = Math.abs(z - seam);
    depth += 0.0013 * Math.sin(27 * angle + 2 * Math.sin(3 * angle)) * Math.exp(-away / 0.013);
    depth -= 0.0036 * Math.exp(-((away / 0.0032) ** 2));
  }
  return depth;
};
const skin = (from: number, to: number, rows: number) =>
  surface(72, rows, (u, v): Point => {
    const { x: z, y: r } = curve.getPoint((from + (to - from) * v) / (outline.length - 1));
    const angle = u * Math.PI * 2;
    const wide = Math.max(0.0001, r + (r > 0.02 ? dent(angle, z) : 0));
    return [Math.cos(angle) * wide, Math.sin(angle) * wide, z];
  });

const drawFace = () => {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d')!;
  const [half, unit] = [size / 2, size * 0.49];
  pen.fillStyle = '#ee7845';
  pen.fillRect(0, 0, size, size);
  let seed = 5;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) {
    pen.fillStyle = next() > 0.5 ? 'rgb(255 214 180 / .09)' : 'rgb(130 34 4 / .07)';
    pen.fillRect(next() * size, next() * size, 1 + next() * 2, 2 + next() * 5);
  }
  const rim = pen.createRadialGradient(half, half, unit * 0.86, half, half, unit);
  rim.addColorStop(0, 'rgb(120 34 4 / 0)');
  rim.addColorStop(1, 'rgb(120 34 4 / .42)');
  pen.fillStyle = rim;
  pen.fillRect(0, 0, size, size);
  pen.translate(half, half);
  pen.scale(unit, -unit);
  pen.lineCap = pen.lineJoin = 'round';

  const lips = () => {
    pen.moveTo(-0.23, -0.43);
    pen.bezierCurveTo(-0.11, -0.41, -0.02, -0.34, 0, -0.2);
    pen.bezierCurveTo(0.02, -0.34, 0.11, -0.41, 0.23, -0.43);
  };
  pen.beginPath();
  lips();
  pen.bezierCurveTo(0.23, -0.7, 0.13, -0.88, 0, -0.88);
  pen.bezierCurveTo(-0.13, -0.88, -0.23, -0.7, -0.23, -0.43);
  pen.fillStyle = '#d3221f';
  pen.fill();
  pen.lineWidth = 0.038;
  pen.strokeStyle = '#19120f';
  pen.stroke();
  pen.beginPath();
  pen.moveTo(-0.44, -0.24);
  pen.bezierCurveTo(-0.41, -0.39, -0.32, -0.45, -0.23, -0.43);
  lips();
  pen.bezierCurveTo(0.32, -0.45, 0.41, -0.39, 0.44, -0.24);
  pen.stroke();

  for (const side of [-1, 1]) {
    pen.save();
    pen.beginPath();
    pen.ellipse(side * 0.55, 0.15, 0.185, 0.25, 0, 0, Math.PI * 2);
    pen.fillStyle = '#19120f';
    pen.fill();
    pen.clip();
    pen.strokeStyle = 'rgb(255 236 214 / .08)';
    pen.lineWidth = 0.006;
    pen.beginPath();
    for (let y = -0.2; y < 0.5; y += 0.022) {
      pen.moveTo(side * 0.55 - 0.2, y);
      pen.lineTo(side * 0.55 + 0.2, y + 0.05);
    }
    pen.stroke();
    pen.restore();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

export const taiko = (room: Parts) => {
  const plush = room.group('Taiko plush', 'nesoberi');
  plush.root.position.set(2.99, 0, 0.955);
  plush.root.rotation.y = -1.16;
  const middle = 0.221;
  const white = matte(cotton, 0.95);

  const dome = surface(64, 9, (u, v): Point => {
    const r = face * v;
    const angle = u * Math.PI * 2;
    return [
      Math.cos(angle) * Math.max(0.0001, r),
      Math.sin(angle) * Math.max(0.0001, r),
      0.1555 + 0.019 * (1 - (r / face) ** 2.2)
    ];
  });
  const { position, uv } = dome.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5 + position.getX(i) / face / 2.04, 0.5 + position.getY(i) / face / 2.04);
  const centre: Point = [0, middle, 0];
  plush.mesh(dome, new THREE.MeshStandardMaterial({ map: drawFace(), roughness: 0.94 }), centre);
  plush.mesh(skin(0, 5, 22), white, centre);
  plush.mesh(skin(5, 9, 20), matte(aqua, 0.95), centre);
  plush.mesh(skin(9, 14, 16), white, centre);

  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const limb = plush.mesh(
        lathe(
          [
            [0, 0],
            [0.016, 0.0022],
            [0.029, 0.0105],
            [0.0365, 0.026],
            [0.0365, 0.043],
            [0.031, 0.059],
            [0.024, 0.076],
            [0.0215, 0.096],
            [0.023, 0.121],
            [0.026, 0.142]
          ],
          26
        ).translate(0, -0.128, 0),
        white,
        [side * 0.088, middle - 0.1, end > 0 ? 0.094 : -0.09]
      );
      limb.rotation.set(end * -0.1, 0, side * 0.2);
    }
};
