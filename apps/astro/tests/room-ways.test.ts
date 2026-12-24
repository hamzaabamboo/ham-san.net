import { describe, expect, test } from 'bun:test';
import { createSway } from '../src/components/home/play/sway';
import { floorplan } from '../src/components/home/studio/floorplan';
import { beside, clearAt, inside, wayTo, type Spot } from '../src/components/home/studio/ways';

const { bounds, colliders, entry } = floorplan;
const doorOpen = colliders.filter(({ id }) => id !== 'balcony-door');
const start: Spot = { x: entry[0], z: entry[2] };

const walk = (solids: typeof colliders, to: Spot) => {
  let here = start;
  for (const next of wayTo(bounds, solids, start, to)) {
    const steps = Math.ceil(Math.hypot(next.x - here.x, next.z - here.z) / 0.02);
    for (let i = 1; i <= steps; i++) {
      const x = here.x + ((next.x - here.x) * i) / steps;
      const z = here.z + ((next.z - here.z) * i) / steps;
      expect(inside(bounds, x, z) && clearAt(solids, x, z)).toBe(true);
    }
    here = next;
  }
  return here;
};

describe('walking through the room', () => {
  test.each([
    ['the window corner', 2.65, -1.55],
    ['the shelf aisle', 2.62, -0.6],
    ['past the beanbag', 2.7, 0.55],
    ['the closet', 2.2, 1.45],
    ['the penlights', 2.95, 1.2],
    ['the darts', 0.8, -1.0],
    ['the piano', -1.0, 0.6],
    ['the camera shelf', 0.45, 1.1]
  ])('a tap reaches %s', (_, x, z) => {
    const end = walk(colliders, { x, z });
    expect(Math.hypot(end.x - x, end.z - z)).toBeLessThan(0.08);
  });

  test('a tap on furniture stops beside it', () => {
    const end = walk(colliders, { x: 1.98, z: -0.6 });
    expect(Math.hypot(end.x - 1.98, end.z + 0.6)).toBeLessThan(0.6);
  });

  test('the balcony is reached only through the open door', () => {
    const outside = { x: -0.6, z: -2.8 };
    expect(walk(colliders, outside).z).toBeGreaterThan(-1.7);
    expect(walk(doorOpen, outside).z).toBeLessThan(-2.7);
  });

  test('standing up from the chair always lands on open floor', () => {
    const chair = colliders.find(({ id }) => id === 'chair')!;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const toward = { x: -0.58 + Math.cos(angle), z: -0.78 + Math.sin(angle) };
      const spot = beside(bounds, colliders, chair, toward);
      expect(inside(bounds, spot.x, spot.z) && clearAt(colliders, spot.x, spot.z)).toBe(true);
      expect(Math.hypot(spot.x + 0.58, spot.z + 0.78)).toBeLessThan(0.8);
    }
  });
});

describe('sway of loose parts', () => {
  const settle = (frame: number) => {
    const sway = createSway({ stiff: 60, drag: 5, low: -0.05, high: 0.05 });
    sway.push(1.2);
    let widest = 0;
    for (let t = 0; t < 4; t += frame) widest = Math.max(widest, Math.abs(sway.step(0.01, frame)));
    return { widest, end: sway.at };
  };
  test('swings, stays inside its reach and comes to rest', () => {
    for (const frame of [1 / 120, 1 / 60, 1 / 24]) {
      const { widest, end } = settle(frame);
      expect(widest).toBeGreaterThan(0.03);
      expect(widest).toBeLessThanOrEqual(0.05);
      expect(end).toBeCloseTo(0.01, 3);
    }
  });
});
