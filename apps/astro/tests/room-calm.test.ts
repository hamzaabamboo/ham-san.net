import { afterEach, describe, expect, test } from 'bun:test';
import { calmness } from '../src/components/home/studio/calm';

const real = { window: globalThis.window, document: globalThis.document };

afterEach(() => {
  Object.assign(globalThis, real);
});

describe('heavy work waits for a quiet moment', () => {
  test('it runs once nothing has moved for a while, and never after the room is gone', () => {
    const queue: (() => void)[] = [];
    Object.assign(globalThis, {
      window: { addEventListener() {}, setTimeout: (go: () => void) => queue.push(go) },
      document: { hidden: false }
    });
    const life = new AbortController();
    const calm = calmness(life.signal);
    let runs = 0;
    calm.moved();
    calm.after(60_000, () => runs++);
    expect(runs).toBe(0);
    queue.shift()!();
    expect(runs).toBe(0);
    expect(queue).toHaveLength(1);
    calm.after(-1, () => runs++);
    expect(runs).toBe(1);
    life.abort();
    queue.shift()!();
    calm.after(-1, () => runs++);
    expect(runs).toBe(1);
    expect(queue).toHaveLength(0);
  });
});
