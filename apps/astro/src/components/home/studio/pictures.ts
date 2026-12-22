import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Parts } from './parts';

type Region = [number, number, number, number];
type Bust = { hair: string; skin: string; dress: string; fringe?: boolean };

const regions = {
  concert: [0, 0, 512, 640],
  midnight: [512, 0, 512, 320],
  pillow: [512, 320, 384, 512],
  letter: [896, 576, 128, 104],
  booklet: [0, 640, 192, 276],
  signed: [384, 640, 128, 192],
  stage: [384, 832, 128, 192],
  polaroid: [512, 832, 128, 192],
  bouquet: [640, 832, 128, 192],
  idols: [768, 832, 256, 192],
  gingham: [896, 320, 128, 192],
  ticket: [896, 512, 128, 64]
} satisfies Record<string, Region>;

export type Picture = keyof typeof regions;

const bust = (
  paint: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  { hair, skin, dress, fringe = true }: Bust
) => {
  const blob = (colour: string, points: number[][]) => {
    paint.fillStyle = colour;
    paint.beginPath();
    paint.moveTo(x + points[0][0] * s, y + points[0][1] * s);
    for (const [ax, ay, bx, by, cx, cy] of points.slice(1))
      paint.bezierCurveTo(x + ax * s, y + ay * s, x + bx * s, y + by * s, x + cx * s, y + cy * s);
    paint.fill();
  };
  blob(hair, [
    [0, -1.12],
    [0.75, -1.15, 1.0, -0.6, 0.94, 0.1],
    [0.92, 0.6, 1.12, 0.9, 0.86, 1.3],
    [0.4, 1.45, -0.4, 1.45, -0.86, 1.3],
    [-1.12, 0.9, -0.92, 0.6, -0.94, 0.1],
    [-1.0, -0.6, -0.75, -1.15, 0, -1.12]
  ]);
  blob(skin, [
    [-0.24, 0.5],
    [-0.2, 0.9, -0.5, 1.02, -1.2, 1.24],
    [-1.6, 1.4, -1.7, 2, -1.75, 2.9],
    [-1, 2.9, 1, 2.9, 1.75, 2.9],
    [1.7, 2, 1.6, 1.4, 1.2, 1.24],
    [0.5, 1.02, 0.2, 0.9, 0.24, 0.5]
  ]);
  blob(dress, [
    [-0.95, 1.5],
    [-0.5, 1.75, 0.5, 1.75, 0.95, 1.5],
    [1.1, 2, 1.1, 2.4, 1.2, 3.1],
    [0.5, 3.1, -0.5, 3.1, -1.2, 3.1],
    [-1.1, 2.4, -1.1, 2, -0.95, 1.5]
  ]);
  blob(skin, [
    [0, -0.78],
    [0.62, -0.78, 0.68, -0.1, 0.56, 0.24],
    [0.42, 0.6, 0.18, 0.76, 0, 0.76],
    [-0.18, 0.76, -0.42, 0.6, -0.56, 0.24],
    [-0.68, -0.1, -0.62, -0.78, 0, -0.78]
  ]);
  if (s > 50) {
    paint.strokeStyle = '#6a3f3a';
    paint.lineWidth = s * 0.035;
    paint.lineCap = 'round';
    for (const side of [-1, 1]) {
      paint.beginPath();
      paint.arc(x + side * 0.27 * s, y + 0.06 * s, 0.12 * s, Math.PI * 1.15, Math.PI * 1.85);
      paint.stroke();
    }
    paint.beginPath();
    paint.arc(x, y + 0.36 * s, 0.11 * s, Math.PI * 0.2, Math.PI * 0.8);
    paint.stroke();
    paint.fillStyle = 'rgba(232, 120, 110, .28)';
    for (const side of [-1, 1]) {
      paint.beginPath();
      paint.ellipse(x + side * 0.36 * s, y + 0.24 * s, 0.11 * s, 0.07 * s, 0, 0, Math.PI * 2);
      paint.fill();
    }
  }
  if (!fringe) return;
  blob(hair, [
    [-0.72, 0.1],
    [-0.62, -0.2, -0.5, -0.36, -0.3, -0.4],
    [-0.1, -0.3, 0.1, -0.3, 0.26, -0.42],
    [0.5, -0.34, 0.62, -0.16, 0.7, 0.1],
    [0.95, -0.6, 0.6, -1.08, 0, -1.06],
    [-0.6, -1.08, -0.95, -0.6, -0.72, 0.1]
  ]);
};

const star = (paint: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  paint.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const reach = i % 2 ? r * 0.46 : r;
    paint.lineTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach);
  }
  paint.closePath();
};

const loops = (paint: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string) => {
  paint.strokeStyle = ink;
  paint.lineWidth = Math.max(2, s * 0.07);
  paint.lineCap = 'round';
  paint.beginPath();
  paint.moveTo(x, y);
  paint.bezierCurveTo(x + s * 0.3, y - s * 1.5, x + s * 0.7, y - s, x + s * 0.4, y + s * 0.2);
  paint.bezierCurveTo(x + s * 0.7, y - s * 0.9, x + s * 1.3, y - s * 0.7, x + s, y);
  paint.bezierCurveTo(x + s * 1.5, y - s * 0.9, x + s * 2, y - s * 0.3, x + s * 2.3, y - s * 0.5);
  paint.stroke();
};

const scenes: Record<Picture, (paint: CanvasRenderingContext2D, w: number, h: number) => void> = {
  concert(paint, w, h) {
    paint.fillStyle = '#26232b';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#c9815f';
    paint.fillRect(0, 0, 92, h);
    paint.fillRect(0, 0, w, 62);
    paint.fillStyle = '#fbf3e6';
    for (let i = 0; i < 15; i++) {
      paint.beginPath();
      paint.arc(24 + i * 34, 31, 11, 0, Math.PI * 2);
      paint.fill();
    }
    bust(paint, 296, 330, 118, { hair: '#6b4034', skin: '#f0c1a0', dress: '#17151b' });
    paint.fillStyle = '#f0c1a0';
    for (let i = 0; i < 4; i++) {
      paint.beginPath();
      paint.ellipse(110 - i * 3, 372 + i * 22, 26, 11, 0.12, 0, Math.PI * 2);
      paint.fill();
    }
    paint.fillStyle = paint.strokeStyle = '#f4f1ea';
    paint.lineWidth = 3;
    for (const [x, y, r, solid] of [
      [148, 176, 10, 1],
      [446, 118, 10, 1],
      [462, 220, 12, 1],
      [380, 104, 15, 0],
      [128, 300, 18, 0],
      [470, 400, 22, 1],
      [172, 116, 8, 1]
    ]) {
      star(paint, x, y, r);
      if (solid) paint.fill();
      else paint.stroke();
      paint.beginPath();
      paint.moveTo(x + r + 4, y - r - 4);
      paint.lineTo(x + r + 26, y - r - 30);
      paint.stroke();
    }
    loops(paint, 330, 590, 60, '#f4f1ea');
  },
  midnight(paint, w, h) {
    const sky = paint.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#0c1230');
    sky.addColorStop(0.55, '#1c2c66');
    sky.addColorStop(1, '#3b2a55');
    paint.fillStyle = sky;
    paint.fillRect(0, 0, w, h);
    bust(paint, 290, 118, 58, { hair: '#1a1a30', skin: '#7f8fc4', dress: '#4d63a8' });
    paint.fillStyle = '#5b8df0';
    paint.beginPath();
    paint.moveTo(0, 176);
    paint.lineTo(w, 226);
    paint.lineTo(w, 262);
    paint.lineTo(0, 214);
    paint.fill();
    paint.fillStyle = '#23356f';
    paint.beginPath();
    paint.moveTo(0, 212);
    paint.lineTo(w, 262);
    paint.lineTo(w, h);
    paint.lineTo(0, h);
    paint.fill();
    paint.fillStyle = '#8fb0ff';
    paint.fillRect(330, 34, 120, 5);
    paint.fillRect(372, 52, 90, 4);
  },
  pillow(paint, w, h) {
    paint.fillStyle = '#e9e3da';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#fbfaf6';
    paint.beginPath();
    paint.ellipse(260, 330, 230, 200, -0.4, 0, Math.PI * 2);
    paint.fill();
    paint.save();
    paint.translate(196, 214);
    paint.rotate(0.52);
    bust(paint, 0, 0, 98, { hair: '#232128', skin: '#f4cfb4', dress: '#dcc07c' });
    paint.restore();
    paint.fillStyle = '#fbfaf6';
    paint.beginPath();
    paint.moveTo(0, h);
    paint.bezierCurveTo(60, 400, 190, 470, w, 390);
    paint.lineTo(w, h);
    paint.fill();
  },
  signed(paint, w, h) {
    paint.fillStyle = '#1d1e25';
    paint.fillRect(0, 0, w, h);
    bust(paint, 74, 104, 26, { hair: '#7b2f3e', skin: '#c9a694', dress: '#2f5147' });
    loops(paint, 14, 56, 22, '#f2f0ea');
  },
  stage(paint, w, h) {
    paint.fillStyle = '#2a2530';
    paint.fillRect(0, 0, w, h);
    bust(paint, 62, 76, 30, { hair: '#4b3029', skin: '#eec2a6', dress: '#f0ece6' });
    ['#ef86ac', '#f3cf59', '#7fc4e8'].forEach((colour, i) => {
      paint.fillStyle = colour;
      for (let k = 0; k < 4; k++) {
        paint.beginPath();
        paint.arc(14 + ((i * 41 + k * 31) % 104), 14 + ((i * 53 + k * 47) % 150), 4, 0, 7);
        paint.fill();
      }
    });
  },
  polaroid(paint, w, h) {
    paint.fillStyle = '#fbfaf7';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#dfe4e2';
    paint.fillRect(10, 12, w - 20, 134);
    paint.save();
    paint.beginPath();
    paint.rect(10, 12, w - 20, 134);
    paint.clip();
    bust(paint, 64, 64, 26, { hair: '#26232a', skin: '#f6d3bd', dress: '#f7f4ef' });
    paint.restore();
    loops(paint, 24, 178, 22, '#d5427c');
  },
  bouquet(paint, w, h) {
    paint.fillStyle = '#fbfaf7';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#f0e7dc';
    paint.fillRect(10, 12, w - 20, 134);
    paint.save();
    paint.beginPath();
    paint.rect(10, 12, w - 20, 134);
    paint.clip();
    bust(paint, 64, 58, 24, { hair: '#3a2c2a', skin: '#f6d3bd', dress: '#e9c9d2' });
    ['#e45a4c', '#f3a63c', '#f08fae', '#e45a4c', '#fbe39a'].forEach((colour, i) => {
      paint.fillStyle = colour;
      paint.beginPath();
      paint.arc(38 + i * 13, 122 + (i % 2) * 10, 11, 0, 7);
      paint.fill();
    });
    paint.restore();
    loops(paint, 24, 178, 22, '#5b55c0');
  },
  idols(paint, w, h) {
    const sky = paint.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#5f93cf');
    sky.addColorStop(0.5, '#e8f0f6');
    sky.addColorStop(1, '#7ca6d6');
    paint.fillStyle = sky;
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = 'rgba(255, 255, 255, .8)';
    for (let i = 0; i < 9; i++) {
      paint.beginPath();
      paint.ellipse(18 + i * 29, 58 + ((i * 37) % 26), 26, 11, 0, 0, Math.PI * 2);
      paint.fill();
    }
  },
  gingham(paint, w, h) {
    paint.fillStyle = '#fbeff2';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = 'rgba(236, 140, 170, .42)';
    for (let i = 0; i < 6; i++) {
      paint.fillRect(i * 24, 0, 12, h);
      paint.fillRect(0, i * 32 + 6, w, 14);
    }
  },
  letter(paint, w, h) {
    paint.fillStyle = '#fbfaf7';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#f4bccb';
    for (let i = 0; i < 16; i++) {
      paint.beginPath();
      paint.ellipse(66 + ((i * 29) % 60), 6 + ((i * 17) % 26), 4, 2.6, i, 0, Math.PI * 2);
      paint.fill();
    }
    loops(paint, 26, 70, 13, '#4b4b52');
    loops(paint, 62, 70, 13, '#4b4b52');
  },
  booklet(paint, w, h) {
    paint.fillStyle = '#f2c1ac';
    paint.fillRect(0, 0, w, h);
    paint.strokeStyle = '#d98f7d';
    paint.lineWidth = 4;
    paint.strokeRect(16, 18, w - 32, h - 36);
    paint.strokeRect(24, 26, w - 48, h - 52);
    paint.fillStyle = '#d98f7d';
    for (const [x, y] of [
      [28, 32],
      [w - 28, 32],
      [28, h - 32],
      [w - 28, h - 32]
    ])
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        paint.beginPath();
        paint.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 0, 7);
        paint.fill();
      }
    paint.fillStyle = '#6d4a44';
    for (const [y, wide] of [
      [92, 40],
      [116, 88],
      [136, 104],
      [156, 70]
    ])
      for (let i = 0; i < wide; i += 14) paint.fillRect((w - wide) / 2 + i, y, 9, 8);
    paint.fillStyle = '#d98f7d';
    paint.fillRect(44, 184, w - 88, 14);
  },
  ticket(paint, w, h) {
    paint.fillStyle = '#f4efe6';
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = '#8c2f3f';
    paint.fillRect(0, 0, w, 24);
    paint.fillStyle = '#c04a56';
    paint.fillRect(10, 34, 60, 8);
    paint.fillStyle = '#4b4b52';
    for (let i = 0; i < 12; i++) paint.fillRect(92 + i * 2.6, 30, i % 3 ? 1 : 2, 24);
  }
};

export const pictures = () => {
  const sheets: THREE.BufferGeometry[] = [];
  const hang = (
    name: Picture,
    at: THREE.Matrix4,
    [width, height]: [number, number],
    lift = 0.0008
  ) => {
    const [x, y, w, h] = regions[name];
    const sheet = new THREE.PlaneGeometry(width, height).translate(0, 0, lift);
    const { uv } = sheet.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (x + 1 + uv.getX(i) * (w - 2)) / 1024,
        1 - (y + 1 + (1 - uv.getY(i)) * (h - 2)) / 1024
      );
    sheets.push(sheet.applyMatrix4(at));
  };
  const show = (room: Parts) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const paint = canvas.getContext('2d')!;
    for (const name of Object.keys(regions) as Picture[]) {
      const [x, y, w, h] = regions[name];
      paint.save();
      paint.beginPath();
      paint.rect(x, y, w, h);
      paint.clip();
      paint.translate(x, y);
      scenes[name](paint, w, h);
      paint.restore();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const mesh = room.mesh(
      mergeGeometries(sheets),
      new THREE.MeshStandardMaterial({ map, roughness: 0.32 }),
      [0, 0, 0]
    );
    mesh.name = 'Shelf pictures';
    mesh.castShadow = false;
    sheets.forEach((sheet) => sheet.dispose());
  };
  return { hang, show };
};

export type Pictures = ReturnType<typeof pictures>;
