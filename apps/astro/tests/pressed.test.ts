import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { pressed } from '../src/utils/pressed';

const real = { requestAnimationFrame: globalThis.requestAnimationFrame };
let frames: (() => void)[] = [];
const control = () => ({ dataset: {} }) as HTMLElement;
const soon = () => new Promise((done) => setTimeout(done, 5));

beforeEach(() => {
  frames = [];
  Object.assign(globalThis, { requestAnimationFrame: (go: () => void) => frames.push(go) });
});
afterEach(() => {
  Object.assign(globalThis, real);
});

describe('a pressed control', () => {
  test('shows the press before the work starts, and until it is done', async () => {
    const button = control();
    let finish = () => {};
    let runs = 0;
    pressed(button, () => {
      runs++;
      return new Promise<void>((done) => (finish = done));
    });
    expect(button.dataset.pending).toBe('');
    expect(runs).toBe(0);
    frames.shift()!();
    await soon();
    expect(runs).toBe(1);
    expect(button.dataset.pending).toBe('');
    finish();
    await soon();
    expect(button.dataset.pending).toBeUndefined();
  });

  test('works without a control', () => {
    let runs = 0;
    pressed(undefined, () => runs++);
    expect(runs).toBe(1);
  });
});
