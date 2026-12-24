import * as THREE from 'three';

const [left, right, back, front] = [-1.8, 3.29, -1.92, 1.86];
const scale = 220;
const [wide, deep] = [Math.round((right - left) * scale), Math.round((front - back) * scale)];
type Mark = {
  x: number;
  z: number;
  w: number;
  d: number;
  soft: number;
  dark: number;
  turn?: number;
};

const legs = (xs: number[], zs: number[], size: number): Mark[] =>
  xs.flatMap((x) => zs.map((z) => ({ x, z, w: size, d: size, soft: 0.035, dark: 0.85 })));

const planned: Mark[] = [
  ...legs([1.703, 2.267], [-0.892, -0.328], 0.06),
  { x: 1.985, z: -0.61, w: 0.62, d: 0.62, soft: 0.2, dark: 0.42 },
  ...legs([0.506, 1.084], [-1.813, -1.49], 0.03),
  { x: 0.795, z: -1.65, w: 0.6, d: 0.34, soft: 0.14, dark: 0.55 },
  ...[-0.23, -1.34].map((z) => ({ x: -1.45, z, w: 0.62, d: 0.07, soft: 0.045, dark: 0.8 })),
  { x: -1.45, z: -0.79, w: 0.72, d: 1.5, soft: 0.26, dark: 0.34 },
  { x: -1.48, z: 0.58, w: 0.4, d: 1, soft: 0.2, dark: 0.24 },
  { x: 3.08, z: -0.495, w: 0.4, d: 2.42, soft: 0.05, dark: 0.8 },
  { x: 3.05, z: -0.495, w: 0.46, d: 2.44, soft: 0.17, dark: 0.42 },
  ...legs([0.22, 0.64], [1.45, 1.81], 0.03),
  { x: 0.43, z: 1.63, w: 0.44, d: 0.38, soft: 0.13, dark: 0.45 },
  { x: 0.745, z: back + 0.01, w: right - left, d: 0.03, soft: 0.07, dark: 0.5 },
  { x: 0.745, z: front - 0.01, w: right - left, d: 0.03, soft: 0.07, dark: 0.5 },
  { x: left + 0.01, z: -0.03, w: 0.03, d: front - back, soft: 0.07, dark: 0.5 },
  { x: right - 0.01, z: -0.03, w: 0.03, d: front - back, soft: 0.07, dark: 0.5 }
];
const skipped = new Set(['Floor', 'Room', 'Throw mat', 'Desk', 'Library', 'Low table', 'Darts']);
const standing = 0.05;

const footprints = (room: THREE.Object3D): Mark[] => {
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const middle = new THREE.Vector3();
  const marks: Mark[] = [];
  const consider = (object: THREE.Object3D) => {
    if (skipped.has(object.name) || !object.name) return;
    box.setFromObject(object);
    if (box.isEmpty() || box.min.y > standing || box.min.y < -0.02) return;
    box.getSize(size);
    box.getCenter(middle);
    if (Math.max(size.x, size.z) > 1.15 || Math.min(size.x, size.z) < 0.03) return;
    const low = Math.min(1, 0.35 + size.y);
    marks.push(
      { x: middle.x, z: middle.z, w: size.x * 0.8, d: size.z * 0.8, soft: 0.05, dark: 0.6 },
      { x: middle.x, z: middle.z, w: size.x * 0.98, d: size.z * 0.98, soft: 0.13, dark: 0.36 * low }
    );
  };
  room.children.forEach((child) => {
    consider(child);
    if (!child.name.startsWith('Item ')) child.children.forEach(consider);
  });
  return marks;
};

export const contactShadows = (room: THREE.Object3D) => {
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = deep;
  const pen = canvas.getContext('2d')!;
  const far = 20000;
  for (const { x, z, w, d, soft, dark } of [...planned, ...footprints(room)]) {
    pen.save();
    pen.shadowColor = `rgb(38 20 6 / ${dark})`;
    pen.shadowBlur = soft * scale * 2;
    pen.shadowOffsetX = far;
    pen.fillStyle = '#000';
    pen.beginPath();
    const round = Math.min(w, d) * 0.3 * scale;
    pen.roundRect(
      (x - left - w / 2) * scale - far,
      (z - back - d / 2) * scale,
      w * scale,
      d * scale,
      round
    );
    pen.fill();
    pen.restore();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(right - left, front - back).rotateX(-Math.PI / 2),
    material
  );
  mesh.name = 'Contact shadows';
  mesh.position.set((left + right) / 2, 0.0025, (back + front) / 2);
  mesh.raycast = () => {};
  mesh.renderOrder = 1;
  return mesh;
};
