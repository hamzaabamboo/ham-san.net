import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Parts } from './parts';

const page = { width: 0.142, depth: 0.205, gutter: 0.006 };
const sheet = { width: 1200, height: 840 };

const drawSpread = (pen: CanvasRenderingContext2D) => {
  const { width, height } = sheet;
  let seed = 11;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  pen.fillStyle = '#f6f1e4';
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = '#c3d3df';
  for (let y = 120; y < height - 30; y += 42) pen.fillRect(0, y, width, 2);
  pen.fillStyle = '#e3a9a0';
  for (const x of [96, 696]) pen.fillRect(x, 0, 2, height);
  pen.lineCap = pen.lineJoin = 'round';

  const scrawl = (x: number, y: number, length: number, size: number, ink: string) => {
    pen.strokeStyle = ink;
    pen.lineWidth = size * 0.17;
    let at = x;
    while (at < x + length) {
      const word = Math.min(size * (1.6 + next() * 3.2), x + length - at);
      pen.beginPath();
      pen.moveTo(at, y - size * 0.3);
      for (let step = 0; step < word; step += size * 0.24)
        pen.lineTo(at + step, y - size * (next() > 0.82 ? 1.05 : next() * 0.62));
      pen.stroke();
      at += word + size * 0.6;
    }
  };

  const ink = '#26365c';
  scrawl(120, 108, 260, 40, ink);
  pen.fillStyle = '#ffb000';
  pen.fillRect(118, 128, 268, 7);
  [430, 380, 440, 210].forEach((length, i) => scrawl(120, 202 + i * 42, length, 21, ink));
  [300, 350, 250, 330].forEach((length, i) => {
    const y = 454 + i * 63;
    pen.strokeStyle = ink;
    pen.lineWidth = 4;
    pen.strokeRect(122, y - 24, 24, 24);
    if (i < 3) {
      pen.strokeStyle = '#e08a00';
      pen.lineWidth = 6;
      pen.beginPath();
      pen.moveTo(126, y - 14);
      pen.lineTo(134, y - 4);
      pen.lineTo(154, y - 32);
      pen.stroke();
    }
    scrawl(170, y, length, 21, ink);
  });

  scrawl(724, 108, 330, 24, ink);
  pen.strokeStyle = ink;
  pen.lineWidth = 5;
  pen.beginPath();
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3 + Math.PI / 6;
    pen.lineTo(850 + Math.cos(turn) * 104, 300 + Math.sin(turn) * 104);
  }
  pen.closePath();
  for (const turn of [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2]) {
    pen.moveTo(850, 300);
    pen.lineTo(850 + Math.cos(turn + Math.PI) * -104, 300 - Math.sin(turn + Math.PI) * 104);
  }
  pen.stroke();
  [150, 120, 160].forEach((length, i) => scrawl(990, 246 + i * 42, length, 19, ink));
  [410, 440, 360, 430, 180].forEach((length, i) => scrawl(724, 496 + i * 42, length, 21, ink));
};

const pageBlock = (side: 1 | -1) => {
  const outline = new THREE.Shape();
  const steps = 14;
  const from = page.gutter * side;
  const to = (page.gutter + page.width) * side;
  outline.moveTo(from, 0);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rise =
      0.0052 + 0.0042 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) * (1 - t * 0.35);
    outline.lineTo(THREE.MathUtils.lerp(from, to, t), rise);
  }
  outline.lineTo(to, 0);
  const block = new THREE.ExtrudeGeometry(outline, {
    depth: page.depth,
    bevelEnabled: false,
    curveSegments: 1
  }).translate(0, 0.0022, -page.depth / 2);
  const { position, uv } = block.attributes;
  const span = 2 * (page.gutter + page.width);
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / span + 0.5, 0.5 - position.getZ(i) / page.depth);
  return block;
};

export const notebook = (room: Parts) => {
  const book = room.group('Notebook', 'notes');
  book.root.position.set(1.95, 0.36, -0.752);
  book.root.rotation.y = -0.5;

  const canvas = Object.assign(document.createElement('canvas'), sheet);
  drawSpread(canvas.getContext('2d')!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const paper = new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
  const cover = new THREE.MeshStandardMaterial({ color: 0x24465a, roughness: 0.55 });
  const barrel = new THREE.MeshStandardMaterial({ color: 0xffa51f, roughness: 0.32 });

  book.mesh(new RoundedBoxGeometry(0.304, 0.0024, 0.213, 2, 0.001), cover, [0, 0.0012, 0]);
  for (const side of [-1, 1] as const) book.mesh(pageBlock(side), paper, [0, 0, 0]);
  for (let i = 0; i < 13; i++)
    book.mesh(new THREE.TorusGeometry(0.0082, 0.0009, 6, 22), 'chrome', [
      0,
      0.0062,
      (i - 6) * 0.0148
    ]);

  const pen = book.group('Notebook pen', 'notes');
  pen.root.position.set(0.088, 0.0158, 0.05);
  pen.root.rotation.set(0, 0.62, 0.012);
  pen.drum(barrel, [0.012, 0, 0], 0.0045, 0.1, 'x', 20);
  pen.drum('rubber', [-0.05, 0, 0], 0.0047, 0.026, 'x', 20);
  pen.drum('chrome', [0.066, 0, 0], 0.0032, 0.01, 'x', 16);
  const tip = pen.mesh(new THREE.ConeGeometry(0.0044, 0.014, 20), 'chrome', [-0.07, 0, 0]);
  tip.rotation.z = Math.PI / 2;
  pen.box('chrome', [0.04, 0.0054, 0], [0.034, 0.0012, 0.0026], 0.0004);
};
