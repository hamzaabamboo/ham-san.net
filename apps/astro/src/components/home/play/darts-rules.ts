export const dartOrder = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export type Bed = { inner: number; outer: number; from: number; to: number };
export type Hit = { points: number; label: string; double: boolean; bed?: Bed };

const slice = Math.PI / 10;

export const dartScore = (x: number, y: number): Hit => {
  const r = Math.hypot(x, y);
  const round = { from: 0, to: Math.PI * 2 };
  if (r <= 0.0064)
    return { points: 50, label: 'BULL', double: true, bed: { inner: 0, outer: 0.0064, ...round } };
  if (r <= 0.016)
    return {
      points: 25,
      label: '25',
      double: false,
      bed: { inner: 0.0064, outer: 0.016, ...round }
    };
  if (r > 0.17) return { points: 0, label: '', double: false };
  const degrees = ((Math.atan2(x, y) * 180) / Math.PI + 369) % 360;
  const index = Math.floor(degrees / 18);
  const number = dartOrder[index];
  const middle = Math.PI / 2 - index * slice;
  const bed = (inner: number, outer: number) => ({
    inner,
    outer,
    from: middle - slice / 2,
    to: middle + slice / 2
  });
  if (r >= 0.162)
    return { points: number * 2, label: `D${number}`, double: true, bed: bed(0.162, 0.17) };
  if (r >= 0.099 && r <= 0.107)
    return { points: number * 3, label: `T${number}`, double: false, bed: bed(0.099, 0.107) };
  return {
    points: number,
    label: String(number),
    double: false,
    bed: r < 0.099 ? bed(0.016, 0.099) : bed(0.107, 0.162)
  };
};

export type Leg = {
  remaining: number;
  turnStart: number;
  darts: string[];
  scored: number;
  round: number;
  outcome: '' | 'bust' | 'win';
};

export const newLeg = (): Leg => ({
  remaining: 301,
  turnStart: 301,
  darts: [],
  scored: 0,
  round: 1,
  outcome: ''
});

export const throwDart = (leg: Leg, hit: Hit, missLabel: string): Leg => {
  const turnStart = leg.darts.length ? leg.turnStart : leg.remaining;
  const next = leg.remaining - hit.points;
  const darts = [...leg.darts, hit.label || missLabel];
  if (next < 0 || next === 1 || (next === 0 && !hit.double))
    return { ...leg, turnStart, darts, remaining: turnStart, scored: 0, outcome: 'bust' };
  return {
    ...leg,
    turnStart,
    darts,
    remaining: next,
    scored: leg.scored + hit.points,
    outcome: next === 0 ? 'win' : ''
  };
};

export const turnOver = (leg: Leg) => leg.darts.length >= 3 || leg.outcome !== '';

export const nextTurn = (leg: Leg): Leg =>
  leg.outcome === 'win'
    ? newLeg()
    : {
        ...leg,
        turnStart: leg.remaining,
        darts: [],
        scored: 0,
        round: leg.round + 1,
        outcome: ''
      };

export const swayRadius = (held: number) => {
  if (held <= 0) return 0.021;
  const tired = Math.min(0.016, Math.max(0, held - 2.6) * 0.008);
  return 0.0012 + 0.0198 * Math.exp(-held / 0.34) + tired;
};

export const swayAt = (time: number, radius: number): [number, number] => [
  (radius * (Math.sin(time * 1.9) + 0.5 * Math.sin(time * 3.7 + 1))) / 1.5,
  (radius * (Math.cos(time * 1.5 + 0.6) + 0.5 * Math.sin(time * 4.3))) / 1.5
];

export const launchVelocity = (
  from: [number, number, number],
  to: [number, number, number],
  seconds: number,
  gravity: number
) =>
  from.map(
    (value, axis) => (to[axis] - value) / seconds + (axis === 1 ? (gravity * seconds) / 2 : 0)
  ) as [number, number, number];
