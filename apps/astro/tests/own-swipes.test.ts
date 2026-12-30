import { describe, expect, test } from 'bun:test';
import { ownSwipes, sideways } from '../src/utils/own-swipes';

const finger = (clientX: number, clientY: number) => ({ clientX, clientY });
const touch = (type: string, touches: object[], cancelable = true) =>
  Object.assign(new Event(type, { cancelable }), { touches });

const place = (owns?: Parameters<typeof ownSwipes>[2], signal?: AbortSignal) => {
  const element = new EventTarget();
  ownSwipes(element as HTMLElement, signal, owns);
  element.dispatchEvent(touch('touchstart', [finger(100, 100)]));
  return (touches: object[], cancelable?: boolean) => {
    const move = touch('touchmove', touches, cancelable);
    element.dispatchEvent(move);
    return move.defaultPrevented;
  };
};

describe('a swipe that belongs to the page', () => {
  test('is taken from the browser, a tap that drifts a little is not', () => {
    const taken = place();
    expect(taken([finger(104, 105)])).toBe(false);
    expect(taken([finger(130, 100)])).toBe(true);
    expect(taken([finger(100, 60)])).toBe(true);
    expect(taken([finger(100, 100), finger(140, 140)])).toBe(true);
  });

  test('is left alone once the browser scrolls by itself', () => {
    expect(place()([finger(160, 100)], false)).toBe(false);
  });

  test('can be limited to sideways swipes with one finger', () => {
    const taken = place(sideways);
    expect(taken([finger(160, 110)])).toBe(true);
    expect(taken([finger(110, 160)])).toBe(false);
    expect(taken([finger(160, 100), finger(200, 100)])).toBe(false);
  });

  test('is given back when the visit ends', () => {
    const visit = new AbortController();
    const taken = place(undefined, visit.signal);
    expect(taken([finger(160, 100)])).toBe(true);
    visit.abort();
    expect(taken([finger(160, 100)])).toBe(false);
  });
});
