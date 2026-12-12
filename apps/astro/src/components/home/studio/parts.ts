import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Finishes } from './surfaces';

export type Point = [number, number, number];
type Surface = keyof Finishes | THREE.Material;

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
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...center);
    mesh.castShadow = mesh.receiveShadow =
      !material.transparent && material instanceof THREE.MeshStandardMaterial;
    this.root.add(mesh);
    return mesh;
  }

  box(surface: Surface, center: Point, size: Point, radius = 0, bevel = 1) {
    const geometry = radius
      ? new RoundedBoxGeometry(...size, bevel, Math.min(...size.map((n) => n / 2), radius))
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
      new THREE.CylinderGeometry(radius, radius, length, sides),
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
    const mesh = this.mesh(new THREE.TorusGeometry(radius, thickness, 8, 80), surface, center);
    if (axis === 'x') mesh.rotation.y = Math.PI / 2;
    if (axis === 'y') mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  glow(surface: Surface, center: Point, size: Point, axis: 'x' | 'y' | 'z' = 'y') {
    const color =
      typeof surface === 'string'
        ? this.palette[surface].color
        : (surface as THREE.MeshBasicMaterial).color;
    const material = new THREE.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { radiance: { value: color } },
      vertexShader: `
        varying vec2 uv0;
        void main(){
          uv0 = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec2 uv0;
        uniform vec3 radiance;
        void main(){
          float u = smoothstep(.0, .15, uv0.x) * smoothstep(0., .15, 1. - uv0.x);
          float glow = pow(1. - abs(uv0.y * 2. - 1.), 4.);
          gl_FragColor = vec4(radiance, .16 * glow * u);
        }`
    });
    const mesh = this.mesh(
      new THREE.PlaneGeometry(
        ...(axis === 'x' ? [size[2], size[1]] : [size[0], axis === 'z' ? size[1] : size[2]])
      ),
      material,
      center
    );
    if (axis === 'y') mesh.rotation.x = -Math.PI / 2;
    if (axis === 'x') mesh.rotation.y = Math.PI / 2;
    mesh.raycast = () => {};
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
