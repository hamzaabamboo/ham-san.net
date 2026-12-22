import * as THREE from 'three';
import type { Parts, Point } from './parts';
import { clear, matte } from './mattes';
import { lathe } from './sculpt';

const mug = (room: Parts, [x, y, z]: Point, tint: number, turn: number) => {
  const cup = room.group('Mug', 'hobbies');
  cup.root.position.set(x, y, z);
  cup.root.rotation.y = turn;
  cup.mesh(
    lathe([
      [0.001, 0.001],
      [0.032, 0.001],
      [0.037, 0.006],
      [0.039, 0.084],
      [0.0365, 0.085],
      [0.035, 0.008],
      [0.001, 0.006]
    ]),
    matte(tint, 0.3),
    [0, 0, 0]
  );
  const handle = cup.mesh(
    new THREE.TorusGeometry(0.023, 0.0052, 12, 28, Math.PI),
    matte(tint, 0.3),
    [0.036, 0.044, 0]
  );
  handle.rotation.z = -Math.PI / 2;
  cup.drum(matte(0xf8f4ea, 0.4), [0, 0.06, 0], 0.0393, 0.012, 'y', 48);
};

const ringFan = (room: Parts) => {
  const fan = room.group('Ring fan', 'hobbies');
  fan.root.position.set(3.2, 1.79, -1.5);
  fan.root.rotation.set(-0.08, -Math.PI / 2, 0, 'YXZ');
  const ring = new THREE.Shape();
  ring.absarc(0, 0, 0.135, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.117, 0, Math.PI * 2, true);
  ring.holes.push(hole);
  fan.mesh(
    new THREE.ExtrudeGeometry(ring, { depth: 0.003, bevelEnabled: false, curveSegments: 48 }),
    matte(0x49aee6, 0.35),
    [0, 0, 0]
  );
  fan.drum(clear(0xe9f3f8, 0.26), [0, 0, 0.0015], 0.117, 0.002, 'z', 48);
  for (const [x, y, size] of [
    [-0.03, 0.082, 0.007],
    [0.07, 0.05, 0.009],
    [0.048, -0.02, 0.006],
    [0.082, 0.0, 0.006]
  ]) {
    const star = fan.box(matte(0xe9c354, 0.35), [x, y, 0.004], [size, size, 0.001]);
    star.rotation.z = Math.PI / 4;
  }
  const hair = matte(0x3a2a2a, 0.6);
  const skin = matte(0xf6d3bd, 0.6);
  const disc = (surface: THREE.Material, x: number, y: number, z: number, w: number, h: number) =>
    fan.mesh(new THREE.CircleGeometry(1, 40), surface, [x, y, z]).scale.set(w, h, 1);
  disc(hair, -0.032, 0.018, 0.0036, 0.033, 0.036);
  disc(matte(0xf4f2ee, 0.6), -0.03, -0.062, 0.0038, 0.048, 0.044);
  disc(skin, -0.031, 0.01, 0.0042, 0.022, 0.027);
  const fringe = fan.mesh(
    new THREE.CircleGeometry(0.028, 40, Math.PI * 0.08, Math.PI * 0.84),
    hair,
    [-0.031, 0.018, 0.0046]
  );
  fringe.scale.y = 0.9;
};

const tin = (room: Parts) => {
  const box = room.group('Round tin', 'hobbies');
  box.drum(matte(0xf4f3f8, 0.3), [2.975, 1.4675, -0.6], 0.036, 0.033, 'y', 56);
  box.drum(matte(0xdcd8ec, 0.3), [2.975, 1.4848, -0.6], 0.0335, 0.0016, 'y', 56);
};

export const trinkets = (room: Parts) => {
  mug(room, [3.1, 1.747, 0.375], 0x4d86c9, 2.2);
  mug(room, [3.195, 1.805, 0.385], 0xf2c94a, 2.8);
  ringFan(room);
  tin(room);
};
