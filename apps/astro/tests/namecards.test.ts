import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import cards from '../src/assets/cards/cards.json';
import { playCopy } from '../src/components/home/play/copy';
import { cardTurn } from '../src/utils/card-turn';

const root = new URL('../src/', import.meta.url).pathname;
const settle = (turn: ReturnType<typeof cardTurn>, seconds = 4) => {
  for (let i = 0; i < seconds * 60; i++) if (!turn.step(1 / 60)) return i;
  return Infinity;
};

describe('photographed namecards', () => {
  test('every design has both faces, in the order of the card data', async () => {
    const sources = await Promise.all(
      ['default-cards', 'profile-cards'].map((name) =>
        Bun.file(`${root}constants/namecard/${name}.tsx`).text()
      )
    );
    const field = (name: string) =>
      sources.flatMap((source) =>
        [...source.matchAll(new RegExp(`^    ${name}: '([^']+)'`, 'gm'))].map((match) => match[1])
      );
    expect(cards.map(({ variant }) => variant)).toEqual(field('variant'));
    expect(cards.map(({ label }) => label)).toEqual(field('label'));
    expect(cards.map(({ colour }) => colour)).toEqual(field('color'));
    const files = cards.flatMap(({ variant }) => [`${variant}-front`, `${variant}-back`]);
    expect(
      [...files, 'sheet'].filter((name) => !existsSync(`${root}assets/cards/${name}.avif`))
    ).toEqual([]);
  });

  test('the first visit never asks for them', async () => {
    const early = await Bun.file(`${root}components/home/studio/files.ts`).text();
    expect(early).not.toContain('cards/');
  });

  test('the counter carries its number, total and name in every language', () => {
    for (const { namecard } of Object.values(playCopy))
      for (const part of ['{n}', '{total}', '{name}']) expect(namecard.count).toContain(part);
  });
});

describe('turning a card', () => {
  test('a flip ends flat on the other side', () => {
    const turn = cardTurn();
    turn.flip();
    expect(settle(turn)).toBeLessThan(150);
    expect(turn.back).toBe(true);
    expect(turn.yaw).toBeCloseTo(Math.PI, 5);
  });

  test('a quick push carries it over, a small one falls back', () => {
    for (const [push, back] of [
      [0.16, true],
      [0.02, false]
    ] as const) {
      const turn = cardTurn();
      turn.grab();
      for (let i = 0; i < 8; i++) {
        turn.drag(push, 0);
        turn.step(1 / 60);
      }
      turn.release();
      settle(turn);
      expect(turn.back).toBe(back);
    }
  });

  test('uneven frames end in the same place', () => {
    const turn = cardTurn();
    turn.flip();
    for (let i = 0; i < 120; i++) turn.step(i % 3 ? 0.008 : 0.05);
    expect(turn.yaw).toBeCloseTo(Math.PI, 2);
  });

  test('without motion it changes side at once', () => {
    const turn = cardTurn(() => true);
    turn.lean(0.2, 0.1);
    turn.flip();
    expect(turn.step(1 / 60)).toBe(false);
    expect(turn.yaw).toBe(Math.PI);
  });
});
