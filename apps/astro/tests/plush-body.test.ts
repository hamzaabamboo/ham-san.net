import { describe, expect, test } from 'bun:test';
import plan from '../src/assets/room/dog.json';
import { createPlushBody, type Vec } from '../src/components/home/play/plush-body';
import {
  block,
  floorAt,
  mound,
  wall,
  type Collider
} from '../src/components/home/play/plush-solids';

const size = 0.24;
const upright: [number, number, number, number] = [0, 0, 0, 1];
const frame = 1 / 60;
const run = (body: ReturnType<typeof dog>, seconds: number, colliders: Collider[] = []) => {
  for (let t = 0; t < seconds; t += frame) body.step(frame, 9.81, colliders);
};
const dog = (at: Vec = [0, 0.8, 0]) => {
  const body = createPlushBody(plan, size);
  body.place(at, upright);
  return body;
};
const lowest = (body: ReturnType<typeof dog>) =>
  Math.min(...Array.from(body.radii, (radius, i) => body.at[i * 3 + 1] - radius));
const worstStretch = (body: ReturnType<typeof dog>) => {
  const apart = (points: Float64Array, i: number, j: number) =>
    Math.hypot(...[0, 1, 2].map((k) => points[i * 3 + k] - points[j * 3 + k]));
  return Math.max(
    ...plan.near.flatMap((mates, i) =>
      mates.map((j) => apart(body.at, i, j) / apart(body.rest, i, j))
    )
  );
};

describe('the plush dog', () => {
  test('has a sound plan: every point has mates, and mates know each other', () => {
    expect(plan.points).toHaveLength(plan.near.length);
    expect(new Set(plan.parts).size).toBe(8);
    plan.near.forEach((mates, i) => {
      expect(mates.length).toBeGreaterThan(2);
      expect(mates).not.toContain(i);
    });
  });

  test('falls, stays above the floor and comes to rest', () => {
    const body = dog();
    const floor = [floorAt(0)];
    run(body, 0.3, floor);
    expect(body.pace).toBeGreaterThan(1);
    run(body, 5, floor);
    expect(body.pace).toBeLessThan(0.006);
    expect(lowest(body)).toBeGreaterThan(-0.003);
    expect(body.middle[1]).toBeLessThan(0.12);
  });

  test('survives a frame without time, as after switching tabs', () => {
    const body = dog();
    run(body, 0.2);
    body.step(0, 9.81);
    body.step(Number.NaN, 9.81);
    run(body, 0.1);
    expect(body.middle.every(Number.isFinite)).toBe(true);
    expect(Number.isFinite(body.pace)).toBe(true);
  });

  test('keeps its shape when it hangs by an ear', () => {
    const body = dog();
    const ear = plan.parts.indexOf(3);
    const point = [0, 1, 2].map((k) => body.at[ear * 3 + k]) as Vec;
    body.grip(ear, 0.05, point);
    body.drag([0, 1.2, 0]);
    run(body, 2.5);
    expect(body.middle[1]).toBeGreaterThan(0.85);
    expect(body.middle[1]).toBeLessThan(1.2);
    expect(worstStretch(body)).toBeLessThan(1.9);
    body.release();
    run(body, 4, [floorAt(0)]);
    expect(worstStretch(body)).toBeLessThan(1.5);
  });

  test('goes where it is held and turned', () => {
    const body = dog();
    body.hold({ at: [1, 1, 1], turn: [0, 0, 1, 0], pull: 0.5 });
    for (let i = 0; i < 180; i++) body.step(frame, 3.4);
    body.middle.forEach((value) => expect(value).toBeCloseTo(1, 1));
    const head = plan.parts.indexOf(1);
    expect(body.at[head * 3 + 1]).toBeLessThan(1);
  });

  test('gives way under a hand and springs back', () => {
    const body = dog([0, 1, 0]);
    const hold = { at: [0, 1, 0] as Vec, turn: upright, pull: 0.5 };
    body.hold(hold);
    const top = Math.max(...Array.from({ length: body.count }, (_, i) => body.at[i * 3 + 1]));
    const highest = () =>
      Math.max(...Array.from({ length: body.count }, (_, i) => body.at[i * 3 + 1]));
    body.hand({ at: [0, top + 0.005, 0], radius: 0.032, moved: [0, 0, 0], firm: 1 });
    for (let i = 0; i < 60; i++) body.step(frame, 0);
    expect(body.touched).toBeGreaterThan(0);
    expect(highest()).toBeLessThan(top - 0.002);
    body.hand();
    for (let i = 0; i < 120; i++) body.step(frame, 0);
    expect(Math.abs(highest() - top)).toBeLessThan(0.004);
  });

  test('lies still and does not shake when frames are uneven', () => {
    const body = dog();
    const times = [1 / 120, 1 / 60, 1 / 45, 1 / 120, 1 / 90];
    for (let i = 0; i < 600; i++) body.step(times[(i * 7) % 5], 9.81, [floorAt(0)]);
    expect(body.pace).toBeLessThan(0.006);
    const before = body.at.slice();
    for (let i = 0; i < 60; i++) body.step(times[(i * 3) % 5], 9.81, [floorAt(0)]);
    expect(Math.max(...before.map((value, i) => Math.abs(value - body.at[i])))).toBeLessThan(0.001);
  });

  test('its limbs keep their shape when it is swung about', () => {
    const body = dog([0, 1, 0]);
    const ears = plan.parts.flatMap((part, i) => (part === 2 ? [i] : []));
    const long = () =>
      Math.max(
        ...ears.map((i) =>
          Math.hypot(...[0, 1, 2].map((k) => body.at[i * 3 + k] - body.at[ears[0] * 3 + k]))
        )
      );
    const before = long();
    for (let t = 0; t < 3; t += frame) {
      const half = Math.sin(t * 6) * 0.7;
      body.hold({ at: [0, 1, 0], turn: [0, Math.sin(half), 0, Math.cos(half)], pull: 0.5 });
      body.step(frame, 3.4);
      expect(Math.abs(long() - before)).toBeLessThan(0.004);
    }
  });

  test('a squeeze makes it slimmer', () => {
    const body = dog([0, 1, 0]);
    body.hold({ at: [0, 1, 0], turn: upright, pull: 0.1 });
    const wide = () => {
      const across = plan.parts.flatMap((part, i) => (part === 0 ? [body.at[i * 3]] : []));
      return Math.max(...across) - Math.min(...across);
    };
    const before = wide();
    body.squeeze(1);
    for (let i = 0; i < 60; i++) body.step(frame, 0);
    expect(wide()).toBeLessThan(before * 0.95);
  });
});

describe('what it bumps into', () => {
  test('a box pushes out through its nearest side', () => {
    const box = block([0, 0, 0], [1, 1, 1]);
    expect(box(0.5, 1.02, 0.5, 0.05)).toEqual({ normal: [0, 1, 0], depth: expect.any(Number) });
    expect(box(0.98, 0.5, 0.5, 0.05)!.normal).toEqual([1, 0, 0]);
    expect(box(0.5, 1.2, 0.5, 0.05)).toBeUndefined();
  });

  test('walls and mounds push away from themselves', () => {
    expect(wall([-1, 0, 0], -3)(3.1, 0, 0, 0.05)!.depth).toBeCloseTo(0.15);
    expect(wall([-1, 0, 0], -3)(2.5, 0, 0, 0.05)).toBeUndefined();
    const hill = mound([0, 0, 0], [0.5, 0.5, 0.5])(0, 0.5, 0, 0.05)!;
    expect(hill.normal[1]).toBeCloseTo(1);
    expect(hill.depth).toBeGreaterThan(0);
    expect(hill.depth).toBeLessThanOrEqual(0.03);
  });
});
