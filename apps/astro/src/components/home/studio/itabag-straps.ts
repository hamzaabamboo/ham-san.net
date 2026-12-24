import * as THREE from 'three';
import { dye, sew, strap } from './dye';
import { sizeOf, weigh, type Limp } from './loose';
import { pause, type Point } from './parts';
import { stitches } from './stitches';
import type { Tote } from './tote';

const width = 0.027;
const thick = 0.0036;
const { clamp, smoothstep } = THREE.MathUtils;

const patch = (x: number, y: number, place: (x: number, y: number, lift: number) => Point) => {
  const lift = thick / 2 + 0.0024;
  const [w, h] = [width / 2 - 0.0035, 0.0125];
  const at = (dx: number, dy: number) => place(x + dx, y + dy, lift);
  return [
    [at(-w, -h), at(w, -h), at(w, h), at(-w, h), at(-w, -h)],
    [at(-w, -h), at(w, h)],
    [at(w, -h), at(-w, h)]
  ];
};

export const itabagStraps = async (bag: Tote, cloth: number, thread: number) => {
  const ahead = (x: number, y: number, lift: number) => bag.on(x, y, lift);
  const behind = (x: number, y: number, lift: number) => bag.behind(x, y, lift);
  const handle: Point[] = [
    ahead(-0.088, 0.275, 0.002),
    ahead(-0.088, 0.318, 0.003),
    [-0.092, 0.352, 0.018],
    [-0.066, 0.396, 0],
    [0.01, 0.408, -0.018],
    [0.084, 0.39, -0.006],
    [0.108, 0.352, 0.012],
    ahead(0.088, 0.316, 0.003),
    ahead(0.088, 0.275, 0.002)
  ];
  const sling: Point[] = [
    behind(-0.088, 0.228, 0.0022),
    behind(-0.088, 0.262, 0.0022),
    behind(-0.088, 0.305, 0.0024),
    [-0.094, 0.347, -0.052],
    [-0.137, 0.37, -0.04],
    [-0.184, 0.344, -0.03],
    [-0.206, 0.28, -0.025],
    [-0.211, 0.19, -0.021],
    [-0.213, 0.128, -0.018],
    [-0.218, 0.107, -0.017],
    [-0.228, 0.099, -0.016],
    [-0.238, 0.107, -0.016],
    [-0.242, 0.128, -0.016],
    [-0.24, 0.19, -0.018],
    [-0.234, 0.28, -0.024],
    [-0.202, 0.366, -0.035],
    [-0.13, 0.404, -0.046],
    [-0.03, 0.41, -0.056],
    [0.055, 0.386, -0.061],
    [0.087, 0.342, -0.056],
    behind(0.088, 0.3, 0.0024),
    behind(0.088, 0.262, 0.0022),
    behind(0.088, 0.228, 0.0022)
  ];
  const turned =
    (from: number, to: number) =>
    (t: number): Point => {
      const turn = smoothstep(Math.min(t, 1 - t), from, to);
      return [1 - turn, 0, turn];
    };
  const make = (path: Point[], across: (t: number) => Point, steps: number) => {
    const band = strap(path, width, thick, across, steps);
    const line = new THREE.CatmullRomCurve3(
      path.map((point) => new THREE.Vector3(...point)),
      false,
      'centripetal'
    );
    const edges = [-1, 1].flatMap((edge) =>
      [-1, 1].map((face) => {
        const rail = Array.from({ length: steps + 1 }, (_, i) => {
          const t = 0.004 + (0.992 * i) / steps;
          const along = line.getTangentAt(t);
          const side = new THREE.Vector3(...across(t));
          side.addScaledVector(along, -side.dot(along)).normalize();
          const out = along.cross(side).multiplyScalar(face);
          const at = line.getPointAt(t).addScaledVector(side, edge * (width / 2 - 0.0034));
          return { at: at.addScaledVector(out, thick * 0.43).toArray(), out };
        });
        let near = 0;
        return stitches(
          rail.map(({ at }) => at),
          (at) => {
            const reach = (i: number) => at.distanceToSquared(line.getPointAt(i / steps));
            while (near < steps && reach(near + 1) < reach(near)) near++;
            return rail[near].out.clone();
          }
        );
      })
    );
    return [dye(band, cloth), ...edges.map((edge) => dye(edge, thread))];
  };
  const front = make(handle, turned(0.05, 0.18), 90);
  await pause();
  const back = make(sling, turned(0.1, 0.19), 180);
  const seams = [-0.088, 0.088]
    .flatMap((x) => patch(x, 0.243, behind))
    .map((path) =>
      dye(
        stitches(path, () => new THREE.Vector3(0, 0, -1)),
        thread
      )
    );
  return { front, back, seams };
};

type Feel = Pick<Limp, 'lever' | 'stiff' | 'drag' | 'x' | 'z'>;

export const limpTogether = (
  groups: {
    pieces: THREE.BufferGeometry[];
    heavy: (x: number, y: number, z: number) => number;
    feel: Feel;
  }[]
) => {
  let start = 0;
  const ranges = groups.map(({ pieces }) => {
    const count = sizeOf(pieces);
    start += count;
    return { start: start - count, count };
  });
  const geometry = sew(groups.flatMap(({ pieces }) => pieces));
  const limp: Limp[] = groups.map(({ heavy, feel }, i) => ({
    ...ranges[i],
    ...feel,
    weight: weigh(geometry, ranges[i], heavy)
  }));
  return { geometry, limp };
};

export const handleHangs = (_: number, y: number) => clamp((y - 0.318) / 0.09, 0, 1) ** 1.3;
export const slingHangs = (x: number, y: number) => {
  const side = 1 - smoothstep(x, -0.205, -0.175);
  const top = smoothstep(x, -0.2, -0.13) * (1 - smoothstep(x, 0.05, 0.085));
  return (
    side * clamp((0.36 - y) / 0.26, 0, 1) ** 1.4 + 0.55 * top * clamp((y - 0.345) / 0.065, 0, 1)
  );
};
