import { useEffect, useMemo, useRef } from 'react';
import { css } from 'styled-system/css';
import { place, t } from '../app/place';

/** Siteswap in, ball paths out. A third value sets the beats every ball flies, when a hand waits longer than the pattern needs. 'in': thrown inside, caught outside. 'out': the reverse. 'half': right hand over the top. 'tennis': one ball over the top. 'lanes': straight up and down. */
type Path = 'in' | 'out' | 'half' | 'tennis' | 'lanes';
export const patterns: Record<string, [siteswap: string, path?: Path, air?: number]> = {
  'flash-clap': ['55500'],
  'high-low-shower': ['7131', 'half'],
  'four-half-shower': ['53', 'half'],
  'three-in-one': ['60'],
  'one-ball': ['300'],
  exchange: ['330'],
  flash: ['7770000', 'in', 1.7],
  cascade: ['3'],
  'two-in-one': ['40'],
  tennis: ['3', 'tennis'],
  '423': ['423'],
  columns: ['(4,4)(4,0)', 'lanes'],
  'half-shower': ['3', 'half'],
  'reverse-cascade': ['3', 'out'],
  '441': ['441'],
  shower: ['51', 'half'],
  '531': ['531'],
  snake: ['50505'],
  box: ['(4,2x)(2x,4)', 'lanes'],
  fountain: ['4'],
  'sync-fountain': ['(4,4)'],
  'reverse-fountain': ['4', 'out'],
  '552': ['552'],
  '5551': ['5551'],
  '534': ['534'],
  'four-shower': ['71', 'half'],
  'sprung-cascade': ['(6x,2x)(2x,6x)'],
  'five-cascade': ['5'],
  'five-half-shower': ['73', 'half'],
  'five-reverse': ['5', 'out'],
  'five-shower': ['91', 'half'],
  'six-fountain': ['6']
};
export const hasPattern = (id: string) => id in patterns;

type Throw = { n: number; cross: boolean };
const HAND = 62;
const WIDE = 22;
const FLOOR = 50;
const TOP = 100;
const BALL = 13;
const DIP = 11;
const PACE = 2.9;

const throwsOf = (siteswap: string) => {
  const both = [...siteswap.matchAll(/\((\d)(x?),(\d)(x?)\)/g)].map((match) => [
    { n: Number(match[1]), cross: !!match[2] },
    { n: Number(match[3]), cross: !!match[4] }
  ]);
  const single = both.length ? [] : [...siteswap].map(Number);
  return (beat: number, hand: 0 | 1): Throw | undefined => {
    if (both.length) return beat % 2 ? undefined : both[(beat / 2) % both.length][hand];
    if (beat % 2 !== hand) return undefined;
    const n = single[beat % single.length];
    return { n, cross: n % 2 === 1 };
  };
};

/** Beats a ball stays in the hand before its next throw. Jugglers hold it about two thirds of the time between two throws of one hand. */
const hold = (n: number) => (n === 1 ? 0.5 : Math.min(1.3, n * 0.5));
const side = (hand: number) => (hand ? 1 : -1);

const placeOf = (siteswap: string, path: Path, fixed?: number) => {
  const airOf = (n: number) => fixed ?? n - hold(n);
  const at = throwsOf(siteswap);
  const highest = Math.max(...[...siteswap.matchAll(/\d/g)].map((match) => Number(match[0])));
  const lift = TOP / (airOf(highest) ** 2 / 4);
  const outer = HAND + WIDE;
  const inner = HAND - WIDE;
  /** Where a throw leaves, where it lands, and how high it goes compared with an even one. */
  return (beat: number, hand: 0 | 1, now: number) => {
    const { n, cross } = at(beat, hand)!;
    const to = cross ? 1 - hand : hand;
    const over =
      path === 'out' || (path === 'half' && hand === 1) || (path === 'tennis' && beat % 3 === 0);
    let from = side(hand) * (over ? outer : inner);
    let land = side(to) * (over ? inner : outer);
    if (path === 'half' && over) land = side(to) * outer;
    if (path === 'lanes') {
      const middle = siteswap === '(4,4)(4,0)' && beat % 4 === 2;
      from = middle ? 0 : side(hand) * HAND;
      land = middle ? 0 : side(to) * HAND;
    }
    const scale =
      path === 'half' && highest === 3
        ? over
          ? 1
          : 0.55
        : path === 'tennis'
          ? over
            ? 1
            : 0.7
          : 1;
    const air = airOf(n);
    const t = now - beat;
    if (n === 2 && !cross)
      return {
        x: side(hand) * (outer + (inner - outer) * (t / 2)),
        y: FLOOR + Math.sin((t / 2) * Math.PI) * DIP,
        land,
        isKept: true
      };
    if (t <= air)
      return { x: from + (land - from) * (t / air), y: FLOOR - lift * scale * t * (air - t), land };
    return { x: land, y: FLOOR, land, rest: (t - air) / (n - air), to, arrives: beat + n };
  };
};

type Spot = { x: number; y: number };

/** Follows every ball. Time only runs forward. */
export const juggle = (siteswap: string, path: Path, air?: number) => {
  const at = throwsOf(siteswap);
  const place = placeOf(siteswap, path, air);
  const owner = new Map<string, number>();
  let known = 0;
  let made = 0;
  let live: { beat: number; hand: 0 | 1; ball: number }[] = [];
  return (now: number) => {
    for (; known <= Math.floor(now); known += 1) {
      for (const hand of [0, 1] as const) {
        const thrown = at(known, hand);
        if (!thrown?.n) continue;
        const key = `${known}:${hand}`;
        const ball = owner.get(key) ?? made++;
        owner.delete(key);
        owner.set(`${known + thrown.n}:${thrown.cross ? 1 - hand : hand}`, ball);
        live = [...live.filter((entry) => entry.ball !== ball), { beat: known, hand, ball }];
      }
    }
    return live.map(({ beat, hand, ball }) => {
      const spot = place(beat, hand, now);
      if (spot.rest === undefined)
        return {
          ball,
          from: `${beat}:${hand}`,
          spot: { x: spot.x, y: spot.y },
          held: !!spot.isKept
        };
      const start = at(spot.arrives, spot.to as 0 | 1)?.n
        ? place(spot.arrives, spot.to as 0 | 1, spot.arrives).x
        : spot.x;
      const part = Math.min(1, spot.rest);
      return {
        ball,
        from: `${beat}:${hand}`,
        spot: { x: spot.x + (start - spot.x) * part, y: FLOOR + Math.sin(part * Math.PI) * DIP },
        held: true
      };
    });
  };
};

const SETTLED = 24;
const FINE = 24;

/** The whole way of one ball until it repeats, and the places where hands hold a ball. */
const traceBall = (siteswap: string, path: Path, followed: number, air?: number) => {
  const move = juggle(siteswap, path, air);
  const beats = [...siteswap.matchAll(/\d/g)].length * 2;
  const way: Spot[] = [];
  const held: [number, number][] = [];
  const seen = new Set<string>();
  let last = '';
  let closed = false;
  for (let step = 0; step < beats * 12 * FINE; step += 1) {
    const balls = move(SETTLED + step / FINE);
    for (const { spot, held: isHeld } of balls)
      if (isHeld && step < beats * 2 * FINE) held.push([spot.x - 5, spot.x + 5]);
    const { from, spot } = balls.find(({ ball }) => ball === followed)!;
    if (from !== last) {
      const [beat, hand] = from.split(':').map(Number);
      const state = `${beat % beats}:${hand}`;
      if (last) {
        closed ||= seen.has(state);
        seen.add(state);
      }
      last = from;
    }
    if (closed) break;
    if (seen.size) way.push(spot);
  }
  const marks: [number, number][] = [];
  for (const [from, to] of held.sort((a, b) => a[0] - b[0])) {
    const before = marks.at(-1);
    if (before && from <= before[1]) before[1] = Math.max(before[1], to);
    else marks.push([from, to]);
  }
  return {
    throws: seen.size,
    line: `M${way.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`,
    marks
  };
};

/** The ball that shows the most of the pattern. */
const traceOf = (siteswap: string, path: Path, count: number, air?: number) =>
  Array.from({ length: count }, (_, ball) => traceBall(siteswap, path, ball, air)).reduce(
    (best, trace) => (trace.throws > best.throws ? trace : best)
  );

export const JugglingFigure = ({ id }: { id: string }) => {
  const [siteswap, path = 'in', air] = patterns[id];
  const balls = useRef<(SVGGElement | null)[]>([]);
  const paused = useRef(false);
  const count = useMemo(() => {
    const digits = [...siteswap.matchAll(/\d/g)].map((match) => Number(match[0]));
    return digits.reduce((sum, digit) => sum + digit, 0) / digits.length;
  }, [siteswap]);
  const { line, marks } = useMemo(
    () => traceOf(siteswap, path, count, air),
    [siteswap, path, count, air]
  );

  useEffect(() => {
    const move = juggle(siteswap, path, air);
    const draw = (now: number) => {
      for (const { ball, spot } of move(now))
        balls.current[ball]?.setAttribute('transform', `translate(${spot.x} ${spot.y})`);
    };
    draw(SETTLED);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(SETTLED + 0.5);
    let beat = SETTLED;
    let last = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      if (!paused.current) beat += (Math.min(100, time - last) / 1000) * PACE;
      last = time;
      draw(beat);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [siteswap, path, air]);

  return (
    <button
      type="button"
      aria-label={t('skills.balls', { count })}
      onClick={() => {
        paused.current = !paused.current;
      }}
      className={css({ display: 'block', width: '100%', cursor: 'pointer' })}
    >
      <svg
        viewBox="-100 -66 200 150"
        className={css({ width: '100%', display: 'block', maxHeight: '270px' })}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={line} stroke="var(--dim)" strokeOpacity=".3" strokeWidth="2.5" />
        {marks.map(([from, to]) => (
          <path
            key={from}
            d={`M${from} ${FLOOR + DIP + BALL + 5}H${to}`}
            stroke="var(--ink)"
            strokeWidth="3.5"
          />
        ))}
        {Array.from({ length: count }, (_, index) => (
          <g
            key={index}
            ref={(element) => {
              balls.current[index] = element;
            }}
          >
            <image
              href={`${place.assets}juggling/ball${index % 6}.webp`}
              x={-BALL}
              y={-BALL}
              width={BALL * 2}
              height={BALL * 2}
            />
          </g>
        ))}
      </svg>
    </button>
  );
};
