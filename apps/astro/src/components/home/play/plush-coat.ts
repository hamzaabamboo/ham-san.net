import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { roomFile } from '../studio/files';
import { pause } from '../studio/parts';
import type { PlushBody, Vec } from './plush-body';

export type Cut = {
  points: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  parts: Float32Array;
  index: THREE.BufferAttribute;
  map: THREE.Texture;
};

const bones = 4;
const trail = 0.3;

export const cutPlush = async (file: string): Promise<Cut> => {
  const response = await fetch(roomFile(file));
  if (!response.ok) throw new Error(`Room file ${file} answered ${response.status}`);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), '');
  scene.updateMatrixWorld(true);
  let mesh: THREE.Mesh | undefined;
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) mesh ??= object;
  });
  if (!mesh) throw new Error(`Room file ${file} is empty`);
  const { geometry, matrixWorld } = mesh;
  const { position, normal, uv, _part: part } = geometry.attributes;
  const slope = new THREE.Matrix3().getNormalMatrix(matrixWorld);
  const spot = new THREE.Vector3();
  const flat = (width: number, read: (i: number) => number[]) => {
    const values = new Float32Array(position.count * width);
    for (let i = 0; i < position.count; i++) values.set(read(i), i * width);
    return values;
  };
  const { map } = mesh.material as THREE.MeshStandardMaterial;
  return {
    points: flat(3, (i) =>
      spot.fromBufferAttribute(position, i).applyMatrix4(matrixWorld).toArray()
    ),
    normals: flat(3, (i) =>
      spot.fromBufferAttribute(normal, i).applyMatrix3(slope).normalize().toArray()
    ),
    uvs: flat(2, (i) => [uv.getX(i), uv.getY(i)]),
    parts: flat(1, (i) => [Math.round(part.getX(i))]),
    index: geometry.index!,
    map: map!
  };
};

const fleece = () => {
  const side = 128;
  const random = Float32Array.from({ length: side * side }, () => Math.random());
  const high = (x: number, y: number) => {
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        sum += random[((y + dy + side) % side) * side + ((x + dx + side) % side)];
    return sum / 9 + random[(y % side) * side + (x % side)] * 0.12;
  };
  const texels = new Uint8Array(side * side * 4);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const across = (high(x + 1, y) - high(x + side - 1, y)) * 1.5;
      const down = (high(x, y + 1) - high(x, y + side - 1)) * 1.5;
      const size = 1 / Math.hypot(across, down, 1);
      const values = [-across * size, -down * size, size].map((v) => Math.round(v * 127.5 + 127.5));
      texels.set([...values, 255], (y * side + x) * 4);
    }
  const map = new THREE.DataTexture(texels, side, side);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.setScalar(17);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
};

export const dressPlush = async (cut: Cut, body: PlushBody, size: number) => {
  const count = cut.parts.length;
  const owners = new Uint16Array(count * bones);
  const shares = new Float32Array(count * bones);
  const arms = new Float32Array(count * bones * 3);
  const crowd = new Map<number, number[]>();
  body.parts.forEach((part, i) => crowd.set(part, [...(crowd.get(part) ?? []), i]));
  const nearest = new Float64Array(bones + 1);
  const found = new Int32Array(bones + 1);
  const attach = (v: number) => {
    const x = cut.points[v * 3] * size;
    const y = cut.points[v * 3 + 1] * size;
    const z = cut.points[v * 3 + 2] * size;
    nearest.fill(Infinity);
    for (const i of crowd.get(cut.parts[v]) ?? []) {
      const dx = x - body.rest[i * 3];
      const dy = y - body.rest[i * 3 + 1];
      const dz = z - body.rest[i * 3 + 2];
      const apart = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (apart >= nearest[bones]) continue;
      let slot = bones;
      while (slot > 0 && nearest[slot - 1] > apart) {
        nearest[slot] = nearest[slot - 1];
        found[slot] = found[slot - 1];
        slot--;
      }
      nearest[slot] = apart;
      found[slot] = i;
    }
    const edge = nearest[bones] + 1e-5;
    let whole = 0;
    for (let k = 0; k < bones; k++) whole += (1 - nearest[k] / edge) ** 2 + 1e-5;
    for (let k = 0; k < bones; k++) {
      const i = found[k];
      const slot = v * bones + k;
      owners[slot] = i;
      shares[slot] = ((1 - nearest[k] / edge) ** 2 + 1e-5) / whole;
      arms[slot * 3] = x - body.rest[i * 3];
      arms[slot * 3 + 1] = y - body.rest[i * 3 + 1];
      arms[slot * 3 + 2] = z - body.rest[i * 3 + 2];
    }
  };
  for (let v = 0; v < count; v++) {
    attach(v);
    if (v % 600 === 599) await pause();
  }

  const geometry = new THREE.BufferGeometry();
  const dynamic = (values: Float32Array) =>
    new THREE.BufferAttribute(values, 3).setUsage(THREE.DynamicDrawUsage);
  const position = dynamic(new Float32Array(count * 3));
  const normal = dynamic(cut.normals.slice());
  const colour = dynamic(new Float32Array(count * 3).fill(1));
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', normal);
  geometry.setAttribute('color', colour);
  geometry.setAttribute('uv', new THREE.BufferAttribute(cut.uvs, 2));
  geometry.setIndex(cut.index);
  cut.map.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({
    map: cut.map,
    normalMap: fleece(),
    roughness: 0.94,
    vertexColors: true
  });
  material.normalScale.setScalar(0.42);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = mesh.castShadow = true;
  mesh.frustumCulled = false;

  const spins = new Float64Array(body.count * 9);
  const nap = new Float32Array(count);
  let ruffled = false;
  const drape = () => {
    const { at, turns } = body;
    for (let i = 0; i < body.count; i++) {
      const x = turns[i * 4];
      const y = turns[i * 4 + 1];
      const z = turns[i * 4 + 2];
      const w = turns[i * 4 + 3];
      const m = i * 9;
      spins[m] = 1 - 2 * (y * y + z * z);
      spins[m + 1] = 2 * (x * y - w * z);
      spins[m + 2] = 2 * (x * z + w * y);
      spins[m + 3] = 2 * (x * y + w * z);
      spins[m + 4] = 1 - 2 * (x * x + z * z);
      spins[m + 5] = 2 * (y * z - w * x);
      spins[m + 6] = 2 * (x * z - w * y);
      spins[m + 7] = 2 * (y * z + w * x);
      spins[m + 8] = 1 - 2 * (x * x + y * y);
    }
    const places = position.array;
    const slopes = normal.array;
    for (let v = 0; v < count; v++) {
      const nx = cut.normals[v * 3];
      const ny = cut.normals[v * 3 + 1];
      const nz = cut.normals[v * 3 + 2];
      let px = 0;
      let py = 0;
      let pz = 0;
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let k = 0; k < bones; k++) {
        const slot = v * bones + k;
        const i = owners[slot];
        const share = shares[slot];
        const m = i * 9;
        const ax = arms[slot * 3];
        const ay = arms[slot * 3 + 1];
        const az = arms[slot * 3 + 2];
        px += share * (at[i * 3] + spins[m] * ax + spins[m + 1] * ay + spins[m + 2] * az);
        py += share * (at[i * 3 + 1] + spins[m + 3] * ax + spins[m + 4] * ay + spins[m + 5] * az);
        pz += share * (at[i * 3 + 2] + spins[m + 6] * ax + spins[m + 7] * ay + spins[m + 8] * az);
        sx += share * (spins[m] * nx + spins[m + 1] * ny + spins[m + 2] * nz);
        sy += share * (spins[m + 3] * nx + spins[m + 4] * ny + spins[m + 5] * nz);
        sz += share * (spins[m + 6] * nx + spins[m + 7] * ny + spins[m + 8] * nz);
      }
      places[v * 3] = px;
      places[v * 3 + 1] = py;
      places[v * 3 + 2] = pz;
      slopes[v * 3] = sx;
      slopes[v * 3 + 1] = sy;
      slopes[v * 3 + 2] = sz;
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
  return {
    mesh,
    drape,
    ruffle(at: Vec, reach: number, lay: number) {
      const places = position.array;
      for (let v = 0; v < count; v++) {
        const x = places[v * 3] - at[0];
        const y = places[v * 3 + 1] - at[1];
        const z = places[v * 3 + 2] - at[2];
        const apart = Math.sqrt(x * x + y * y + z * z);
        if (apart > reach) continue;
        nap[v] += (lay - nap[v]) * Math.min(1, 2.2 * (1 - apart / reach));
        ruffled = true;
      }
    },
    smooth(delta: number) {
      if (!ruffled) return;
      const fade = Math.exp(-delta * 0.22);
      const tints = colour.array;
      let most = 0;
      for (let v = 0; v < count; v++) {
        nap[v] *= fade;
        most = Math.max(most, Math.abs(nap[v]));
        tints[v * 3] = tints[v * 3 + 1] = tints[v * 3 + 2] = 1 + nap[v] * trail;
      }
      colour.needsUpdate = true;
      ruffled = most > 0.01;
    }
  };
};
export type PlushCoat = Awaited<ReturnType<typeof dressPlush>>;
