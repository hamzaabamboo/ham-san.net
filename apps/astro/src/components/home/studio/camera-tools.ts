import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { dye, sew } from './dye';
import { pause, type Point } from './parts';
import { surface } from './sculpt';
import { coarse } from './workings';

export type Bins = Record<'paint' | 'rubber' | 'satin' | 'glass' | 'metal', THREE.BufferGeometry[]>;

const pebbles = async () => {
  const size = coarse() ? 96 : 160;
  const cells = 12;
  const scatter = Float32Array.from({ length: cells * cells * 2 }, (_, i) => {
    const n = Math.sin(i * 127.1 + 3.7) * 43758.5;
    return 0.15 + 0.7 * (n - Math.floor(n));
  });
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    if (y % 24 === 0) await pause();
    for (let x = 0; x < size; x++) {
      const u = (x / size) * cells;
      const v = (y / size) * cells;
      const cx = Math.floor(u);
      const cy = Math.floor(v);
      let first = 9;
      let second = 9;
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) {
          const cell = ((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells);
          const dx = cx + i + scatter[cell * 2] - u;
          const dy = cy + j + scatter[cell * 2 + 1] - v;
          const far = dx * dx + dy * dy;
          if (far < first) {
            second = first;
            first = far;
          } else if (far < second) second = far;
        }
      heights[y * size + x] = Math.min(1, (Math.sqrt(second) - Math.sqrt(first)) * 2.6);
    }
  }
  await pause();
  const pixels = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) =>
    heights[((y + size) % size) * size + ((x + size) % size)] * 1.5;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = at(x - 1, y) - at(x + 1, y);
      const dy = at(x, y - 1) - at(x, y + 1);
      const scale = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * size + x) * 4;
      pixels[i] = 127.5 + dx * scale;
      pixels[i + 1] = 127.5 + dy * scale;
      pixels[i + 2] = 127.5 + scale;
      pixels[i + 3] = 255;
    }
  const map = new THREE.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
};

export const cameraFinishes = async () => {
  const normalMap = await pebbles();
  await pause();
  const grained = (color: number, roughness: number, relief: number, tile: number) => {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness,
      normalMap,
      normalScale: new THREE.Vector2(relief, relief),
      side: THREE.DoubleSide
    });
    material.userData.tile = [tile, tile];
    return material;
  };
  const tinted = (roughness: number) =>
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness, side: THREE.DoubleSide });
  return {
    paint: grained(0x303238, 0.48, 0.16, 5),
    rubber: grained(0x26282c, 0.74, 0.85, 15),
    satin: tinted(0.46),
    glass: tinted(0.09),
    metal: new THREE.MeshStandardMaterial({
      color: 0xa9acb1,
      metalness: 0.92,
      roughness: 0.3,
      side: THREE.DoubleSide
    }),
    coat: new THREE.MeshPhysicalMaterial({
      color: 0x000000,
      roughness: 0.03,
      iridescence: 0.75,
      iridescenceIOR: 1.55,
      iridescenceThicknessRange: [300, 460],
      transparent: true,
      opacity: 0.34,
      specularColor: 0xa8b4ff,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }),
    deep: new THREE.MeshPhysicalMaterial({
      color: 0x05060c,
      roughness: 0.16,
      specularIntensity: 0.7,
      specularColor: 0x8b7bff,
      iridescence: 0.35,
      iridescenceIOR: 1.6
    })
  };
};

export type CameraFinishes = Awaited<ReturnType<typeof cameraFinishes>>;

export const bins = (): Bins => ({ paint: [], rubber: [], satin: [], glass: [], metal: [] });

export const count = (n: number) => Math.max(6, Math.round(n * (coarse() ? 0.38 : 1)));

export const box = (
  tint: number,
  at: Point,
  size: Point,
  radius = 0.4,
  turn: Point = [0, 0, 0]
) => {
  const [least, , most] = [...size].sort((a, b) => a - b);
  const plain = coarse() ? most < 14 : most < 5 || least < 0.8;
  const geometry = plain
    ? new THREE.BoxGeometry(...size)
    : new RoundedBoxGeometry(...size, most > 40 ? 2 : 1, Math.min(radius, least / 2));
  return dye(geometry, tint, { at, turn });
};

export const pad = (outline: THREE.Shape, depth: number, bevel: number, steps = 1) =>
  new THREE.ExtrudeGeometry(outline, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: steps,
    curveSegments: 4
  }).translate(0, 0, bevel - depth / 2);

export const turned = (profile: [number, number][], segments = 64) =>
  new THREE.LatheGeometry(
    profile.map(([r, depth]) => new THREE.Vector2(r, depth)),
    count(segments)
  ).rotateX(-Math.PI / 2);

export const knurl = (
  radius: number,
  teeth: number,
  relief: number,
  from: number,
  to: number,
  grooves: number[] = []
) => {
  const n = count(teeth);
  const stops = [from, ...grooves, to];
  const bands = stops.slice(1).map((end, i) => {
    const [a, b] = [stops[i] + (i ? 0.14 : 0), end - (i < grooves.length ? 0.14 : 0)];
    const rows = [
      [-relief - 0.4, a],
      [0, a + 0.3],
      [0, b - 0.3],
      [-relief - 0.4, b]
    ];
    return surface(n * 4, rows.length - 1, (u, v) => {
      const step = Math.round(u * n * 4);
      const [sink, depth] = rows[Math.round(v * (rows.length - 1))];
      const angle = ((Math.floor(step / 4) + [0, 0.12, 0.6, 0.72][step % 4]) / n) * Math.PI * 2;
      const r = radius + Math.min(sink, step % 4 === 0 || step % 4 === 3 ? -relief : 0);
      return [Math.cos(angle) * r, Math.sin(angle) * r, -depth];
    });
  });
  return bands.length > 1 ? sew(bands) : bands[0];
};

export const upright = (geometry: THREE.BufferGeometry, at: Point, tilt = 0) =>
  geometry
    .rotateX(Math.PI / 2)
    .rotateZ(tilt)
    .translate(...at);

export const button = (tint: number, at: Point, radius: number, tall: number, turn: Point) => {
  const profile: [number, number][] = [
    [0.01, tall],
    [radius * 0.8, tall * 0.95],
    [radius, tall * 0.6],
    [radius, 0]
  ];
  return dye(
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      count(radius < 2 ? 9 : 22)
    ),
    tint,
    { at, turn }
  );
};
