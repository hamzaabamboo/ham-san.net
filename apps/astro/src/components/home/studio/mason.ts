import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Point } from './parts';

export const skin = {
  plain: 0,
  glass: 1,
  brick: 2,
  kawara: 3,
  siding: 4,
  grid: 5,
  lamp: 6,
  vending: 7,
  beacon: 8,
  leaf: 9,
  ground: 10,
  fan: 11
};
export const motion = { still: 0, cloth: 1, train: 2, glide: 3, flap: 4 };
export const ground = -7.8;

export type Coat = {
  color: number;
  skin?: number;
  motion?: number;
  seed?: number;
  extra?: number;
  shade?: number;
};

const eyeLine = 1.9;
const viewRange = [-2, 3.4];
const spheres = new Map<number, THREE.BufferGeometry>();
const sphere = (detail: number) => {
  const known = spheres.get(detail);
  if (known) return known;
  const raw = new THREE.IcosahedronGeometry(1, detail);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const merged = mergeVertices(raw, 0.001);
  spheres.set(detail, merged);
  return merged;
};

export class Mason {
  private points: number[] = [];
  private normals: number[] = [];
  private uvs: number[] = [];
  private tints: number[] = [];
  private traits: number[] = [];
  private index: number[] = [];
  private origin: Point = [0, 0, 0];
  private turn = [1, 0];

  place(x: number, y: number, z: number, yaw = 0) {
    this.origin = [x, y, z];
    this.turn = [Math.cos(yaw), Math.sin(yaw)];
    return this;
  }

  sees(side: 'l' | 'r', x: number) {
    if (this.turn[1]) return true;
    const at = this.origin[0] + x;
    return side === 'l' ? at > viewRange[0] : at < viewRange[1];
  }

  vertex(p: Point, n: Point, u: number, v: number, coat: Coat, shade = 1, extra = coat.extra) {
    const [cos, sin] = this.turn;
    const [ox, oy, oz] = this.origin;
    this.points.push(p[0] * cos + p[2] * sin + ox, p[1] + oy, p[2] * cos - p[0] * sin + oz);
    this.normals.push(n[0] * cos + n[2] * sin, n[1], n[2] * cos - n[0] * sin);
    this.uvs.push(u, v);
    const { color } = coat;
    this.tints.push(
      color >> 16,
      (color >> 8) & 255,
      color & 255,
      Math.round(255 * Math.min(1, shade * (coat.shade ?? 1)))
    );
    this.traits.push(coat.skin ?? 0, coat.motion ?? 0, (coat.seed ?? 0) & 255, (extra ?? 0) & 255);
    return this.points.length / 3 - 1;
  }

  face(corners: Point[], coat: Coat, size?: [number, number], shades = [1, 1]) {
    const [a, b, c, d = c] = corners.map((point) => new THREE.Vector3(...point));
    const across = b.clone().sub(a);
    const up = d.clone().sub(a);
    const normal = across.clone().cross(up).normalize().toArray();
    const [u, v] = size ?? [across.length(), up.length()];
    const first = this.vertex(corners[0], normal, 0, 0, coat, shades[0]);
    this.vertex(corners[1], normal, u, 0, coat, shades[0]);
    this.vertex(corners[2], normal, u, v, coat, shades[1]);
    if (corners.length > 3) this.vertex(corners[3], normal, 0, v, coat, shades[1]);
    this.index.push(first, first + 1, first + 2);
    if (corners.length > 3) this.index.push(first, first + 2, first + 3);
  }

  block(
    [x, y, z]: Point,
    [w, h, d]: Point,
    coat: Coat,
    faces = 'flrt',
    size?: [number, number],
    shades?: [number, number]
  ) {
    const [l, r, b, t, k, f] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
    const side = size && ([(size[0] * d) / w, size[1]] as [number, number]);
    const snapped = side && ([Math.max(1, Math.round(side[0])), side[1]] as [number, number]);
    if (faces.includes('f'))
      this.face(
        [
          [l, b, f],
          [r, b, f],
          [r, t, f],
          [l, t, f]
        ],
        coat,
        size,
        shades
      );
    if (faces.includes('l') && this.sees('l', l))
      this.face(
        [
          [l, b, k],
          [l, b, f],
          [l, t, f],
          [l, t, k]
        ],
        coat,
        snapped,
        shades
      );
    if (faces.includes('r') && this.sees('r', r))
      this.face(
        [
          [r, b, f],
          [r, b, k],
          [r, t, k],
          [r, t, f]
        ],
        coat,
        snapped,
        shades
      );
    if (faces.includes('t') && this.origin[1] + t < eyeLine)
      this.face(
        [
          [l, t, f],
          [r, t, f],
          [r, t, k],
          [l, t, k]
        ],
        { ...coat, skin: coat.skin === skin.grid ? skin.plain : coat.skin }
      );
    if (faces.includes('b') && this.origin[1] + b > 0.8)
      this.face(
        [
          [l, b, k],
          [r, b, k],
          [r, b, f],
          [l, b, f]
        ],
        coat
      );
  }

  tube(path: Point[], radius: number, coat: Coat, sides = 3) {
    const rings = path.map((point, i) => {
      const from = new THREE.Vector3(...path[Math.max(0, i - 1)]);
      const to = new THREE.Vector3(...path[Math.min(path.length - 1, i + 1)]);
      const along = to.sub(from).normalize();
      const side = new THREE.Vector3(0, 1, 0).cross(along);
      if (side.lengthSq() < 0.01) side.set(1, 0, 0);
      side.normalize();
      const up = along.clone().cross(side);
      return Array.from({ length: sides }, (_, k) => {
        const angle = (k / sides) * Math.PI * 2;
        const n = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
        const p = n
          .clone()
          .multiplyScalar(radius)
          .add(new THREE.Vector3(...point));
        return this.vertex(p.toArray(), n.toArray(), 0, 0, coat);
      });
    });
    for (let i = 1; i < rings.length; i++)
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        const [a, b, c, d] = [rings[i - 1][k], rings[i - 1][next], rings[i][next], rings[i][k]];
        this.index.push(a, b, c, a, c, d);
      }
  }

  drum([x, y, z]: Point, radius: number, height: number, coat: Coat, sides = 10, top = radius) {
    const cap = this.vertex([x, y + height, z], [0, 1, 0], 0, 0, coat);
    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const base = this.vertex([x + cos * radius, y, z + sin * radius], [cos, 0, sin], i, 0, coat);
      this.vertex([x + cos * top, y + height, z + sin * top], [cos, 0, sin], i, 1, coat);
      this.vertex([x + cos * top, y + height, z + sin * top], [0, 1, 0], i, 1, coat);
      if (i === sides) continue;
      this.index.push(base, base + 4, base + 3, base, base + 1, base + 4, cap, base + 5, base + 2);
    }
  }

  blob([x, y, z]: Point, [rx, ry, rz]: Point, coat: Coat, detail = 1) {
    const { attributes, index } = sphere(detail);
    const first = this.points.length / 3;
    const { position } = attributes;
    for (let i = 0; i < position.count; i++) {
      const [nx, ny, nz] = [position.getX(i), position.getY(i), position.getZ(i)];
      this.vertex(
        [x + nx * rx, y + ny * ry, z + nz * rz],
        [nx, ny, nz],
        nx,
        ny,
        coat,
        0.72 + 0.28 * THREE.MathUtils.smoothstep(ny, -0.7, 0.5)
      );
    }
    for (let i = 0; i < index!.count; i++) this.index.push(first + index!.getX(i));
  }

  cloth(x: number, top: number, z: number, w: number, h: number, color: number, seed: number) {
    const coat = { color, seed, motion: motion.cloth };
    const rows = 3;
    const first = this.points.length / 3;
    for (let i = 0; i <= rows; i++) {
      const drop = i / rows;
      for (const side of [-0.5, 0.5])
        this.vertex(
          [x + side * w, top - drop * h, z],
          [0, 0, 1],
          side,
          drop,
          coat,
          1 - drop * 0.12,
          drop * 255
        );
      if (i === rows) continue;
      const a = first + i * 2;
      this.index.push(a, a + 2, a + 3, a, a + 3, a + 1);
    }
  }

  get triangles() {
    return this.index.length / 3;
  }

  finish() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.points, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute('tint', new THREE.Uint8BufferAttribute(this.tints, 4, true));
    geometry.setAttribute('trait', new THREE.Uint8BufferAttribute(this.traits, 4));
    geometry.setIndex(this.index);
    return geometry;
  }
}
