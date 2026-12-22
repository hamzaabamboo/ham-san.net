import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Run = {
  y: number;
  from: number;
  to: number;
  height: number;
  depth: number;
  kind: 'magazine' | 'photobook' | 'manga' | 'binder' | 'case';
};

const looks = {
  magazine: { cells: [0, 1, 2, 3], width: [0.004, 0.0075], jitter: 0.004 },
  photobook: { cells: [4, 5, 6, 7], width: [0.012, 0.022], jitter: 0.022 },
  manga: { cells: [8, 9, 10, 11], width: [0.011, 0.016], jitter: 0.003 },
  binder: { cells: [12, 13], width: [0.036, 0.048], jitter: 0.002 },
  case: { cells: [14, 15], width: [0.0095, 0.0125], jitter: 0.001 }
} satisfies Record<Run['kind'], { cells: number[]; width: [number, number]; jitter: number }>;

const bright = [0xd8584f, 0x3f78b8, 0xe4a33a, 0x4f9d83, 0xc46a9b, 0x6b5ba6, 0x2f3a55, 0xe7c8d2];

const spines = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const paint = canvas.getContext('2d')!;
  const papers = ['#f4f2ec', '#efece3', '#f6f5f1', '#e9e6dd'];
  for (let cell = 0; cell < 16; cell++) {
    const x = cell * 64;
    const family = Math.floor(cell / 4);
    paint.fillStyle = family === 1 ? '#ffffff' : papers[cell % 4];
    paint.fillRect(x, 0, 64, 512);
    const mark = (top: number, height: number, inset: number, colour: string) => {
      paint.fillStyle = colour;
      paint.fillRect(x + inset, top, 64 - inset * 2, height);
    };
    const letters = (top: number, count: number, size: number, colour: string) => {
      for (let i = 0; i < count; i++) {
        const y = top + i * size * 1.28;
        mark(y, size * 0.2, 18, colour);
        mark(y + size * 0.42, size * 0.2, 18 + ((i * 7 + cell) % 3) * 4, colour);
        paint.fillStyle = colour;
        paint.fillRect(x + 28 + ((i + cell) % 3) * 4, y, 7, size * 0.86);
      }
    };
    if (cell < 4) {
      mark(0, 42 + cell * 6, 0, ['#d8574c', '#3c84b7', '#e39a35', '#7d6aa8'][cell]);
      letters(80, 9, 22, '#3a3a3e');
      mark(424, 44, 16, '#55555a');
    } else if (cell < 8) {
      letters(54, 7, 34, cell % 2 ? '#26262a' : '#f8f8f8');
      mark(462, 8, 14, '#26262a');
    } else if (cell < 12) {
      mark(0, 120, 0, ['#f2c14d', '#e88ba4', '#74b8d4', '#9ac27c'][cell - 8]);
      letters(150, 7, 28, '#2c2c30');
      mark(448, 28, 20, '#c44d45');
    } else if (cell < 14) {
      mark(70, 150, 10, '#ffffff');
      letters(86, 4, 26, '#4a4a50');
      paint.fillStyle = '#8f9296';
      paint.beginPath();
      paint.arc(x + 32, 410, 17, 0, Math.PI * 2);
      paint.fill();
    } else {
      mark(0, 512, 5, cell === 14 ? '#2f3240' : '#f3dfe6');
      letters(60, 9, 26, cell === 14 ? '#e6e6ea' : '#8a4c64');
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

export const shelveBooks = (front: number, runs: Run[]) => {
  let state = 7;
  const random = () => {
    state = (Math.imul(state, 48271) >>> 0) % 2147483647;
    return state / 2147483647;
  };
  const volumes: THREE.BufferGeometry[] = [];
  const tint = new THREE.Color();
  for (const { y, from, to, height, depth, kind } of runs) {
    const { cells, width, jitter } = looks[kind];
    let z = from;
    while (z < to - width[0]) {
      const thickness = Math.min(to - z, THREE.MathUtils.lerp(width[0], width[1], random()));
      const tall = height - random() * jitter;
      const deep = depth - random() * 0.006;
      const inset = random() * 0.005;
      const volume = new THREE.BoxGeometry(deep, tall, thickness - 0.0006);
      const cell = cells[Math.floor(random() * cells.length)];
      const uv = volume.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const spine = i >= 4 && i < 8;
        uv.setXY(
          i,
          (cell + (spine ? 0.04 + uv.getX(i) * 0.92 : 0.03)) / 16,
          spine ? uv.getY(i) : 0.02
        );
      }
      tint.set(0xffffff);
      if (kind === 'photobook' && random() < 0.62)
        tint.set(bright[Math.floor(random() * bright.length)]);
      else tint.multiplyScalar(0.9 + random() * 0.1);
      const colours = new Float32Array(volume.attributes.position.count * 3);
      for (let i = 0; i < colours.length; i += 3) colours.set([tint.r, tint.g, tint.b], i);
      volume.setAttribute('color', new THREE.BufferAttribute(colours, 3));
      volume.clearGroups();
      volume.translate(front + inset + deep / 2, y + tall / 2, z + thickness / 2);
      volumes.push(volume);
      z += thickness;
    }
  }
  const geometry = mergeGeometries(volumes);
  volumes.forEach((volume) => volume.dispose());
  const books = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ map: spines(), vertexColors: true, roughness: 0.55 })
  );
  books.castShadow = books.receiveShadow = true;
  books.name = 'Books';
  books.userData.roomTarget = 'hobbies';
  return books;
};
