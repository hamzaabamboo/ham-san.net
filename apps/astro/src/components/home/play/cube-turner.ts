import { newCube, turnCube, type Axis, type Cubie, type Turn } from './cube';

export type TurnSource = 'scramble' | 'player' | 'undo';
type Job = { turn: Turn; source: TurnSource; seconds: number };
type Active = {
  axis: Axis;
  layers: number[];
  angle: number;
  from: number;
  goal: number;
  time: number;
  seconds: number;
  held: boolean;
  source: TurnSource;
};

const quarter = Math.PI / 2;
const settle = 0.13;

export const createTurner = (onTurn: (turn: Turn, source: TurnSource) => void) => {
  let cube: Cubie[] = newCube();
  let queue: Job[] = [];
  let active: Active | undefined;

  const commit = () => {
    if (!active) return;
    const { axis, layers, goal, source } = active;
    const turn = { axis, layers, quarters: Math.round(goal / quarter) };
    active = undefined;
    if (!turn.quarters) return;
    cube = turnCube(cube, turn);
    onTurn(turn, source);
  };

  const begin = () => {
    const job = queue.shift();
    if (!job) return;
    const { turn, source, seconds } = job;
    active = {
      axis: turn.axis,
      layers: turn.layers,
      angle: 0,
      from: 0,
      goal: turn.quarters * quarter,
      time: 0,
      seconds: seconds * Math.sqrt(Math.abs(turn.quarters)),
      held: false,
      source
    };
  };

  const release = (flick = 0) => {
    if (!active?.held) return;
    const reach = active.angle + Math.max(-0.7, Math.min(0.7, flick));
    let quarters = Math.round(reach / quarter);
    if (!quarters && Math.abs(active.angle) > 0.42) quarters = Math.sign(active.angle);
    active.held = false;
    active.from = active.angle;
    active.goal = quarters * quarter;
    active.time = 0;
    active.seconds = settle;
  };

  const advance = (dt: number) => {
    let left = dt;
    for (;;) {
      if (!active) begin();
      if (!active || active.held) return;
      const step = Math.min(left, active.seconds - active.time);
      active.time += step;
      left -= step;
      const t = active.seconds > 0 ? Math.min(1, active.time / active.seconds) : 1;
      active.angle = active.from + (active.goal - active.from) * t * (2 - t);
      if (t < 1) return;
      commit();
    }
  };

  const finish = () => {
    release();
    advance(Infinity);
  };

  return {
    get cube() {
      return cube;
    },
    get active() {
      return active;
    },
    get busy() {
      return Boolean(active || queue.length);
    },
    get scrambling() {
      return active?.source === 'scramble' || queue.some((job) => job.source === 'scramble');
    },
    push(turn: Turn, source: TurnSource, seconds: number) {
      release();
      queue.push({ turn, source, seconds });
    },
    clear() {
      release();
      queue = [];
    },
    grab(axis: Axis, layer: number) {
      finish();
      active = {
        axis,
        layers: [layer],
        angle: 0,
        from: 0,
        goal: 0,
        time: 0,
        seconds: settle,
        held: true,
        source: 'player'
      };
    },
    drag(angle: number) {
      if (active?.held) active.angle = Math.max(-Math.PI, Math.min(Math.PI, angle));
    },
    reset() {
      queue = [];
      active = undefined;
      cube = newCube();
    },
    release,
    advance,
    finish
  };
};
