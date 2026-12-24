import * as THREE from 'three';

type Mould = { sign: Int8Array; normal: Float32Array };
const moulds = new Map<number, Mould>();
const faces = [
  [2, -1, 1, 1],
  [2, 1, 1, 1],
  [0, 1, 2, -1],
  [0, 1, 2, 1],
  [0, 1, 1, 1],
  [0, -1, 1, 1]
];

const mouldFor = (bevel: number) => {
  const known = moulds.get(bevel);
  if (known) return known;
  const steps = bevel * 2 + 1;
  const { position } = new THREE.BoxGeometry(1, 1, 1, steps, steps, steps).toNonIndexed()
    .attributes;
  const mould: Mould = {
    sign: new Int8Array(position.count * 3),
    normal: new Float32Array(position.count * 3)
  };
  const inset = 0.5 / steps;
  const lean = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const at = [position.getX(i), position.getY(i), position.getZ(i)];
    const sign = at.map(Math.sign);
    lean.fromArray(at.map((value, axis) => value - sign[axis] * inset)).normalize();
    mould.sign.set(sign, i * 3);
    lean.toArray(mould.normal, i * 3);
  }
  moulds.set(bevel, mould);
  return mould;
};

export const roundedBox = (size: [number, number, number], bevel: number, radius: number) => {
  const { sign, normal } = mouldFor(bevel);
  const inner = size.map((side) => side / 2 - radius);
  const place = new Float32Array(sign.length);
  const uv = new Float32Array((sign.length / 3) * 2);
  for (let i = 0; i < place.length; i++) place[i] = inner[i % 3] * sign[i] + normal[i] * radius;
  const perFace = sign.length / 3 / 6;
  for (let i = 0; i < sign.length / 3; i++) {
    const [across, right, up, top] = faces[Math.floor(i / perFace)];
    uv[i * 2] = 0.5 + (right * place[i * 3 + across]) / size[across];
    uv[i * 2 + 1] = 0.5 + (top * place[i * 3 + up]) / size[up];
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(place, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal.slice(), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geometry;
};
