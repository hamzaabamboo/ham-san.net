import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roundedBox } from './rounded-box';
import { sidesFor } from './simplify';
import type { Finishes } from './surfaces';

export type Point = [number, number, number];

let sliceStarted = 0;
let stirredAt = -Infinity;
const { port1, port2 } = new MessageChannel();
const waiting: (() => void)[] = [];
port1.onmessage = () => waiting.shift()?.();
const nextTask = () =>
  new Promise<void>((resolve) => {
    waiting.push(resolve);
    port2.postMessage(0);
  });
const nextFrame = () =>
  new Promise<void>((resolve) => {
    if (document.hidden) setTimeout(resolve);
    else requestAnimationFrame(() => setTimeout(resolve));
  });
export const stir = () => {
  stirredAt = performance.now();
};
export const pause = async () => {
  const now = performance.now();
  const moving = now - stirredAt < 120;
  if (now - sliceStarted < (moving ? 12 : 24)) return;
  await (moving ? nextFrame() : nextTask());
  sliceStarted = performance.now();
};
type Surface = keyof Finishes | THREE.Material;

const projectUv = (geometry: THREE.BufferGeometry, center: Point, tile: [number, number]) => {
  const { position, normal, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + center[0];
    const y = position.getY(i) + center[1];
    const z = position.getZ(i) + center[2];
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    const nz = Math.abs(normal.getZ(i));
    const flat = ny > nx && ny > nz;
    uv.setXY(i, (flat || nz >= nx ? x : z) / tile[0], (flat ? z : y) / tile[1]);
  }
};

export class Parts {
  root = new THREE.Group();

  constructor(
    readonly palette: Finishes,
    name: string,
    target?: string
  ) {
    this.root.name = name;
    if (target) this.root.userData.roomTarget = target;
  }

  group(name: string, target?: string) {
    const piece = new Parts(this.palette, name, target);
    this.root.add(piece.root);
    return piece;
  }

  mesh(geometry: THREE.BufferGeometry, surface: Surface, center: Point) {
    const material = typeof surface === 'string' ? this.palette[surface] : surface;
    if (material.userData.tile) projectUv(geometry, center, material.userData.tile);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...center);
    mesh.castShadow = mesh.receiveShadow =
      !material.transparent && material instanceof THREE.MeshStandardMaterial;
    this.root.add(mesh);
    return mesh;
  }

  box(surface: Surface, center: Point, size: Point, radius = 0, bevel = 1) {
    const geometry = radius
      ? roundedBox(
          size,
          Math.min(bevel, radius < 0.0035 ? 1 : 2),
          Math.min(...size.map((n) => n / 2), radius)
        )
      : new THREE.BoxGeometry(...size);
    return this.mesh(geometry, surface, center);
  }

  drum(
    surface: Surface,
    center: Point,
    radius: number,
    length: number,
    axis: 'x' | 'y' | 'z' = 'y',
    sides = 48
  ) {
    const mesh = this.mesh(
      new THREE.CylinderGeometry(radius, radius, length, sidesFor(sides, radius)),
      surface,
      center
    );
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    if (axis === 'z') mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  rod(surface: Surface, a: Point, b: Point, radius: number, sides = 12) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const direction = to.clone().sub(from);
    const mesh = this.drum(
      surface,
      from.lerp(to, 0.5).toArray(),
      radius,
      direction.length(),
      'y',
      sides
    );
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  ring(
    surface: Surface,
    center: Point,
    radius: number,
    thickness: number,
    axis: 'x' | 'y' | 'z' = 'y'
  ) {
    const mesh = this.mesh(
      new THREE.TorusGeometry(radius, thickness, 8, sidesFor(80, radius) + 8),
      surface,
      center
    );
    if (axis === 'x') mesh.rotation.y = Math.PI / 2;
    if (axis === 'y') mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
}

export const batchParts = (group: THREE.Group) => {
  const batches = new Map<THREE.Material, THREE.Mesh[]>();
  for (const child of group.children) {
    if (child instanceof THREE.Group) batchParts(child);
    if (
      !(child instanceof THREE.Mesh) ||
      child.name ||
      child instanceof THREE.InstancedMesh ||
      child.userData.roomTarget
    )
      continue;
    if (Array.isArray(child.material) || child.material.transparent) continue;
    if (!child.geometry.attributes.uv || !child.geometry.attributes.normal) continue;
    const batch = batches.get(child.material) ?? [];
    batch.push(child);
    batches.set(child.material, batch);
  }
  batches.forEach((meshes, material) => {
    if (meshes.length < 2) return;
    const geometries = meshes.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      geometry.clearGroups();
      return geometry.applyMatrix4(mesh.matrix);
    });
    const geometry = mergeGeometries(geometries);
    if (!geometry) throw new Error(`Incompatible geometry in ${group.name}`);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = meshes[0].castShadow;
    mesh.receiveShadow = meshes[0].receiveShadow;
    group.add(mesh);
    meshes.forEach((item) => {
      group.remove(item);
      item.geometry.dispose();
    });
    geometries.forEach((item) => item.dispose());
  });
};
