export const tricks = ['big', 'small', 'base', 'spike'] as const;
export type Trick = (typeof tricks)[number];

export const ballRadius = 0.03;
export const ropeLength = 0.345;
export const seats: Record<Trick, number> = {
  big: 0.0557,
  small: 0.0576,
  base: 0.1237,
  spike: 0.052
};
const gravity = 4.3;
const reach: Record<Trick, number> = { big: 0.05, small: 0.043, base: 0.039, spike: 0.029 };

export type KendamaEvent =
  | { kind: 'pull' }
  | { kind: 'land'; trick: Trick; streak: number; full: boolean }
  | { kind: 'miss'; near: boolean };

export type Kendama = {
  phase: 'hang' | 'flight' | 'missed' | 'seated';
  hand: { x: number; y: number; vx: number };
  goal: { x: number; y: number };
  ball: { x: number; y: number; vx: number; vy: number };
  trick: Trick;
  seat: Trick;
  time: number;
  streak: number;
  best: number;
  landed: number;
  tries: number;
  run: Trick[];
};

export const newKendama = (): Kendama => ({
  phase: 'hang',
  hand: { x: 0, y: 0, vx: 0 },
  goal: { x: 0, y: 0 },
  ball: { x: 0, y: -ropeLength - ballRadius, vx: 0, vy: 0 },
  trick: 'big',
  seat: 'big',
  time: 0,
  streak: 0,
  best: 0,
  landed: 0,
  tries: 0,
  run: []
});

export const captureRadius = (trick: Trick, streak: number) =>
  Math.max(0.013, reach[trick] * (1 - 0.6 * Math.min(1, streak / 14)));

export const magnetRadius = (trick: Trick, streak: number) => captureRadius(trick, streak) * 1.7;

const slowing = (above: number, streak: number) => {
  if (above < 0 || above > 0.12) return 1;
  const strength = 0.42 * (1 - 0.6 * Math.min(1, streak / 14));
  return 1 - strength * (1 - above / 0.12);
};

export const canPull = ({ phase, hand, ball }: Kendama) =>
  phase === 'seated' || phase === 'hang' || (phase === 'missed' && ball.y < hand.y - 0.18);

export const pull = (game: Kendama, strength: number, random = Math.random) => {
  if (!canPull(game)) return false;
  const { hand, ball, trick } = game;
  const plane = hand.y + seats[trick];
  const room = 0.292 - seats[trick];
  const apex = plane + Math.min(room, 0.13 + 0.1 * Math.max(0, Math.min(1, strength)));
  if (game.phase === 'seated') ball.x = hand.x;
  ball.vy = Math.sqrt(2 * gravity * Math.max(0.05, apex - ball.y));
  const fall = Math.sqrt((2 * (apex - plane)) / gravity);
  const flight = ball.vy / gravity + fall;
  const side = random() < 0.5 ? -1 : 1;
  const drift = side * (0.075 + random() * 0.065);
  const limit = 0.19;
  const target = Math.max(-limit, Math.min(limit, hand.x + drift));
  ball.vx = (target - ball.x) / flight;
  game.phase = 'flight';
  game.time = 0;
  game.tries += 1;
  return true;
};

export const landingX = ({ hand, ball, trick }: Kendama) => {
  const above = ball.y - (hand.y + seats[trick]);
  const root = ball.vy * ball.vy + 2 * gravity * above;
  if (root < 0) return ball.x;
  return ball.x + (ball.vx * (ball.vy + Math.sqrt(root))) / gravity;
};

const rope = (game: Kendama) => {
  const { hand, ball } = game;
  const dx = ball.x - hand.x;
  const dy = ball.y - hand.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1e-6) return;
  const limit = ropeLength - (ballRadius * dy) / distance;
  if (distance <= limit) return;
  const nx = dx / distance;
  const ny = dy / distance;
  ball.x = hand.x + nx * limit;
  ball.y = hand.y + ny * limit;
  const outward = ball.vx * nx + ball.vy * ny;
  if (outward <= 0) return;
  ball.vx -= nx * outward * 1.12;
  ball.vy -= ny * outward * 1.12;
};

const land = (game: Kendama): KendamaEvent => {
  const { trick, hand, ball } = game;
  game.phase = 'seated';
  game.seat = trick;
  game.time = 0;
  game.streak += 1;
  game.landed += 1;
  game.best = Math.max(game.best, game.streak);
  game.run = [...game.run, trick].slice(-tricks.length);
  const full = trick === 'spike' && game.run.join() === tricks.join();
  ball.x = hand.x;
  ball.y = hand.y + seats[trick];
  ball.vx = ball.vy = 0;
  game.trick = tricks[(tricks.indexOf(trick) + 1) % tricks.length];
  return { kind: 'land', trick, streak: game.streak, full };
};

const substep = (game: Kendama, h: number): KendamaEvent | undefined => {
  const { hand, goal, ball, trick, streak } = game;
  const before = hand.x;
  const ease = 1 - Math.exp(-24 * h);
  hand.x += (goal.x - hand.x) * ease;
  hand.y += (goal.y - hand.y) * ease;
  hand.vx = (hand.x - before) / h;
  game.time += h;
  if (game.phase === 'seated') {
    ball.x = hand.x;
    ball.y = hand.y + seats[game.seat];
    return;
  }
  const plane = hand.y + seats[trick];
  const above = ball.y - plane;
  const falling = game.phase === 'flight' && ball.vy < 0;
  const step = falling ? h * slowing(above, streak) : h;
  ball.vy -= gravity * step;
  if (falling && above > 0) {
    const gap = hand.x - ball.x;
    if (Math.abs(landingX(game) - hand.x) < magnetRadius(trick, streak)) {
      const left = (ball.vy + Math.sqrt(ball.vy * ball.vy + 2 * gravity * above)) / gravity;
      const wanted = Math.max(-0.9, Math.min(0.9, gap / Math.max(0.04, left)));
      ball.vx += (wanted - ball.vx) * (1 - Math.exp(-16 * step));
    }
  }
  ball.x += ball.vx * step;
  ball.y += ball.vy * step;
  if (falling && above >= 0 && ball.y <= plane) {
    const gap = ball.x - hand.x;
    if (Math.abs(gap) <= captureRadius(trick, streak)) return land(game);
    const near = Math.abs(gap) < 0.075;
    if (near) {
      ball.vx = Math.sign(gap) * 0.42;
      ball.vy = 0.45;
    }
    game.phase = 'missed';
    game.time = 0;
    game.streak = 0;
    game.run = [];
    return { kind: 'miss', near };
  }
  rope(game);
  if (game.phase === 'flight') return;
  const drag = Math.exp(-(game.phase === 'hang' ? 2.4 : 1.1) * h);
  ball.vx *= drag;
  ball.vy *= drag;
  if (game.phase === 'missed' && game.time > 0.45 && ball.y < hand.y - 0.2) game.phase = 'hang';
  return;
};

export const stepKendama = (game: Kendama, dt: number) => {
  const events: KendamaEvent[] = [];
  const count = Math.max(1, Math.ceil(dt * 240));
  for (let i = 0; i < count; i++) {
    const event = substep(game, dt / count);
    if (event) events.push(event);
  }
  return events;
};

export const aimed = (game: Kendama) =>
  Math.abs(landingX(game) - game.hand.x) < magnetRadius(game.trick, game.streak);
