export type Side = 0 | 1;
export type Judgement = 'perfect' | 'good' | 'early' | 'idle';
export type Ball = {
  id: number;
  state: 'held' | 'flight' | 'carried' | 'loose';
  side: Side;
  from: Side;
  beat: number;
  leftAt: number;
  landsAt: number;
  caughtAt: number;
  throwAt: number;
};
export type JugglingEvent =
  | { kind: 'throw'; side: Side }
  | { kind: 'drop'; ball: number }
  | { kind: 'level'; balls: number }
  | { kind: 'restart' };

const opening: Record<number, number> = { 3: 0.56, 4: 0.48, 5: 0.43 };
const goals: Record<number, number> = { 3: 15, 4: 20 };
export const dwell = 0.32;
export const fumbleTime = 0.8;
export const levelTime = 0.85;

export const beatLength = (balls: number, run: number) =>
  opening[balls] * Math.max(0.62, 0.982 ** run);
export const catchWindow = (beat: number) => Math.min(0.19, beat * 0.37);

export const createJuggling = () => {
  let time = 0;
  let phase: 'ready' | 'play' | 'fumble' | 'level' = 'ready';
  let phaseAt = 0;
  let count = 3;
  let run = 0;
  let streak = 0;
  let best = 0;
  let catches = 0;
  let lockedUntil = 0;
  let lastLanding = 0;
  let balls: Ball[] = [];

  const deal = () => {
    balls = Array.from({ length: count }, (_, id) => ({
      id,
      state: 'held',
      side: (id % 2) as Side,
      from: (id % 2) as Side,
      beat: id,
      leftAt: 0,
      landsAt: 0,
      caughtAt: -1,
      throwAt: Infinity
    }));
  };
  const begin = (delay: number) => {
    phase = 'play';
    phaseAt = time;
    const beat = beatLength(count, run);
    balls.forEach((ball) => (ball.throwAt = time + delay + ball.id * beat));
    lastLanding = time + delay + (count - 1) * beat - dwell * beat;
  };
  const due = () =>
    balls
      .filter((ball) => ball.state === 'flight' && ball.caughtAt < 0)
      .sort((a, b) => a.landsAt - b.landsAt)[0] as Ball | undefined;
  const beat = () => beatLength(count, run);
  deal();

  return {
    get time() {
      return time;
    },
    get phase() {
      return phase;
    },
    get since() {
      return time - phaseAt;
    },
    get count() {
      return count;
    },
    get run() {
      return run;
    },
    get goal() {
      return goals[count];
    },
    get streak() {
      return streak;
    },
    get best() {
      return best;
    },
    get catches() {
      return catches;
    },
    get balls() {
      return balls;
    },
    get beat() {
      return beat();
    },
    due,
    start() {
      if (phase !== 'ready') return false;
      begin(0.12);
      return true;
    },
    reset() {
      count = 3;
      run = streak = 0;
      phase = 'ready';
      phaseAt = time;
      deal();
    },
    press(side?: Side): { result: Judgement; ball?: Ball } {
      const ball = due();
      if (phase !== 'play' || !ball || time < lockedUntil) return { result: 'idle' };
      if (side !== undefined && side !== ball.side) return { result: 'idle' };
      const window = catchWindow(beat());
      const offset = time - ball.landsAt;
      if (offset < -window) {
        lockedUntil = time + 0.1;
        return { result: 'early', ball };
      }
      ball.caughtAt = time;
      streak += 1;
      run += 1;
      catches += 1;
      best = Math.max(best, streak);
      return { result: Math.abs(offset) < window * 0.42 ? 'perfect' : 'good', ball };
    },
    advance(dt: number) {
      const events: JugglingEvent[] = [];
      time += dt;
      if (phase === 'fumble' && time - phaseAt >= fumbleTime) {
        deal();
        begin(0.1);
        events.push({ kind: 'restart' });
      } else if (phase === 'level' && time - phaseAt >= levelTime) {
        count += 1;
        run = 0;
        deal();
        begin(0.25);
        events.push({ kind: 'restart' });
      }
      if (phase !== 'play') return events;
      for (const ball of balls) {
        if (ball.state === 'flight' && ball.caughtAt >= 0 && time >= ball.landsAt) {
          ball.state = 'carried';
          ball.throwAt = Math.max(ball.landsAt + dwell * beat(), ball.caughtAt + 0.06);
        }
      }
      if (goals[count] && run >= goals[count]) {
        phase = 'level';
        phaseAt = time;
        events.push({ kind: 'level', balls: count + 1 });
        return events;
      }
      for (const ball of [...balls].sort((a, b) => a.throwAt - b.throwAt)) {
        if ((ball.state !== 'held' && ball.state !== 'carried') || time < ball.throwAt) continue;
        lastLanding += beat();
        ball.from = ball.side;
        ball.side = (count % 2 ? 1 - ball.side : ball.side) as Side;
        ball.beat += count;
        ball.leftAt = ball.throwAt;
        ball.landsAt = lastLanding;
        ball.caughtAt = -1;
        ball.throwAt = Infinity;
        ball.state = 'flight';
        events.push({ kind: 'throw', side: ball.from });
      }
      const late = due();
      if (late && time > late.landsAt + catchWindow(beat())) {
        phase = 'fumble';
        phaseAt = time;
        balls.forEach((ball) => (ball.state = 'loose'));
        events.push({ kind: 'drop', ball: late.id });
        count = Math.max(3, count - 1);
        run = streak = 0;
      }
      return events;
    }
  };
};

export type Juggling = ReturnType<typeof createJuggling>;
