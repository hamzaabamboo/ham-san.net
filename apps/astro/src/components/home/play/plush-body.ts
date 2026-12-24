import { settleTogether } from './plush-settle';
import type { Collider, Contact } from './plush-solids';

export type PlushPlan = {
  points: number[][];
  radii: number[];
  parts: number[];
  near: number[][];
};
export type Vec = [number, number, number];
export type Quat = [number, number, number, number];
type Hand = { at: Vec; radius: number; moved: Vec; firm: number };
type Grip = { members: { index: number; offset: Vec; pull: number }[]; at: Vec };
type Hold = { at: Vec; turn: Quat; pull: number };
type Cluster = {
  members: Uint16Array;
  offsets: Float64Array;
  stiffness: number;
  give: number;
};

const tick = 1 / 180;
const mostDue = 1 / 20;
const passes = 3;
const floppy = 0.72;
const drag = 0.35;
const friction = 0.85;
const mostStretch = 1.14;
const stuffing = 60;
const limpness = 7;
const mostPress = 0.012;
const softly = 0.4;

const middleOf = (points: Float64Array, members: ArrayLike<number>): Vec => {
  const sum: Vec = [0, 0, 0];
  for (let i = 0; i < members.length; i++)
    for (let k = 0; k < 3; k++) sum[k] += points[members[i] * 3 + k] / members.length;
  return sum;
};

const turnTowards = (a: Float64Array, q: Float64Array, at: number) => {
  for (let round = 0; round < 3; round++) {
    const x = q[at];
    const y = q[at + 1];
    const z = q[at + 2];
    const w = q[at + 3];
    const r00 = 1 - 2 * (y * y + z * z);
    const r10 = 2 * (x * y + w * z);
    const r20 = 2 * (x * z - w * y);
    const r01 = 2 * (x * y - w * z);
    const r11 = 1 - 2 * (x * x + z * z);
    const r21 = 2 * (y * z + w * x);
    const r02 = 2 * (x * z + w * y);
    const r12 = 2 * (y * z - w * x);
    const r22 = 1 - 2 * (x * x + y * y);
    let ox = r10 * a[6] - r20 * a[3] + r11 * a[7] - r21 * a[4] + r12 * a[8] - r22 * a[5];
    let oy = r20 * a[0] - r00 * a[6] + r21 * a[1] - r01 * a[7] + r22 * a[2] - r02 * a[8];
    let oz = r00 * a[3] - r10 * a[0] + r01 * a[4] - r11 * a[1] + r02 * a[5] - r12 * a[2];
    const along =
      r00 * a[0] +
      r10 * a[3] +
      r20 * a[6] +
      r01 * a[1] +
      r11 * a[4] +
      r21 * a[7] +
      r02 * a[2] +
      r12 * a[5] +
      r22 * a[8];
    const scale = 1 / (Math.abs(along) + 1e-12);
    ox *= scale;
    oy *= scale;
    oz *= scale;
    const angle = Math.hypot(ox, oy, oz);
    if (angle < 2e-4) return;
    const s = Math.sin(angle / 2) / angle;
    const dx = ox * s;
    const dy = oy * s;
    const dz = oz * s;
    const dw = Math.cos(angle / 2);
    const nx = dw * x + dx * w + dy * z - dz * y;
    const ny = dw * y - dx * z + dy * w + dz * x;
    const nz = dw * z + dx * y - dy * x + dz * w;
    const nw = dw * w - dx * x - dy * y - dz * z;
    const size = 1 / Math.hypot(nx, ny, nz, nw);
    q[at] = nx * size;
    q[at + 1] = ny * size;
    q[at + 2] = nz * size;
    q[at + 3] = nw * size;
  }
};

export const rotate = (q: ArrayLike<number>, at: number, x: number, y: number, z: number): Vec => {
  const qx = q[at];
  const qy = q[at + 1];
  const qz = q[at + 2];
  const qw = q[at + 3];
  const tx = 2 * (qy * z - qz * y);
  const ty = 2 * (qz * x - qx * z);
  const tz = 2 * (qx * y - qy * x);
  return [
    x + qw * tx + qy * tz - qz * ty,
    y + qw * ty + qz * tx - qx * tz,
    z + qw * tz + qx * ty - qy * tx
  ];
};

export const createPlushBody = (plan: PlushPlan, size: number) => {
  const count = plan.points.length;
  const rest = Float64Array.from(plan.points.flat(), (value) => value * size);
  const radii = Float64Array.from(plan.radii, (value) => value * size);
  const shown = rest.slice();
  const at = rest.slice();
  const before = rest.slice();
  const speed = new Float64Array(count * 3);
  const turns = new Float64Array(count * 4).map((_, i) => Number(i % 4 === 3));
  const goal = new Float64Array(count * 3);
  const votes = new Float64Array(count);
  const moment = new Float64Array(9);
  const everyone = (keep: (part: number) => boolean) =>
    plan.parts.flatMap((part, i) => (keep(part) ? [i] : []));
  const cluster = (members: number[], stiffness: number): Cluster => {
    const middle = middleOf(rest, members);
    const offsets = members.flatMap((i) => [0, 1, 2].map((k) => rest[i * 3 + k] - middle[k]));
    return {
      members: Uint16Array.from(members),
      offsets: Float64Array.from(offsets),
      stiffness,
      give: plan.parts[members[0]] === 0 ? 0.2 : plan.parts[members[0]] === 1 ? 0.07 : 0
    };
  };
  const clusters = plan.near.map((mates, i) => cluster([i, ...mates], 1));
  const limbs = Array.from({ length: Math.max(...plan.parts) + 1 }, (_, part) =>
    everyone((other) => other === part)
  );
  const wholes = [
    ...limbs.map((members) => cluster(members, 9)),
    cluster(
      everyone((part) => part < 2),
      7
    )
  ];
  const wholeTurns = new Float64Array(wholes.length * 4).map((_, i) => Number(i % 4 === 3));
  const core = limbs[0];
  const all = everyone(() => true);
  const guided = everyone((part) => part < 2);
  const heart = middleOf(rest, core);
  const seams = Uint16Array.from(
    plan.near.flatMap((mates, i) => mates.filter((j) => j > i).flatMap((j) => [i, j]))
  );
  const between = (i: number, j: number) =>
    Math.hypot(
      rest[i * 3] - rest[j * 3],
      rest[i * 3 + 1] - rest[j * 3 + 1],
      rest[i * 3 + 2] - rest[j * 3 + 2]
    );
  const lengths = Float64Array.from(
    { length: seams.length / 2 },
    (_, pair) => between(seams[pair * 2], seams[pair * 2 + 1]) * mostStretch
  );
  const strangers: number[] = [];
  for (let i = 0; i < count; i++)
    for (let j = i + 1; j < count; j++)
      if (plan.parts[i] !== plan.parts[j] && !plan.near[i].includes(j)) strangers.push(i, j);
  const spacing = Float64Array.from({ length: strangers.length / 2 }, (_, pair) => {
    const i = strangers[pair * 2];
    const j = strangers[pair * 2 + 1];
    return Math.min(between(i, j), radii[i] + radii[j]);
  });

  let hold: Hold | undefined;
  let led: Hold | undefined;
  let due = 0;
  let swept: Vec = [0, 0, 0];
  let grip: Grip | undefined;
  let hand: Hand | undefined;
  let squeeze = 0;
  let impact = 0;
  let touched = 0;

  const match = ({ members, offsets, stiffness, give }: Cluster, q: Float64Array, slot: number) => {
    const total = members.length;
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (let i = 0; i < total; i++) {
      const j = members[i] * 3;
      mx += at[j];
      my += at[j + 1];
      mz += at[j + 2];
    }
    mx /= total;
    my /= total;
    mz /= total;
    moment.fill(0);
    for (let i = 0; i < total; i++) {
      const j = members[i] * 3;
      const o = i * 3;
      const ox = offsets[o];
      const oy = offsets[o + 1];
      const oz = offsets[o + 2];
      const x = at[j] - mx;
      const y = at[j + 1] - my;
      const z = at[j + 2] - mz;
      moment[0] += x * ox;
      moment[1] += x * oy;
      moment[2] += x * oz;
      moment[3] += y * ox;
      moment[4] += y * oy;
      moment[5] += y * oz;
      moment[6] += z * ox;
      moment[7] += z * oy;
      moment[8] += z * oz;
    }
    turnTowards(moment, q, slot);
    const x = q[slot];
    const y = q[slot + 1];
    const z = q[slot + 2];
    const w = q[slot + 3];
    const slim = 1 - squeeze * give;
    const tall = 1 + squeeze * give * 0.35;
    const xx = (1 - 2 * (y * y + z * z)) * slim;
    const xy = 2 * (x * y - w * z) * tall;
    const xz = 2 * (x * z + w * y) * slim;
    const yx = 2 * (x * y + w * z) * slim;
    const yy = (1 - 2 * (x * x + z * z)) * tall;
    const yz = 2 * (y * z - w * x) * slim;
    const zx = 2 * (x * z - w * y) * slim;
    const zy = 2 * (y * z + w * x) * tall;
    const zz = (1 - 2 * (x * x + y * y)) * slim;
    for (let i = 0; i < total; i++) {
      const j = members[i] * 3;
      const o = i * 3;
      const ox = offsets[o];
      const oy = offsets[o + 1];
      const oz = offsets[o + 2];
      goal[j] += (mx + xx * ox + xy * oy + xz * oz) * stiffness;
      goal[j + 1] += (my + yx * ox + yy * oy + yz * oz) * stiffness;
      goal[j + 2] += (mz + zx * ox + zy * oy + zz * oz) * stiffness;
      votes[members[i]] += stiffness;
    }
  };
  const keepShape = () => {
    goal.fill(0);
    votes.fill(0);
    for (let i = 0; i < wholes.length; i++) match(wholes[i], wholeTurns, i * 4);
    for (let i = 0; i < clusters.length; i++) match(clusters[i], turns, i * 4);
    for (let i = 0; i < count * 3; i++) at[i] += floppy * (goal[i] / votes[(i / 3) | 0] - at[i]);
    for (let pair = 0; pair < lengths.length; pair++) {
      const i = seams[pair * 2] * 3;
      const j = seams[pair * 2 + 1] * 3;
      const x = at[i] - at[j];
      const y = at[i + 1] - at[j + 1];
      const z = at[i + 2] - at[j + 2];
      const apart = Math.sqrt(x * x + y * y + z * z);
      if (apart <= lengths[pair]) continue;
      const pull = (0.5 * (apart - lengths[pair])) / apart;
      at[i] -= x * pull;
      at[i + 1] -= y * pull;
      at[i + 2] -= z * pull;
      at[j] += x * pull;
      at[j + 1] += y * pull;
      at[j + 2] += z * pull;
    }
  };
  const keepApart = () => {
    for (let pair = 0; pair < spacing.length; pair++) {
      const i = strangers[pair * 2] * 3;
      const j = strangers[pair * 2 + 1] * 3;
      const x = at[i] - at[j];
      const y = at[i + 1] - at[j + 1];
      const z = at[i + 2] - at[j + 2];
      const square = x * x + y * y + z * z;
      if (square >= spacing[pair] ** 2 || square < 1e-12) continue;
      const apart = Math.sqrt(square);
      const push = (0.25 * (spacing[pair] - apart)) / apart;
      at[i] += x * push;
      at[i + 1] += y * push;
      at[i + 2] += z * push;
      at[j] -= x * push;
      at[j + 1] -= y * push;
      at[j + 2] -= z * push;
    }
  };
  const press = (i: number, { normal, depth }: Contact, moved: Vec, grab: number) => {
    const slide: Vec = [0, 0, 0];
    let along = 0;
    for (let k = 0; k < 3; k++) {
      slide[k] = at[i * 3 + k] - before[i * 3 + k] - moved[k];
      along += slide[k] * normal[k];
    }
    let length = 0;
    for (let k = 0; k < 3; k++) {
      slide[k] -= along * normal[k];
      length += slide[k] ** 2;
    }
    length = Math.sqrt(length);
    const kept = length < grab * depth ? 1 : (grab * depth) / length;
    for (let k = 0; k < 3; k++) at[i * 3 + k] += normal[k] * depth - slide[k] * kept;
  };
  const still: Vec = [0, 0, 0];
  const standing = ({ at: middle, turn }: Hold, i: number) =>
    rotate(
      turn,
      0,
      rest[i * 3] - heart[0],
      rest[i * 3 + 1] - heart[1],
      rest[i * 3 + 2] - heart[2]
    ).map((value, k) => value + middle[k]) as Vec;
  const lead = (share: number) => {
    if (!hold || !led) return (led = hold);
    const { at: from, turn: old } = led;
    const same = old.reduce((sum, value, k) => sum + value * hold!.turn[k], 0) < 0 ? -1 : 1;
    const turn = old.map((value, k) => value + (hold!.turn[k] * same - value) * share);
    const size = Math.hypot(...turn);
    led = {
      at: from.map((value, k) => value + (hold!.at[k] - value) * share) as Vec,
      turn: turn.map((value) => value / size) as Quat,
      pull: hold.pull
    };
  };
  const obey = (colliders: Collider[], first: boolean) => {
    if (led)
      for (const i of guided) {
        const pull = led.pull * (plan.parts[i] ? 0.3 : 1);
        const spot = standing(led, i);
        for (let k = 0; k < 3; k++) at[i * 3 + k] += pull * (spot[k] - at[i * 3 + k]);
      }
    if (grip)
      for (const { index, offset, pull } of grip.members)
        for (let k = 0; k < 3; k++)
          at[index * 3 + k] += pull * (grip.at[k] + offset[k] - at[index * 3 + k]);
    for (let i = 0; i < count; i++) {
      const x = at[i * 3];
      const y = at[i * 3 + 1];
      const z = at[i * 3 + 2];
      if (hand) {
        const away: Vec = [x - hand.at[0], y - hand.at[1], z - hand.at[2]];
        const apart = Math.hypot(...away);
        const depth = softly * hand.firm * Math.min(mostPress, hand.radius + radii[i] - apart);
        if (depth > 0 && apart > 1e-6) {
          touched = Math.max(touched, depth);
          press(i, { normal: away.map((v) => v / apart) as Vec, depth }, hand.moved, 0.22);
        }
      }
      for (const collide of colliders) {
        const contact = collide(at[i * 3], at[i * 3 + 1], at[i * 3 + 2], radii[i]);
        if (!contact) continue;
        if (first) {
          const { normal } = contact;
          const into = -(
            speed[i * 3] * normal[0] +
            speed[i * 3 + 1] * normal[1] +
            speed[i * 3 + 2] * normal[2]
          );
          impact = Math.max(impact, into);
        }
        press(i, contact, still, friction);
      }
    }
  };

  const show = () => {
    const share = due / tick;
    for (let i = 0; i < count * 3; i++) shown[i] = before[i] + (at[i] - before[i]) * share;
  };

  return {
    count,
    at: shown,
    rest,
    turns,
    radii,
    heart,
    parts: plan.parts,
    get impact() {
      return impact;
    },
    get touched() {
      return touched;
    },
    get middle() {
      return middleOf(shown, core);
    },
    get pace() {
      let sum = 0;
      for (const value of speed) sum += value * value;
      return Math.sqrt(sum / count);
    },
    hold(next?: Hold) {
      hold = next;
      if (!next) led = undefined;
    },
    posed: (i: number) =>
      hold ? standing(hold, i) : ([0, 1, 2].map((k) => shown[i * 3 + k]) as Vec),
    grip(index: number, reach: number, point: Vec) {
      const members: Grip['members'] = [];
      for (let i = 0; i < count; i++) {
        const apart = Math.hypot(...[0, 1, 2].map((k) => at[i * 3 + k] - at[index * 3 + k]));
        if (apart > reach || (i !== index && plan.parts[i] !== plan.parts[index])) continue;
        members.push({
          index: i,
          offset: [0, 1, 2].map((k) => at[i * 3 + k] - point[k]) as Vec,
          pull: 0.42 * (1 - apart / reach) + 0.04
        });
      }
      grip = { members, at: [...point] };
    },
    drag(point: Vec) {
      if (grip) grip.at = [...point];
    },
    release() {
      grip = undefined;
    },
    hand(next?: Hand) {
      hand = next;
      swept = next ? (swept.map((value, k) => value + next.moved[k]) as Vec) : [0, 0, 0];
    },
    squeeze(amount: number) {
      squeeze = amount;
    },
    place(middle: Vec, turn: Quat) {
      for (let i = 0; i < count; i++) {
        const spot = standing({ at: middle, turn, pull: 1 }, i);
        for (let k = 0; k < 3; k++) at[i * 3 + k] = before[i * 3 + k] = shown[i * 3 + k] = spot[k];
        turns.set(turn, i * 4);
      }
      wholes.forEach((_, i) => wholeTurns.set(turn, i * 4));
      speed.fill(0);
      due = 0;
    },
    step(delta: number, gravity: number, colliders: Collider[] = []) {
      if (!(delta > 0)) return;
      due += Math.min(delta, mostDue);
      const ticks = Math.floor(due / tick + 1e-9);
      due = Math.max(0, due - ticks * tick);
      if (!ticks) return show();
      impact = touched = 0;
      const calm = Math.exp(-drag * tick);
      if (hand) hand = { ...hand, moved: swept.map((value) => value / ticks) as Vec };
      swept = [0, 0, 0];
      for (let n = 0; n < ticks; n++) {
        lead(1 / (ticks - n));
        for (let i = 0; i < count * 3; i++) {
          speed[i] = speed[i] * calm - (i % 3 === 1 ? gravity * tick : 0);
          before[i] = at[i];
          at[i] += speed[i] * tick;
        }
        for (let pass = 0; pass < passes; pass++) {
          keepShape();
          obey(colliders, n === 0 && pass === 0);
        }
        keepApart();
        for (let i = 0; i < count * 3; i++) speed[i] = (at[i] - before[i]) / tick;
        for (const members of limbs)
          settleTogether(at, speed, members, 1 - Math.exp(-stuffing * tick));
        settleTogether(at, speed, all, 1 - Math.exp(-limpness * tick));
      }
      show();
    }
  };
};
export type PlushBody = ReturnType<typeof createPlushBody>;
