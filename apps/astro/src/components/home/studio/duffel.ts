import * as THREE from 'three';
import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { surface } from './sculpt';

const [halfLong, halfDeep, tall] = [0.215, 0.125, 0.25];

const ring = (u: number, high: number, inset: number): Point => {
  const angle = u * Math.PI * 2;
  const round = (n: number) => Math.sign(n) * Math.abs(n) ** 0.55;
  const swell = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, high * 1.1)) - 0.1 * high ** 3;
  const along = round(Math.cos(angle)) * (halfLong * swell - inset);
  const across = round(Math.sin(angle)) * (halfDeep * swell * (1 - 0.12 * high ** 2) - inset);
  const slope = 0.045 * high ** 4 * (along / halfLong) + 0.012 * high ** 4 * Math.cos(angle * 2);
  const crease = 0.003 * Math.sin(angle * 9 + high * 7) * high;
  return [along + crease, high * tall + slope, across + crease];
};

export const duffel = (room: Parts, at: Point, turn: number) => {
  const bag = room.group('Duffel bag');
  bag.root.position.set(...at);
  bag.root.rotation.y = turn;
  const canvas = matte(0x202125, 0.88, true);
  const strap = matte(0x2a2f3d, 0.8);
  const outer = surface(160, 40, (u, v) => {
    const curl = Math.min(1, v / 0.12);
    const point = ring(
      u,
      Math.max(0, (v - 0.12) / 0.88),
      0.03 * (1 - Math.sin((curl * Math.PI) / 2))
    );
    point[1] += 0.018 * (1 - Math.cos((curl * Math.PI) / 2)) * (1 - v) + 0.002;
    return point;
  });
  bag.mesh(outer, canvas, [0, 0, 0]);
  const lining = surface(160, 24, (u, v) => ring(u, 1 - v * 0.66, 0.006 + 0.012 * v));
  bag.mesh(lining, matte(0x7a4fb0, 0.8, true), [0, 0, 0]);
  const floor = surface(96, 6, (u, v) => {
    const [x, y, z] = ring(u, 0.36, 0.017);
    return [x * v, y + 0.004 * Math.sin(u * 19) * v, z * v];
  });
  bag.mesh(floor, matte(0x7a4fb0, 0.8, true), [0, 0, 0]);
  const rim = new THREE.CatmullRomCurve3(
    Array.from({ length: 90 }, (_, i) => new THREE.Vector3(...ring(i / 90, 1, 0.002))),
    true
  );
  bag.mesh(new THREE.TubeGeometry(rim, 240, 0.0042, 10, true), matte(0xe9e2bb, 0.6), [0, 0, 0]);
  for (const side of [-1, 1]) {
    const z = side * (halfDeep + 0.004);
    const handle = new THREE.CatmullRomCurve3(
      [
        [-0.085, 0.1, 0.004],
        [-0.085, 0.19, 0.004],
        [-0.075, 0.262, 0.018],
        [-0.035, 0.318, 0.036],
        [0.035, 0.32, 0.036],
        [0.075, 0.268, 0.018],
        [0.085, 0.19, 0.004],
        [0.085, 0.1, 0.004]
      ].map(([x, y, out]) => new THREE.Vector3(x, y, z + side * out * (y > 0.24 ? 1 : 0.6)))
    );
    bag.mesh(new THREE.TubeGeometry(handle, 90, 0.0085, 12), strap, [0, 0, 0]);
  }
  const ball = new THREE.Vector3(0.075, 0.185, 0.02);
  bag.mesh(new THREE.SphereGeometry(0.0335, 48, 32), matte(0xb9d134, 0.95), ball.toArray());
  const seam = new THREE.CatmullRomCurve3(
    Array.from({ length: 64 }, (_, i) => {
      const t = (i / 64) * Math.PI * 2;
      return new THREE.Vector3(
        0.75 * Math.cos(t) + 0.25 * Math.cos(3 * t),
        2 * Math.sqrt(0.75 * 0.25) * Math.sin(2 * t),
        0.75 * Math.sin(t) - 0.25 * Math.sin(3 * t)
      ).setLength(0.0336);
    }),
    true
  );
  bag.mesh(new THREE.TubeGeometry(seam, 160, 0.0009, 6, true), matte(0xf3f4ea), ball.toArray());
};
