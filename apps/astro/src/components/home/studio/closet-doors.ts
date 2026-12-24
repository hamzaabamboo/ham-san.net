import * as THREE from 'three';
import type { Parts } from './parts';
import { Mechanism } from './workings';

export const doorway = { open: 0 };

const [left, right] = [1.402, 3.218];
const leaf = (right - left) / 4;
const [thick, tall, middle, track] = [0.032, 2.126, 1.09, 1.776];
const travel = 0.43;
const folded = 1.45;
const parked = 1.728;

const pair = (hall: Parts, side: number) => {
  const direction = side ? -1 : 1;
  const [inner, outer] = ['hinge', 'handle'].map((name) => {
    const panel = hall.group(`Closet leaf ${side + 1} ${name}`, 'closet');
    panel.box(
      'veneer',
      [(direction * leaf) / 2, middle, -thick / 2],
      [leaf - 0.004, tall, thick],
      0.006,
      2
    );
    const [edge, face] = [0.034, -thick - 0.0022];
    const wide = leaf - 0.004;
    const across = (direction * leaf) / 2;
    for (const side of [-1, 1])
      panel.box(
        'veneer',
        [across + side * (wide / 2 - edge / 2), middle, face],
        [edge, tall - 0.004, 0.0044],
        0.0016,
        2
      );
    for (const y of [middle - tall / 2 + 0.05, middle + 0.02, middle + tall / 2 - 0.045])
      panel.box('veneer', [across, y, face], [wide - edge * 2, 0.07, 0.0044], 0.0016, 2);
    return panel;
  });
  inner.box('rubber', [direction * leaf, middle, -0.006], [0.009, tall, 0.009]);
  inner.box('rubber', [0, middle, -0.006], [0.009, tall, 0.009]);
  for (const y of [0.3, middle, 1.88])
    inner.box('rubber', [direction * leaf, y, -0.008], [0.007, 0.075, 0.018], 0.002);
  if (!side) outer.box('veneer', [direction * leaf, middle, -0.006], [0.014, tall, 0.01]);
  const bow = new THREE.CatmullRomCurve3(
    [
      [-0.085, 0.002],
      [-0.07, -0.02],
      [0, -0.032],
      [0.07, -0.02],
      [0.085, 0.002]
    ].map(([y, z]) => new THREE.Vector3(0, y, z))
  );
  outer.mesh(new THREE.TubeGeometry(bow, 24, 0.0062, 10), 'chrome', [
    direction * 0.045,
    1.02,
    -thick
  ]);
  return (pivot: number, angle: number) => {
    inner.root.position.set(pivot, 0, track);
    inner.root.rotation.y = direction * angle;
    outer.root.position.set(
      pivot + direction * leaf * Math.cos(angle),
      0,
      track - leaf * Math.sin(angle)
    );
    outer.root.rotation.y = -direction * angle;
  };
};

export const closetDoors = (hall: Parts) => {
  const latches = [1, 2].map((number) => {
    const latch = new THREE.Object3D();
    latch.name = `Closet latch ${number}`;
    return latch;
  });
  const ease = THREE.MathUtils.smoothstep;
  let shown = -1;
  const swing = new Mechanism(() => {
    const open = Math.min(1, Math.abs(latches[0].position.x) / travel);
    doorway.open = open;
    if (open === shown) return;
    shown = open;
    near(left + 0.032 * ease(open, 0, 0.55), folded * ease(open, 0, 0.55));
    far(THREE.MathUtils.lerp(right, parked, ease(open, 0.09, 0.97)), folded * ease(open, 0, 0.75));
  });
  hall.root.add(swing, ...latches);
  const [near, far] = [pair(hall, 0), pair(hall, 1)];
  return latches;
};
