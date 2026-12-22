import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { matte } from './mattes';
import { Parts, pause, type Point } from './parts';
import { outline, slab, surface } from './sculpt';

const stone = 'cream';
const shell = 'porcelain';
const dark = 'foam';
const steel = 'aluminium';

const hoop = (
  kit: Parts,
  surface: typeof stone | typeof shell | typeof steel,
  center: Point,
  radius: number,
  thickness: number,
  axis: 'x' | 'y' | 'z' = 'y'
) => {
  const mesh = kit.mesh(new THREE.TorusGeometry(radius, thickness, 5, 26), surface, center);
  if (axis === 'x') mesh.rotation.y = Math.PI / 2;
  if (axis === 'y') mesh.rotation.x = Math.PI / 2;
  return mesh;
};

const fuse = (group: THREE.Group) => {
  const pieces: THREE.BufferGeometry[] = [];
  group.updateMatrixWorld(true);
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    geometry.applyMatrix4(mesh.matrixWorld);
    const { color } = mesh.material as THREE.MeshStandardMaterial;
    const count = geometry.attributes.position.count;
    const colours = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(colours, i * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    geometry.clearGroups();
    pieces.push(geometry);
  });
  return mergeGeometries(pieces);
};

const vessel = (name: string) => {
  const mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      side: THREE.DoubleSide
    })
  );
  mesh.name = name;
  mesh.receiveShadow = true;
  mesh.visible = false;
  return mesh;
};

const shellOf = (room: Parts, stucco: THREE.Material) => {
  const frame = room.group('Balcony');
  frame.box(stucco, [-0.75, -0.058, -2.58], [2.56, 0.12, 1.32]);
  frame.box(stucco, [-0.75, 2.635, -2.57], [2.56, 0.13, 1.34]);
  frame.box(stucco, [-0.75, 0.13, -3.21], [2.56, 0.3, 0.085]);
  frame.box(stucco, [-0.75, 2.46, -2.02], [2.56, 0.24, 0.08]);
  for (const x of [-1.998, 0.485]) frame.box(stucco, [x, 1.28, -2.58], [0.1, 2.58, 1.3]);
  for (const y of [0.36, 1.086]) frame.box(stucco, [-0.75, y, -3.19], [2.56, 0.04, 0.05], 0.008);
  for (let i = 0; i < 20; i++)
    frame.box(stucco, [-1.9 + i * 0.12, 0.72, -3.19], [0.018, 0.72, 0.018]);
};

const railing = (kit: Parts) => {
  kit.box(stone, [-0.7565, 1.065, -3.19], [2.383, 0.15, 0.062], 0.012, 2);
  for (const x of [-1.9, -0.98, -0.06, 0.4])
    kit.box(stone, [x, 0.63, -3.192], [0.05, 0.74, 0.05], 0.006);
  kit.box(stone, [-1.45, 0.64, -3.15], [0.88, 0.62, 0.016], 0.004);
  for (const y of [0.35, 0.93]) kit.box(stone, [-1.45, y, -3.14], [0.88, 0.03, 0.014], 0.003);
  for (const x of [-1.875, -1.025]) kit.box(stone, [x, 0.64, -3.14], [0.03, 0.62, 0.014], 0.003);
  for (const x of [-1.84, -1.06])
    for (const y of [0.4, 0.88]) kit.drum(steel, [x, y, -3.131], 0.008, 0.006, 'z', 10);
  for (const x of [-1.24, 0.02]) {
    kit.box(steel, [x, 1.05, -3.145], [0.06, 0.13, 0.03], 0.006);
    kit.rod(steel, [x, 1.08, -3.13], [x, 1.02, -2.93], 0.013, 12);
    const eye = hoop(kit, steel, [x, 0.965, -2.925], 0.042, 0.008, 'z');
    eye.rotation.y = 0.5;
  }
};

const floorDrain = (kit: Parts) => {
  kit.box(matte(0x9d978c, 0.9), [-0.757, 0.0025, -3.115], [2.38, 0.003, 0.075]);
  kit.drum(steel, [-0.95, 0.006, -3.09], 0.05, 0.006, 'y', 28);
  for (let i = -2; i <= 2; i++)
    kit.box(dark, [-0.95 + i * 0.017, 0.0095, -3.09], [0.006, 0.002, 0.08 - Math.abs(i) * 0.014]);
  kit.drum(shell, [-1.9, 1.28, -3.09], 0.034, 2.55, 'y', 18);
  for (const y of [0.5, 1.9]) hoop(kit, steel, [-1.9, y, -3.09], 0.036, 0.007);
};

const outdoorUnit = (kit: Parts) => {
  const [x, z] = [0.285, -2.62];
  for (const at of [-0.27, 0.27])
    kit.box(matte(0x8f8b83, 0.9), [x, 0.035, z + at], [0.32, 0.065, 0.1], 0.01);
  kit.box(shell, [x, 0.365, z], [0.27, 0.59, 0.79], 0.022, 2);
  kit.box(shell, [x, 0.667, z], [0.285, 0.022, 0.81], 0.008, 2);
  const face = x - 0.137;
  kit.drum(dark, [face, 0.36, z + 0.1], 0.232, 0.008, 'x', 40);
  for (const radius of [0.05, 0.095, 0.14, 0.185, 0.232])
    hoop(kit, shell, [face - 0.008, 0.36, z + 0.1], radius, 0.0042, 'x');
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const [dy, dz] = [Math.sin(angle), Math.cos(angle)];
    kit.rod(
      shell,
      [face - 0.011, 0.36 + dy * 0.05, z + 0.1 + dz * 0.05],
      [face - 0.011, 0.36 + dy * 0.232, z + 0.1 + dz * 0.232],
      0.0036,
      6
    );
  }
  kit.drum(shell, [face - 0.012, 0.36, z + 0.1], 0.05, 0.008, 'x', 24);
  for (let i = 0; i < 6; i++)
    kit.box(matte(0xc9c7c0, 0.7), [face, 0.2 + i * 0.05, z - 0.28], [0.004, 0.012, 0.15]);
  kit.box(matte(0xe3e0d6, 0.7), [0.4, 1.25, -2.12], [0.07, 1.9, 0.075], 0.014, 2);
  kit.rod(matte(0xe3e0d6, 0.7), [0.4, 0.32, -2.12], [0.34, 0.3, -2.25], 0.028, 14);
  const bottle = outline([
    [-0.045, 0],
    [0.045, 0],
    [0.05, 0.08],
    [0.043, 0.15],
    [0.018, 0.178],
    [-0.018, 0.178],
    [-0.043, 0.15],
    [-0.05, 0.08]
  ]);
  const body = kit.mesh(slab(bottle, 0.062, 0.02, 2), matte(0xf5f5f1, 0.4), [0.28, 0.68, -2.42]);
  body.rotation.y = -1.1;
  kit.drum(matte(0x3f9a72, 0.45), [0.28, 0.873, -2.42], 0.02, 0.04, 'y', 20);
};

const coveredWasher = (kit: Parts, phone: boolean) => {
  const cover = matte(0xeef0ef, 0.5);
  const [x, z, w, d, tall] = [-1.655, -2.72, 0.255, 0.27, 0.9];
  const ripple = (angle: number, drop: number) =>
    (0.013 * Math.sin(angle * 9 + 1.3) + 0.009 * Math.sin(angle * 17 + drop * 5)) * drop ** 0.7 +
    0.03 * drop ** 3;
  const wrap = surface(phone ? 40 : 72, phone ? 9 : 14, (u, v) => {
    const angle = u * Math.PI * 2;
    const crown = Math.min(1, v / 0.2);
    const drop = Math.max(0, (v - 0.2) / 0.8);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const square = (cos ** 8 + sin ** 8) ** -0.125;
    const reach = crown ** 0.55 * square + ripple(angle, drop) / w;
    const top = tall + 0.05 * (1 - crown ** 2) - 0.035 * crown ** 6;
    return [cos * w * reach, top - drop * (tall - 0.07), sin * d * reach];
  });
  wrap.scale(-1, 1, 1);
  wrap.computeVertexNormals();
  kit.mesh(wrap, cover, [x, 0, z]);
  const seam = Array.from({ length: 49 }, (_, i) => {
    const angle = (i / 48) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const square = (cos ** 8 + sin ** 8) ** -0.125 + 0.012;
    return new THREE.Vector3(cos * w * square, tall - 0.075, sin * d * square);
  });
  kit.mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam, true), 44, 0.0045, 4, true),
    matte(0xd5d9d9, 0.6),
    [x, 0, z]
  );
  kit.box(matte(0xdedfdc, 0.5), [x, 0.05, z], [0.46, 0.1, 0.48], 0.02, 2);
};

const slippers = (kit: Parts) => {
  const white = matte(0xf6f5f0, 0.5);
  const sole = outline([
    [-0.034, -0.12],
    [0.03, -0.122],
    [0.038, -0.03],
    [0.05, 0.06],
    [0.028, 0.128],
    [-0.018, 0.13],
    [-0.046, 0.075],
    [-0.038, -0.02]
  ]);
  for (const [x, z, yaw, mirror] of [
    [-0.63, -2.33, 0.18, 1],
    [-0.755, -2.41, -0.16, -1]
  ]) {
    const pair = kit.group('Slipper');
    const base = pair.mesh(slab(sole, 0.03, 0.01, 2), white, [0, 0.017, 0]);
    base.rotation.x = -Math.PI / 2;
    const strap = surface(14, 8, (u, v) => {
      const angle = u * Math.PI * 2;
      const thick = 0.005 * Math.cos(angle);
      const along = 0.045 * Math.sin(angle);
      const arch = Math.PI * v;
      const reach = 0.05 - along * 0.1 + thick;
      return [Math.cos(arch) * reach, 0.022 + Math.sin(arch) * (0.052 + thick), along];
    });
    const band = pair.mesh(strap, white, [0.002, 0, -0.05]);
    band.scale.x = mirror;
    pair.root.position.set(x, 0.004, z);
    pair.root.rotation.y = yaw;
    pair.root.scale.x = mirror;
  }
};

const poleHeight = 2.08;
const poleDepth = -2.76;
const dryingPole = (kit: Parts) => {
  for (const x of [-1.78, 0.28]) {
    kit.box(steel, [x, 2.56, poleDepth], [0.05, 0.02, 0.14], 0.004);
    kit.rod(steel, [x, 2.56, poleDepth], [x, poleHeight - 0.03, poleDepth], 0.011, 12);
    hoop(kit, steel, [x, poleHeight, poleDepth], 0.027, 0.007, 'x');
  }
  kit.rod(steel, [-1.93, poleHeight, poleDepth], [0.42, poleHeight, poleDepth], 0.0155, 18);
};

const washing = (kit: Parts) => {
  const peg = (x: number, color: number) => {
    for (const side of [-1, 1])
      kit.box(matte(color, 0.5), [x, -0.004, side * 0.019], [0.014, 0.075, 0.009], 0.003);
  };
  const drape = (x: number, width: number, drop: number, color: number, trim: number) => {
    const sheet = (from: number, to: number, shade: number) => {
      const cloth = new THREE.PlaneGeometry(width, to - from, 16, 12);
      const { position } = cloth.attributes;
      for (let i = 0; i < position.count; i++) {
        const u = position.getX(i) / width;
        const v = (from + to) / 2 - position.getY(i);
        const fold = Math.sin(u * 15 + 1) * 0.011 * Math.min(1, v / 0.25);
        position.setXYZ(i, position.getX(i) * (1 - v * 0.05), -v, 0.021 + fold + v * 0.012);
      }
      cloth.computeVertexNormals();
      kit.mesh(cloth, matte(shade, 0.92, true), [x, 0, 0]);
    };
    sheet(0, drop - 0.12, color);
    sheet(drop - 0.12, drop - 0.08, trim);
    sheet(drop - 0.08, drop, color);
    const back = kit.mesh(new THREE.PlaneGeometry(width, drop * 0.72), matte(color, 0.92, true), [
      x,
      -drop * 0.36,
      -0.02
    ]);
    back.castShadow = false;
    const fold = kit.mesh(
      new THREE.CylinderGeometry(0.0205, 0.0205, width, 14, 1, true, Math.PI / 2, Math.PI),
      matte(color, 0.92, true),
      [x, 0, 0]
    );
    fold.rotation.z = Math.PI / 2;
  };
  drape(-1.7, 0.34, 0.6, 0xf2efe6, 0x86aebf);
  for (const [x, color] of [
    [-1.83, 0x5fa7b5],
    [-1.57, 0x5fa7b5],
    [-1.3, 0xe5a14e],
    [-1.24, 0xe5a14e],
    [-0.42, 0x5fa7b5],
    [-0.36, 0xe5a14e],
    [-0.12, 0xf1efe8]
  ])
    peg(x, color);
};

export const balcony = (room: Parts, phone: boolean) => {
  const stucco = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  shellOf(room, stucco);
  const things = vessel('Balcony things');
  const clothes = vessel('Washing');
  clothes.position.set(0, poleHeight, poleDepth);
  room.root.add(things, clothes);
  const equip = async () => {
    const pieces: THREE.BufferGeometry[] = [];
    for (const add of [railing, floorDrain, outdoorUnit, coveredWasher, slippers, dryingPole]) {
      await pause();
      const kit = new Parts(room.palette, 'Balcony kit');
      add(kit, phone);
      pieces.push(fuse(kit.root));
    }
    await pause();
    const line = new Parts(room.palette, 'Washing line');
    washing(line);
    clothes.geometry = fuse(line.root);
    things.geometry = mergeGeometries(pieces);
    things.visible = clothes.visible = true;
  };
  void equip().catch((error: unknown) => console.error('Balcony did not build', error));
  const dye = (material: THREE.MeshStandardMaterial, night: boolean, day: Point, dark: Point) =>
    material.color.setRGB(...(night ? dark : day));
  return {
    set(night: boolean) {
      dye(stucco, night, [0.7, 0.78, 0.85], [0.115, 0.16, 0.285]);
      for (const { material } of [things, clothes])
        dye(material, night, [1.12, 1.3, 1.5], [0.25, 0.33, 0.56]);
    },
    tick(seconds: number) {
      clothes.rotation.x =
        0.035 * Math.sin(seconds * 1.15) * (0.6 + 0.4 * Math.sin(seconds * 0.23)) - 0.02;
    }
  };
};
