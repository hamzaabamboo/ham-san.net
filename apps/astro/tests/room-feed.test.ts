import { describe, expect, test } from 'bun:test';
import { roomPart, visibleParts } from '../src/components/home/room-feed';
import type { Model, Target } from '../src/components/home/studio/turn';

const corner = (model: Model): Target => ({
  model,
  page: 'dock',
  box: { x: 0, y: 0, side: 420 },
  live: true
});

describe('room feeds', () => {
  test('only the active corner requests its data until the visitor enters', () => {
    expect(visibleParts(corner('heroScreen'))).toEqual(['projects']);
    expect(visibleParts(corner('heroContact'))).toEqual(['projects', 'now']);
    expect(visibleParts(corner('heroAbout'))).toEqual([]);
    expect(visibleParts(corner('heroTags'))).toContain('events');
    expect(visibleParts(corner('heroTags'))).toContain('photos');
    expect(visibleParts({ ...corner('heroProjects'), fixed: true })).toEqual(visibleParts());
    expect(visibleParts()).toHaveLength(5);
  });

  test('a later visit starts one read and waits for placement before marking it settled', async () => {
    const placed = Promise.withResolvers<void>();
    const received = Promise.withResolvers<number | undefined>();
    let reads = 0;
    const later = roomPart(async () => ++reads);
    const waiting = later.attach((value) => {
      received.resolve(value);
      return placed.promise;
    });
    expect(waiting).toBeUndefined();
    expect(reads).toBe(0);
    later.ask();
    later.ask();
    expect(await received.promise).toBe(1);
    expect(later.settled).toBe(false);
    placed.resolve();
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(later.settled).toBe(true);
    expect(reads).toBe(1);
  });

  test('an early request joins the initial build even if no data is available', async () => {
    const first = roomPart(async () => undefined);
    first.ask();
    const mounted = first.attach(() => undefined);
    expect(mounted).toBeDefined();
    await mounted;
    expect(first.settled).toBe(true);
  });
});
