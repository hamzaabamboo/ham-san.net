import { describe, expect, test } from 'bun:test';
import {
  dartOrder,
  dartScore,
  launchVelocity,
  newLeg,
  nextTurn,
  swayRadius,
  throwDart,
  turnOver
} from '../src/components/home/play/darts-rules';
import { fit, openArea } from '../src/components/home/play/framing';
import {
  beatLength,
  catchWindow,
  createJuggling,
  fumbleTime
} from '../src/components/home/play/juggling-rhythm';
import {
  ballRadius,
  captureRadius,
  landingX,
  newKendama,
  pull,
  ropeLength,
  stepKendama,
  tricks,
  type Kendama
} from '../src/components/home/play/kendama-physics';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const at = (number: number, radius: number) => {
  const angle = (dartOrder.indexOf(number) * Math.PI) / 10;
  return dartScore(Math.sin(angle) * radius, Math.cos(angle) * radius);
};

describe('darts', () => {
  test('every number scores single, treble and double in its own bed', () => {
    dartOrder.forEach((number) => {
      expect(at(number, 0.06)).toMatchObject({ points: number, double: false });
      expect(at(number, 0.13)).toMatchObject({ points: number, double: false });
      expect(at(number, 0.103)).toMatchObject({ points: number * 3, label: `T${number}` });
      expect(at(number, 0.166)).toMatchObject({ points: number * 2, double: true });
    });
    expect(dartScore(0, 0)).toMatchObject({ points: 50, double: true });
    expect(dartScore(0.01, 0)).toMatchObject({ points: 25, double: false });
    expect(dartScore(0.2, 0)).toMatchObject({ points: 0, label: '' });
  });

  test('the lit bed always contains the point that was hit', () => {
    const random = seeded(3);
    for (let i = 0; i < 4000; i++) {
      const angle = random() * Math.PI * 2;
      const radius = random() * 0.17;
      const { bed } = dartScore(Math.cos(angle) * radius, Math.sin(angle) * radius);
      expect(bed).toBeDefined();
      expect(radius).toBeGreaterThanOrEqual(bed!.inner);
      expect(radius).toBeLessThanOrEqual(bed!.outer);
      if (bed!.to - bed!.from > 6) continue;
      const offset = Math.atan2(
        Math.sin(angle - (bed!.from + bed!.to) / 2),
        Math.cos(angle - (bed!.from + bed!.to) / 2)
      );
      expect(Math.abs(offset)).toBeLessThanOrEqual((bed!.to - bed!.from) / 2 + 1e-9);
    }
  });

  test('301 busts, needs a double to finish and starts over after a win', () => {
    let leg = { ...newLeg(), remaining: 40 };
    leg = throwDart(leg, at(20, 0.06), 'Miss');
    expect(leg).toMatchObject({ remaining: 20, outcome: '' });
    const bust = throwDart(leg, at(20, 0.06), 'Miss');
    expect(bust).toMatchObject({ remaining: 40, outcome: 'bust' });
    expect(turnOver(bust)).toBe(true);
    expect(nextTurn(bust)).toMatchObject({ remaining: 40, round: 2, darts: [] });
    expect(throwDart(leg, at(19, 0.06), 'Miss').outcome).toBe('bust');
    const win = throwDart(leg, at(10, 0.166), 'Miss');
    expect(win).toMatchObject({ remaining: 0, outcome: 'win' });
    expect(nextTurn(win)).toEqual(newLeg());
  });

  test('holding steadies the hand, holding far too long tires it', () => {
    expect(swayRadius(0.8)).toBeLessThan(swayRadius(0) / 5);
    expect(swayRadius(1.6)).toBeLessThan(0.002);
    expect(swayRadius(5)).toBeGreaterThan(swayRadius(1.6));
  });

  test('the drawn arc ends exactly where the dart lands', () => {
    const from: [number, number, number] = [1, 1.3, -0.5];
    const to: [number, number, number] = [0.8, 1.6, -1.74];
    const velocity = launchVelocity(from, to, 0.34, 9.81);
    velocity.forEach((v, axis) => {
      const drop = axis === 1 ? 0.5 * 9.81 * 0.34 ** 2 : 0;
      expect(from[axis] + v * 0.34 - drop).toBeCloseTo(to[axis], 9);
    });
  });
});

const attempt = (
  game: Kendama,
  random: () => number,
  skill: { delay: number; error: number; fail: number }
) => {
  for (let i = 0; i < 240 && !pull(game, random(), random); i++) stepKendama(game, 1 / 60);
  const gaussian = Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(Math.PI * 2 * random());
  const lost = random() < skill.fail;
  let time = 0;
  for (;;) {
    time += 1 / 60;
    if (!lost && time > skill.delay) {
      const wanted = landingX(game) + gaussian * skill.error;
      game.goal.x += (Math.max(-0.21, Math.min(0.21, wanted)) - game.goal.x) * 0.12;
    }
    for (const event of stepKendama(game, 1 / 60)) if (event.kind !== 'pull') return event.kind;
    if (time > 4) return 'stuck';
  }
};

describe('kendama', () => {
  const novice = { delay: 0.35, error: 0.03, fail: 0.25 };

  test('a beginner lands the big cup within five tries', () => {
    const random = seeded(11);
    const tries: number[] = [];
    for (let player = 0; player < 1000; player++) {
      const game = newKendama();
      let count = 1;
      while (attempt(game, random, novice) !== 'land') count += 1;
      tries.push(count);
    }
    const within = tries.filter((count) => count <= 5).length;
    expect(within).toBeGreaterThan(950);
  });

  test('standing still does not land it, and every pull ends', () => {
    const random = seeded(5);
    let landed = 0;
    for (let i = 0; i < 500; i++) {
      const result = attempt(newKendama(), random, { delay: 0, error: 0, fail: 1 });
      expect(result).not.toBe('stuck');
      if (result === 'land') landed += 1;
    }
    expect(landed).toBeLessThan(150);
  });

  test('a careful player goes through all four cups', () => {
    const random = seeded(21);
    let full = 0;
    for (let player = 0; player < 200; player++) {
      const game = newKendama();
      const seen = new Set<string>();
      for (let i = 0; i < 20 && seen.size < 4; i++) {
        const trick = game.trick;
        if (attempt(game, random, { delay: 0.28, error: 0.016, fail: 0.05 }) === 'land')
          seen.add(trick);
      }
      if (seen.size === 4) full += 1;
    }
    expect(full).toBeGreaterThan(180);
  });

  test('the magnet tightens with the streak and cups get harder', () => {
    tricks.forEach((trick) =>
      expect(captureRadius(trick, 12)).toBeLessThan(captureRadius(trick, 0) * 0.6)
    );
    expect(captureRadius('spike', 0)).toBeLessThan(captureRadius('big', 0));
  });

  test('the ball never leaves the rope, jumps or passes through the cup', () => {
    const random = seeded(77);
    const game = newKendama();
    let fastest = 0;
    for (let frame = 0; frame < 60000; frame++) {
      if (random() < 0.03) game.goal.x = random() * 0.42 - 0.21;
      if (random() < 0.02) pull(game, random(), random);
      const before = { ...game.ball };
      const seated = game.phase === 'seated';
      const landing = stepKendama(game, random() < 0.05 ? 0.05 : 1 / 60).some(
        (event) => event.kind === 'land'
      );
      const { hand, ball } = game;
      expect(Number.isFinite(ball.x + ball.y + ball.vx + ball.vy)).toBe(true);
      expect(Math.hypot(ball.x - hand.x, ball.y - hand.y)).toBeLessThan(
        ropeLength + ballRadius + 0.02
      );
      const jump = Math.hypot(ball.x - before.x, ball.y - before.y);
      if (!landing && !seated) fastest = Math.max(fastest, jump);
    }
    expect(fastest).toBeLessThan(0.22);
  });
});

const juggler = (error: number, random: () => number, seconds: number) => {
  const game = createJuggling();
  game.start();
  const levels: { balls: number; at: number }[] = [];
  let drops = 0;
  let longestGap = 0;
  let droppedAt = -1;
  let planned: { id: number; at: number } | undefined;
  for (let t = 0; t < seconds; t += 1 / 60) {
    const due = game.due();
    if (due && planned?.id !== due.id + due.beat * 10)
      planned = { id: due.id + due.beat * 10, at: due.landsAt + (random() - 0.5) * 2 * error };
    if (due && planned && game.time >= planned.at) game.press(due.side);
    for (const event of game.advance(1 / 60)) {
      if (event.kind === 'level') levels.push({ balls: event.balls, at: t });
      if (event.kind === 'drop') {
        drops += 1;
        droppedAt = t;
      }
      if (event.kind === 'throw' && droppedAt >= 0) {
        longestGap = Math.max(longestGap, t - droppedAt);
        droppedAt = -1;
      }
    }
  }
  return { game, levels, drops, longestGap };
};

describe('juggling', () => {
  test('steady hands go from three to four to five balls without a drop', () => {
    const { game, levels, drops } = juggler(0.03, seeded(4), 60);
    expect(levels.map((level) => level.balls)).toEqual([4, 5]);
    expect(drops).toBe(0);
    expect(game.count).toBe(5);
    expect(game.streak).toBeGreaterThan(60);
  });

  test('a drop costs the streak and play is back in under a second', () => {
    const { drops, longestGap } = juggler(0.4, seeded(8), 60);
    expect(drops).toBeGreaterThan(3);
    expect(longestGap).toBeLessThan(1);
    expect(fumbleTime).toBeLessThan(1);
  });

  test('the beat shortens with the run and the window follows it', () => {
    for (const balls of [3, 4, 5]) {
      expect(beatLength(balls, 12)).toBeLessThan(beatLength(balls, 0));
      expect(catchWindow(beatLength(balls, 40))).toBeGreaterThan(0.09);
      expect(catchWindow(beatLength(balls, 40)) * 2).toBeLessThan(beatLength(balls, 40));
    }
  });

  test('hands alternate and landings keep an even beat', () => {
    for (const steps of [6, 20]) {
      const game = createJuggling();
      game.start();
      const landings: number[] = [];
      const sides: number[] = [];
      while (landings.length < steps) {
        const due = game.due();
        if (due && game.time >= due.landsAt) {
          landings.push(due.landsAt);
          sides.push(due.side);
          game.press(due.side);
        }
        game.advance(1 / 240);
        if (game.phase === 'level') break;
      }
      sides.slice(1).forEach((side, i) => expect(side).toBe(1 - sides[i]));
      landings.slice(1).forEach((time, i) => {
        expect(time - landings[i]).toBeGreaterThan(0.33);
        expect(time - landings[i]).toBeLessThan(0.57);
      });
    }
  });

  test('pressing the wrong hand or too early never counts', () => {
    const game = createJuggling();
    game.start();
    while (!game.due()) game.advance(1 / 120);
    const side = game.due()!.side;
    expect(game.press(side === 0 ? 1 : 0).result).toBe('idle');
    expect(game.press(side).result).toBe('early');
    expect(game.streak).toBe(0);
  });
});

describe('framing', () => {
  const phone = { width: 390, height: 844 };
  test('a phone puts the game above the panel, a desktop beside it', () => {
    const above = openArea(phone, 64, { left: 16, top: 560, width: 358, height: 264 });
    expect(above).toMatchObject({ left: 0, right: 1 });
    expect(above.bottom).toBeCloseTo(560 / 844);
    const beside = openArea({ width: 1280, height: 800 }, 72, {
      left: 32,
      top: 500,
      width: 432,
      height: 280
    });
    expect(beside.bottom).toBe(1);
    expect(beside.left).toBeGreaterThan(0.1);
    const landscape = openArea({ width: 844, height: 390 }, 60, {
      left: 16,
      top: 90,
      width: 432,
      height: 280
    });
    expect(landscape.left).toBeCloseTo(448 / 844);
  });

  test('the subject always fits inside the open area', () => {
    const area = openArea(phone, 64, { left: 16, top: 560, width: 358, height: 264 });
    const aspect = phone.width / phone.height;
    const { tall, y } = fit(aspect, area, 0.5, 0.6, 1.75);
    expect(0.5 / (tall * aspect)).toBeLessThanOrEqual(1.0001);
    expect(0.5 - (y + 0.3) / tall).toBeGreaterThanOrEqual(area.top - 1e-9);
    expect(0.5 - (y - 0.3) / tall).toBeLessThanOrEqual(area.bottom + 1e-9);
  });
});
