import * as THREE from 'three';
import { dye, sheet } from './dye';
import type { Point } from './parts';
import { stitches } from './stitches';

type Place = (x: number, y: number, lift: number) => Point;

export const zip = (place: Place, half: number, y: number, tape: number, thread: number) => {
  const metal = 0x8d939c;
  const lane = (halfTall: number, lift: number, wide = half) =>
    sheet(40, 2, (u, v) => place((0.5 - u) * 2 * wide, y + (v - 0.5) * 2 * halfTall, lift));
  const border = (dx: number, dy: number): Point[] => {
    const corners: [number, number][] = [
      [-dx, -dy],
      [dx, -dy],
      [dx, dy],
      [-dx, dy],
      [-dx, -dy]
    ];
    return corners.slice(1).flatMap(([x, top], i) => {
      const [fromX, fromY] = corners[i];
      const steps = Math.max(2, Math.round(Math.abs(x - fromX) / 0.02));
      return Array.from({ length: steps }, (_, k) =>
        place(fromX + ((x - fromX) * k) / steps, y + fromY + ((top - fromY) * k) / steps, 0.0016)
      );
    });
  };
  const outward = () => new THREE.Vector3(0, 0, -1);
  const teeth = Array.from({ length: Math.round((half * 2) / 0.0024) }, (_, i) =>
    dye(new THREE.BoxGeometry(0.0013, 0.0034, 0.0016), metal, {
      at: place(-half + 0.0012 + i * 0.0024, y + (i % 2 ? 0.0008 : -0.0008), 0.0018)
    })
  );
  const pull = place(half - 0.018, y, 0.0036);
  const slider = [
    dye(new THREE.BoxGeometry(0.011, 0.0092, 0.003), metal, { at: pull }),
    dye(new THREE.TorusGeometry(0.0028, 0.0007, 8, 20), metal, {
      at: [pull[0] - 0.0055, pull[1] - 0.003, pull[2] - 0.002]
    }),
    dye(new THREE.CapsuleGeometry(0.0032, 0.017, 6, 14), metal, {
      at: [pull[0] - 0.0062, pull[1] - 0.0165, pull[2] - 0.0014],
      turn: [0.05, 0, 0.08],
      scale: [1, 1, 0.32]
    })
  ];
  return {
    cloth: [
      dye(lane(0.0105, 0.0009, half + 0.006), tape),
      dye(lane(0.0052, 0.0013), 0x8f8674),
      dye(stitches(border(half + 0.0035, 0.0083), outward), thread)
    ],
    metal: [...teeth, ...slider]
  };
};
