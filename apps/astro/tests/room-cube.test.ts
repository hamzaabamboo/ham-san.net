import { describe, expect, test } from 'bun:test';
import {
  cstimerKeys,
  inverse,
  isIntact,
  isSolved,
  nearestFrame,
  newCube,
  parseMove,
  scrambleMoves,
  spinCell,
  turnCube,
  turnWithin,
  type Axis,
  type Cubie,
  type Turn
} from '../src/components/home/play/cube';
import { createTurner } from '../src/components/home/play/cube-turner';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const play = (moves: string, cube = newCube()) =>
  moves.split(' ').reduce((state, move) => turnCube(state, parseMove(move)!), cube);
const orientation = (cube: Cubie[]) => cube.map(({ cell, frame }) => `${cell}|${frame}`).join();

describe('cube state', () => {
  test('known sequences return to solved after their exact order', () => {
    const repeat = (moves: string, times: number) => Array(times).fill(moves).join(' ');
    expect(isSolved(newCube())).toBe(true);
    expect(isSolved(play("R U R' U'"))).toBe(false);
    expect(isSolved(play(repeat("R U R' U'", 6)))).toBe(true);
    expect(isSolved(play(repeat("R U R' U'", 5)))).toBe(false);
    expect(isSolved(play(repeat('R U', 105)))).toBe(true);
    expect(isSolved(play(repeat('M E S', 1)))).toBe(false);
  });

  test('wide moves, slices and rotations agree with each other', () => {
    expect(orientation(play("r L'"))).toBe(orientation(play('x')));
    expect(orientation(play("R M' L'"))).toBe(orientation(play('x')));
    expect(orientation(play("U E' D'"))).toBe(orientation(play('y')));
    expect(orientation(play("F S B'"))).toBe(orientation(play('z')));
    expect(isSolved(play("x y z' x2"))).toBe(true);
  });

  test('every keyboard key names a real move', () => {
    Object.values(cstimerKeys).forEach((move) => expect(parseMove(move)).toBeDefined());
    expect(parseMove('q')).toBeUndefined();
  });

  test('scrambles never repeat a face or waste three moves on one axis', () => {
    const random = seeded(7);
    for (let i = 0; i < 200; i++) {
      const moves = scrambleMoves(25, random);
      const pairs = moves.map((move) => Math.floor('UDRLFB'.indexOf(move[0]) / 2));
      expect(moves).toHaveLength(25);
      moves.slice(1).forEach((move, k) => expect(move[0]).not.toBe(moves[k][0]));
      pairs
        .slice(2)
        .forEach((pair, k) => expect(pair === pairs[k] && pair === pairs[k + 1]).toBe(false));
    }
  });

  test('moves follow the view after the cube is orbited', () => {
    const frame = nearestFrame([
      [0.1, 0, -0.99],
      [0, 1, 0],
      [0.99, 0, 0.1]
    ]);
    expect(frame).toEqual([
      [0, 0, -1],
      [0, 1, 0],
      [1, 0, 0]
    ]);
    const turn = turnWithin(parseMove('F')!, frame);
    expect(turn).toEqual({ axis: 2, layers: [1], quarters: -1 });
    expect(turnWithin(parseMove('U')!, frame)).toEqual(parseMove('U')!);
    expect(spinCell([1, 1, 0], 1, 1)).toEqual([0, 1, -1]);
  });
});

describe('cube turns under interference', () => {
  test('200 scrambles of 25 moves stay intact while drags and keys arrive mid-turn', () => {
    const random = seeded(20261223);
    let turns = 0;
    const turner = createTurner(() => turns++);
    const names = Object.values(cstimerKeys);
    for (let round = 0; round < 200; round++) {
      scrambleMoves(25, random).forEach((move) => turner.push(parseMove(move)!, 'scramble', 0.08));
      let frames = 0;
      while (turner.busy && frames++ < 4000) {
        turner.advance(random() * 0.05);
        const dice = random();
        if (dice < 0.05)
          turner.push(parseMove(names[Math.floor(random() * names.length)])!, 'player', 0.1);
        else if (dice < 0.08) {
          turner.grab(Math.floor(random() * 3) as Axis, Math.floor(random() * 3) - 1);
          turner.drag(random() * 8 - 4);
          if (random() < 0.5) turner.advance(0.016);
          turner.release(random() * 2 - 1);
        } else if (dice < 0.09) turner.clear();
        expect(isIntact(turner.cube)).toBe(true);
      }
      turner.finish();
      expect(turner.busy).toBe(false);
      expect(isIntact(turner.cube)).toBe(true);
    }
    expect(turns).toBeGreaterThan(3000);
  });

  test('200 animated scrambles followed by their inverse are solved', () => {
    const random = seeded(99);
    for (let round = 0; round < 200; round++) {
      const done: Turn[] = [];
      const turner = createTurner((turn) => done.push(turn));
      const moves = scrambleMoves(25, random).map((move) => parseMove(move)!);
      moves.forEach((turn) => turner.push(turn, 'scramble', 0.08));
      while (turner.busy) turner.advance(random() * 0.05);
      expect(done).toHaveLength(25);
      expect(isSolved(turner.cube)).toBe(false);
      [...moves].reverse().forEach((turn) => turner.push(inverse(turn), 'undo', 0.08));
      while (turner.busy) turner.advance(random() * 0.05);
      expect(isSolved(turner.cube)).toBe(true);
    }
  });

  test('a dragged layer snaps to the nearest quarter and a nudge springs back', () => {
    const done: Turn[] = [];
    const turner = createTurner((turn) => done.push(turn));
    turner.grab(1, 1);
    turner.drag(0.2);
    turner.release();
    turner.advance(1);
    expect(done).toHaveLength(0);
    expect(isSolved(turner.cube)).toBe(true);
    turner.grab(1, 1);
    turner.drag(-1.3);
    turner.release();
    turner.advance(1);
    expect(done).toEqual([{ axis: 1, layers: [1], quarters: -1 }]);
  });
});
