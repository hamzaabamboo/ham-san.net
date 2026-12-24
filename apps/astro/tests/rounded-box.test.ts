import { describe, expect, test } from 'bun:test';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { roundedBox } from '../src/components/home/studio/rounded-box';

describe('a rounded box', () => {
  test('has the same shape as the one from three.js', () => {
    for (const [size, bevel, radius] of [
      [[0.62, 0.056, 0.62], 3, 0.004],
      [[1.4, 0.018, 1.14], 1, 0.008],
      [[0.1, 0.4, 0.2], 5, 0.05]
    ] as const) {
      const ours = roundedBox([...size], bevel, radius).attributes;
      const theirs = new RoundedBoxGeometry(...size, bevel, radius).attributes;
      expect(ours.position.count).toBe(theirs.position.count);
      for (const name of ['position', 'normal'] as const)
        for (let i = 0; i < ours[name].array.length; i++)
          expect(ours[name].array[i]).toBeCloseTo(theirs[name].array[i], 5);
    }
  });

  test('spreads a picture once over each side', () => {
    const { uv } = roundedBox([0.3, 0.1, 0.2], 2, 0.01).attributes;
    const values = [...uv.array];
    for (const [edge, end] of [
      [Math.min(...values), 0],
      [Math.max(...values), 1]
    ])
      expect(Math.abs(edge - end)).toBeLessThan(0.05);
  });
});
