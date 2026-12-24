import type { Vec } from './plush-body';

const radius = 0.028;
const press = 0.007;
const follows = 18;
const leap = 0.012;
const lands = 0.16;
const leaves = 0.09;

export const createPalm = () => {
  let at: Vec | undefined;
  let into: Vec = [0, 0, -1];
  let firm = 0;
  const still: Vec = [0, 0, 0];
  const touch = (point: Vec, moved: Vec) => ({
    point,
    moved,
    radius,
    firm: firm * firm * (3 - 2 * firm),
    length: Math.hypot(...moved),
    at: point.map((v, k) => v + into[k] * (press - radius)) as Vec
  });
  return {
    follow(surface: Vec | undefined, ray: Vec, dt: number) {
      const deeper =
        surface && at ? surface.reduce((sum, v, k) => sum + (v - at![k]) * ray[k], 0) : 0;
      if (at && (!surface || Math.abs(deeper) > leap)) {
        firm -= dt / leaves;
        if (firm > 0) return touch(at, still);
        at = undefined;
      }
      if (!surface) return undefined;
      if (!at) {
        at = [...surface];
        firm = 0;
      }
      into = ray;
      const ease = 1 - Math.exp(-follows * dt);
      const moved = surface.map((v, k) => (v - at![k]) * ease) as Vec;
      at = at.map((v, k) => v + moved[k]) as Vec;
      firm = Math.min(1, firm + dt / lands);
      return touch(at, moved);
    }
  };
};
