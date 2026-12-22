import * as THREE from 'three';
import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { outline, slab } from './sculpt';

export const whiteCat = (room: Parts, at: Point, turn: number, size: number) => {
  const cat = room.group('White cat plush', 'nesoberi');
  cat.root.position.set(...at);
  cat.root.rotation.y = turn;
  cat.root.scale.setScalar(size);
  const fur = matte(0xf4f1ec, 0.9);
  const pink = matte(0xf2a7b2, 0.8);
  const dark = matte(0x2b2624, 0.25);
  const ball = (surface: THREE.Material, center: Point, radius: Point, tilt: Point = [0, 0, 0]) => {
    const mesh = cat.mesh(new THREE.SphereGeometry(1, 56, 36), surface, center);
    mesh.scale.set(...radius);
    mesh.rotation.set(...tilt);
  };
  ball(fur, [-0.2, 0.25, -0.3], [0.44, 0.25, 0.36], [0, 0.35, 0]);
  ball(fur, [0.08, 0.58, 0.02], [0.43, 0.37, 0.36]);
  for (const side of [-1, 1]) {
    const x = 0.08 + side * 0.27;
    const ear = outline(
      [
        [-0.15, -0.12],
        [0.15, -0.12],
        [0.09, 0.1],
        [0, 0.2],
        [-0.09, 0.1]
      ],
      0.6
    );
    const shell = cat.mesh(slab(ear, 0.13, 0.05, 6), fur, [x, 0.89, 0.02]);
    shell.rotation.z = -side * 0.42;
    const inner = cat.mesh(slab(ear, 0.03, 0.012, 4), pink, [x, 0.885, 0.085]);
    inner.rotation.z = -side * 0.42;
    inner.scale.setScalar(0.6);
    ball(dark, [0.08 + side * 0.165, 0.6, 0.342], [0.036, 0.042, 0.022]);
    ball(matte(0xffffff, 0.3), [0.09 + side * 0.165, 0.617, 0.361], [0.01, 0.011, 0.007]);
    ball(fur, [0.08 + side * 0.072, 0.47, 0.345], [0.095, 0.078, 0.07]);
    ball(fur, [0.04 + side * 0.2, 0.09, 0.22], [0.14, 0.09, 0.2], [0, side * 0.15, 0]);
    for (const [rise, lift] of [
      [0.03, 0.05],
      [0, 0],
      [-0.03, -0.05]
    ])
      cat.rod(
        fur,
        [0.08 + side * 0.13, 0.48 + rise, 0.385],
        [0.08 + side * 0.36, 0.48 + rise + lift, 0.36],
        0.0045,
        8
      );
  }
  ball(pink, [0.08, 0.535, 0.405], [0.034, 0.023, 0.02]);
  const tail = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, 0.12, -0.45),
    new THREE.Vector3(-0.66, 0.1, -0.2),
    new THREE.Vector3(-0.6, 0.085, 0.08),
    new THREE.Vector3(-0.42, 0.08, 0.2)
  ]);
  cat.mesh(new THREE.TubeGeometry(tail, 48, 0.075, 20), fur, [0, 0, 0]);
  ball(fur, [-0.42, 0.08, 0.2], [0.075, 0.075, 0.075]);
};
