import * as THREE from 'three';
import type { Pose } from './crew';

const { clamp, euclideanModulo, lerp, smootherstep } = THREE.MathUtils;
const landing = 0.13;

export type Hop = {
  to: THREE.Vector3;
  high: number;
  beats?: number;
  flip?: number;
  front?: boolean;
  landed?: () => void;
};

export const nearestTurn = (from: number, to: number) =>
  from + euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;

export const pressed = (edge: number) => {
  const deep = clamp(1 - edge / landing, 0, 1);
  return deep * deep * (3 - 2 * deep);
};

export const hopping = (start: THREE.Vector3, turn: number, hops: Hop[]) => {
  let clock = 0;
  let from = start;
  const legs = hops.map((hop) => {
    const { to, beats = 1, front } = hop;
    const [x, z] = [to.x - from.x, to.z - from.z];
    const moves = !front && Math.hypot(x, z) > 0.03;
    const heading = moves ? Math.atan2(x, z) : undefined;
    const leg = { ...hop, from, beats, begins: clock, heading };
    clock += beats;
    from = to;
    return leg;
  });
  let at = 0;
  let yaw = turn;
  let heading = turn;
  const spot = new THREE.Vector3();
  return {
    long: clock,
    pose(beat: number, view: number): Pose {
      while (at < legs.length - 1 && beat >= legs[at + 1].begins) {
        const arrived = legs[at++];
        heading = nearestTurn(heading, arrived.heading ?? view);
        yaw = heading;
        arrived.landed?.();
      }
      const leg = legs[at];
      const passed = clamp(beat - leg.begins, 0, leg.beats);
      const flown = clamp((passed - 0.1) / (leg.beats - 0.2), 0, 1);
      const close = Math.min(passed, leg.beats - passed);
      const down = pressed(close);
      spot.lerpVectors(leg.from, leg.to, flown);
      spot.y += 4 * leg.high * flown * (1 - flown);
      heading = nearestTurn(heading, leg.heading ?? view);
      return {
        at: spot,
        yaw: lerp(yaw, heading, smootherstep(flown, 0, 0.7)),
        squash: 1 - 0.26 * down + 0.1 * (1 - down) * Math.abs(1 - 2 * flown),
        flip: (leg.flip ?? 0) * smootherstep(flown, 0.08, 0.92)
      };
    }
  };
};
export type Hopping = ReturnType<typeof hopping>;
