import { describe, expect, test } from 'bun:test';
import { arrange } from '../src/components/home/studio/things/album-page';

describe('an album page', () => {
  const pages = [
    [0.667],
    [1.5],
    [0.667, 0.667],
    [1.5, 0.75],
    [0.667, 0.667, 0.667],
    [1.5, 1.5, 0.667],
    [0.667, 0.75, 1, 1.5],
    [0.56, 0.56, 0.56, 0.56]
  ];

  test('keeps every photo whole, on the page and clear of the others', () => {
    for (const ratios of pages) {
      const prints = arrange(ratios);
      expect(prints).toHaveLength(ratios.length);
      prints.forEach(({ x, y, w, h }, i) => {
        expect(w / h).toBeCloseTo(ratios[i]);
        expect(x).toBeGreaterThan(0.05);
        expect(x + w).toBeLessThan(0.95);
        expect(y).toBeGreaterThan(0.05);
        expect(y + h).toBeLessThan(0.84);
        for (const other of prints.slice(i + 1))
          expect(
            x + w <= other.x || other.x + other.w <= x || y + h <= other.y || other.y + other.h <= y
          ).toBe(true);
      });
    }
  });

  test('uses the page: three portraits are not three small ones in a row', () => {
    const [largest] = arrange([0.667, 0.667, 0.667])
      .map(({ h }) => h)
      .sort((a, b) => b - a);
    expect(largest).toBeGreaterThan(0.7);
  });
});
