import * as THREE from 'three';
import type { Point } from './parts';

const pitch = 0.0052;
const share = 0.68;
const thick = 0.00055;
const faces = [
  [0, 2, 3],
  [0, 3, 4],
  [0, 4, 5],
  [0, 5, 2],
  [1, 3, 2],
  [1, 4, 3],
  [1, 5, 4],
  [1, 2, 5]
];

export const stitches = (path: Point[], out: (at: THREE.Vector3) => THREE.Vector3) => {
  const line = new THREE.CatmullRomCurve3(
    path.map((point) => new THREE.Vector3(...point)),
    false,
    'centripetal'
  );
  line.arcLengthDivisions = path.length * 12;
  const long = line.getLength();
  const count = Math.max(1, Math.round(long / pitch));
  const positions: number[] = [];
  const normals: number[] = [];
  for (let i = 0; i < count; i++) {
    const from = line.getPointAt((i + (1 - share) / 2) / count);
    const to = line.getPointAt((i + (1 + share) / 2) / count);
    const middle = from.clone().lerp(to, 0.5);
    const up = out(middle).normalize();
    const side = to.clone().sub(from).cross(up).setLength(thick);
    up.multiplyScalar(thick);
    const corners = [
      from,
      to,
      middle.clone().add(up),
      middle.clone().add(side),
      middle.clone().sub(up),
      middle.clone().sub(side)
    ];
    for (const face of faces)
      for (const corner of face) {
        positions.push(...corners[corner].toArray());
        normals.push(...corners[corner].clone().sub(middle).normalize().toArray());
      }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2)
  );
  return geometry;
};
