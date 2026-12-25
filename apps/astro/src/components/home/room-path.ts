import type { Model } from './studio/turn';

export type Stop = {
  model: Model;
  scene?: Model;
  close: Model[];
  stretch: number;
  lasts: number;
  arrives?: number;
  leaving?: boolean;
};
type Zone = { at: number; travel: boolean; from: number; to: number; start: number; end: number };

const travelStretch = 0.38;
const usualSpeed = 1.25;
const hurry = 0.4;
const fastestTravel = 2.3;
const fastestAct = 5;
const pushStops = [2.8, 5];
const jumpLength = 3;
const settling = 600;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const roomPath = (stops: Stop[]) => {
  const zones: Zone[] = [];
  const add = (at: number, travel: boolean, stretch: number, lasts: number) => {
    const { to = 0, end = 0 } = zones.at(-1) ?? {};
    zones.push({ at, travel, from: to, to: to + stretch, start: end, end: end + lasts });
  };
  stops.forEach(({ stretch, lasts, arrives = 1 }, at) => {
    if (at) add(at, true, travelStretch, arrives);
    add(at, false, stretch, lasts);
  });
  const whole = zones.at(-1)!.to;
  const timeAt = (reached: number) => {
    const { from, to, start, end } = zones.find((zone) => reached <= zone.to) ?? zones.at(-1)!;
    return start + ((clamp(reached, from, to) - from) / (to - from)) * (end - start);
  };

  let head: number | undefined;
  let last = 0;
  let born = 0;
  let speed = 0;
  let push = 1;
  let reached = 0;
  let hops = 0;

  const zoneOf = (time: number) => zones.find(({ end }) => time <= end) ?? zones.at(-1)!;
  const step = (now: number, calm: boolean) => {
    const goal = timeAt(reached);
    const delta = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    born ||= now;
    if (head === undefined || calm || now - born < settling) {
      head = goal;
      speed = 0;
      push = 1;
      return;
    }
    const gap = goal - head;
    const far = Math.abs(gap);
    const most = zoneOf(head).travel ? fastestTravel : fastestAct;
    const limit = Math.min(most, usualSpeed + hurry * far);
    const wanted = Math.sign(gap) * Math.min(limit, far * 6);
    speed += (wanted - speed) * (1 - Math.exp(-9 * delta));
    speed = clamp(speed, -most, most);
    const move = speed * delta;
    if (far < 0.002) [head, speed] = [goal, 0];
    else head += Math.abs(move) > far ? gap : move;
    const [slow, fast] = pushStops;
    const close = 1 - clamp((Math.abs(speed) - slow) / (fast - slow), 0, 1);
    push += (close - push) * (1 - Math.exp(-4 * delta));
    if (Math.abs(close - push) < 0.002) push = close;
  };

  return {
    whole,
    topOf: (at: number) => {
      const zone = zones.find((one) => one.at === at && !one.travel)!;
      return at === stops.length - 1 ? 1 : at ? (zone.from + 0.02) / whole : 0;
    },
    scroll(share: number) {
      const next = clamp(share, 0, 1) * whole;
      if (Math.abs(next - reached) > jumpLength) this.hop();
      reached = next;
    },
    hop() {
      if (head === undefined) return;
      hops++;
      head = undefined;
    },
    read(now: number, calm: boolean) {
      if (now !== last || head === undefined) step(now, calm);
      const { at, travel, start, end } = zoneOf(head!);
      const share = (head! - start) / (end - start);
      const { model, close, leaving } = stops[at];
      const early = travel && share < 0.5;
      const near = (stop: Stop, act: number) => (stop.leaving ? 1 - act : act);
      const before = stops[at - 1];
      return {
        at: early ? at - 1 : at,
        hops,
        model,
        close,
        push,
        scene: (early ? before : stops[at]).scene,
        act: early ? 1 : travel ? 0 : share,
        near: near(stops[at], travel ? 0 : share),
        leaving,
        before: travel
          ? { model: before.model, close: before.close, near: near(before, 1), share }
          : undefined
      };
    }
  };
};
export type RoomPath = ReturnType<typeof roomPath>;
