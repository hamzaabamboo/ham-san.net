import * as THREE from 'three';
import { member, type Member } from './crew';
import { hopping, pressed, type Hop, type Hopping } from './hops';
import type { Letters } from './letters';

const { clamp, damp } = THREE.MathUtils;
const beatTime = 0.5;
const together = 2;
const program = [
  { opens: 2, rests: 10 },
  { opens: 9, rests: 14 },
  { opens: 24, rests: 14 }
];
const hurryTime = 0.42;
const edge = -1.86;
const spot = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const floor = (path: [number, number][], high = 0.13): Hop[] =>
  path.map(([x, z]) => ({ to: spot(x, 0.012, z), high }));
const reversed = (path: [number, number][]) => [...path].reverse();

const toLetters: [number, number][] = [
  [0.72, -1.02],
  [0.42, -0.62],
  [0.1, -0.22],
  [-0.22, 0.18],
  [-0.58, 0.56],
  [-0.98, 0.92],
  [-1.42, 1.28]
];
const toBeanbag: [number, number][] = [
  [0.92, -1.02],
  [1.26, -0.72],
  [1.42, -0.28],
  [1.36, 0.16]
];
const toPiano: [number, number][] = [
  [0.36, 1.2],
  [-0.02, 1.08],
  [-0.42, 0.94],
  [-0.84, 0.78]
];

type Guest = {
  who: Member;
  offset: number;
  style: number;
  act?: number;
  route?: () => Hop[];
  late: number;
  called?: number;
  out?: { trip: Hopping; from: number };
  back?: { from: THREE.Vector3; yaw: number; t: number };
  cheered: number;
  joy: number;
  view: number;
};

export type PartyScene = {
  wild: boolean;
  letters: boolean;
  grooving: boolean;
  view: number;
  eye?: THREE.Vector3;
  busy: boolean;
};

export const party = (room: THREE.Object3D, title: Letters) => {
  let guests: Guest[] | undefined;
  let bag: Member | undefined;
  let beat = 0;
  const acts = program.map(({ opens }) => ({ opens, on: false }));
  let bounced = 9;
  let still = true;
  let breathed = 0;
  const keys: { node: THREE.Object3D; high: number; z: number; since: number }[] = [];

  const strike = (z: number) =>
    keys.forEach((key) => {
      if (Math.abs(key.z - z) < 0.036) key.since = 0;
    });

  const bagTop = (x: number, z: number) => {
    const ray = new THREE.Raycaster(spot(x, 2, z), spot(0, -1, 0));
    const [hit] = bag ? ray.intersectObject(bag.holder, true) : [];
    return spot(x, (hit?.point.y ?? 0.45) - 0.02, z);
  };

  const ringLetters = (home: THREE.Vector3): Hop[] => {
    const out = title.perches(0.24).reverse();
    const again = title.perches(0.72);
    if (out.length < 2) return [];
    const ring = [...out, ...again].map(({ glyph, at }) => ({
      to: at,
      high: 0.17,
      front: true,
      landed: () => title.press(glyph, 0.85)
    }));
    return [
      { to: spot(toLetters[0][0], 0.012, toLetters[0][1]), high: 0.14, beats: 1.5 },
      ...floor(toLetters.slice(1)),
      ...ring,
      ...floor(reversed(toLetters)),
      { to: home, high: 0.3, beats: 1.5 }
    ];
  };
  const bounceOn = (home: THREE.Vector3): Hop[] => {
    const top = bagTop(1.97, 0.55);
    const land = () => (bounced = 0);
    const jumps = Array.from({ length: 6 }, (_, i) => ({
      to: top,
      high: i < 1 ? 0.3 : 0.5,
      beats: 2,
      flip: i % 3 === 2 ? Math.PI * 2 : 0,
      landed: land
    }));
    return [
      { to: spot(toBeanbag[0][0], 0.012, toBeanbag[0][1]), high: 0.12, beats: 1 },
      ...floor(toBeanbag.slice(1)),
      { to: top, high: 0.3, beats: 1, landed: land },
      ...jumps,
      ...floor(reversed(toBeanbag), 0.15),
      { to: home, high: 0.24, beats: 1 }
    ];
  };
  const playPiano = (home: THREE.Vector3): Hop[] => {
    const run = [0.84, 0.72, 0.6, 0.48, 0.6, 0.72, 0.6, 0.48, 0.36, 0.24, 0.36, 0.24];
    const tune = [...run, ...[...run].reverse()].map((z, i) => ({
      to: spot(-1.455, 0.799, z),
      high: 0.075,
      beats: i % 4 === 3 ? 1 : 0.5,
      landed: () => strike(z)
    }));
    return [
      ...floor(toPiano, 0.11),
      { to: spot(-1.455, 0.799, 0.72), high: 0.34, beats: 2, landed: () => strike(0.72) },
      ...tune,
      { to: spot(-0.84, 0.012, 0.78), high: 0.16, beats: 1.5 },
      ...floor(reversed(toPiano.slice(0, -1)), 0.11),
      { to: home, high: 0.16 }
    ];
  };

  const invite = () => {
    const found = (name: string) => room.getObjectByName(`Item ${name}`);
    const named = (name: string, more: Partial<Guest> = {}): Guest | undefined => {
      const holder = found(name) ?? room.getObjectByName(name);
      if (!holder) return undefined;
      const who = member(holder);
      const style = Math.round(who.home.x * 7 + who.home.z * 5);
      return {
        who,
        offset: (who.home.x + who.home.z * 0.5) * 0.35,
        style,
        late: 0,
        cheered: 9,
        joy: 0,
        view: 0,
        ...more
      };
    };
    const beanbag = found('beanbag');
    if (!beanbag || !found('plush-cat') || !found('plush-raven')) return;
    bag = member(beanbag);
    const walkers = ['peach', 'pink-bear', 'raven'].map((name, i) => {
      const guest = named(`plush-${name}`, { act: 0, late: i * 2 });
      if (guest) guest.route = () => ringLetters(guest.who.home);
      return guest;
    });
    const jumper = named('plush-sleepy', { act: 1 });
    if (jumper) jumper.route = () => bounceOn(jumper.who.home);
    const pianist = named('plush-cat', { act: 2 });
    if (pianist) pianist.route = () => playPiano(pianist.who.home);
    const audience = [
      'purple-suit',
      'ginger',
      'tealeye',
      'blonde',
      'white-round',
      'striped-dog',
      'chick'
    ].map((name) => named(`plush-${name}`));
    const others = room.children
      .filter(({ name }) => name === 'Item plush-twintail' || name === 'Item lucky-cat')
      .map((holder) => {
        const who = member(holder);
        return {
          who,
          offset: who.home.z,
          style: 1,
          late: 0,
          cheered: 9,
          joy: 0,
          view: 0
        };
      });
    guests = [...walkers, jumper, pianist, ...audience, named('Taiko plush'), ...others].filter(
      (guest) => !!guest
    );
    room.traverse((node) => {
      if (/^Keyboard white key/.test(node.name))
        keys.push({ node, high: node.position.y, z: node.position.z, since: 9 });
    });
  };

  const groove = (
    guest: Guest,
    { view: across, eye }: PartyScene,
    delta: number,
    looks: number
  ) => {
    const { who, offset, style } = guest;
    const count = breathed / beatTime + offset;
    const share = count - Math.floor(count);
    const down = pressed(Math.min(share, 1 - share) * 0.5);
    const wave = (count / 24 + style * 0.19 + 10) % 1;
    const jump = wave < 1 / 24 ? Math.sin(wave * 24 * Math.PI) * 0.04 : 0;
    const view = eye ? Math.atan2(eye.x - who.home.x, eye.z - who.home.z) : across;
    const lean = Math.sin(count * Math.PI) * (style % 2 ? 0.055 : 0.03);
    const near = Math.atan2(Math.sin(view - who.yaw), Math.cos(view - who.yaw));
    const goal = Math.abs(near) < 1.9 ? clamp(near, -0.5, 0.5) + looks * 0.3 : 0;
    guest.view = damp(guest.view, goal, 2, delta);
    const cheer = clamp(guest.cheered, 0, 1);
    const glad = Math.sin(cheer * Math.PI) * guest.joy;
    const spin = guest.joy < 1 ? 0 : (cheer * cheer * (3 - 2 * cheer)) % 1;
    guest.cheered += delta / 0.55;
    who.sway(
      1 - 0.045 * down + 0.08 * glad,
      lean * (1 - glad),
      guest.view + spin * Math.PI * 2,
      jump + glad * 0.13
    );
  };

  const bring = (guest: Guest) => {
    if (!guest.out) return;
    const { at, yaw } = guest.out.trip.pose(beat - guest.out.from, guest.view);
    guest.out = undefined;
    guest.back = at.x < edge ? undefined : { from: at.clone(), yaw, t: 0 };
    guest.who.rest();
  };
  const reset = () => {
    if (still) return;
    still = true;
    acts.forEach((act) => {
      act.on = false;
      act.opens = Math.max(act.opens, beat + 2);
    });
    guests?.forEach((guest) => {
      guest.out = guest.back = guest.called = undefined;
      guest.who.rest();
    });
    bag?.rest();
    keys.forEach((key) => {
      key.since = 9;
      key.node.position.y = key.high;
    });
  };
  const seat = new THREE.Vector3();

  return {
    reset,
    cheer(ray: THREE.Ray, how = 0.3) {
      guests?.forEach((guest) => {
        if (guest.out || guest.back || (guest.cheered < 3 && how < 1)) return;
        seat.copy(guest.who.home).y += guest.who.tall / 2;
        if (ray.distanceToPoint(seat) > guest.who.tall * 0.5) return;
        guest.cheered = 0;
        guest.joy = how;
      });
    },
    update(scene: PartyScene, delta: number, looks: number) {
      if (!scene.grooving) {
        reset();
        return false;
      }
      if (!guests) invite();
      if (!guests) return false;
      still = false;
      breathed += delta;
      if (scene.wild) beat += delta / beatTime;
      acts.forEach((act, i) => {
        const cast = guests!.filter((guest) => guest.act === i);
        if (act.on) {
          if (cast.some((guest) => guest.out || guest.called)) return;
          act.on = false;
          act.opens = beat + program[i].rests;
          return;
        }
        const ready = scene.wild && beat >= act.opens && (i > 0 || scene.letters);
        if (!ready || acts.filter(({ on }) => on).length >= together) return;
        act.on = true;
        cast.forEach((guest) => (guest.called = Math.ceil(beat) + guest.late));
      });
      for (const guest of guests) {
        const { who, route } = guest;
        const welcome = scene.wild && (scene.letters || guest.act !== 0);
        if (guest.out && !welcome) bring(guest);
        if (guest.back) {
          const { back } = guest;
          back.t = Math.min(1, back.t + delta / hurryTime);
          const t = THREE.MathUtils.smootherstep(back.t, 0, 1);
          seat.lerpVectors(back.from, who.home, t).y += Math.sin(Math.PI * t) * 0.2;
          who.place({ at: seat, yaw: back.yaw + (who.yaw - back.yaw) * t });
          if (back.t === 1) guest.back = undefined;
          continue;
        }
        if (guest.called && !welcome) guest.called = undefined;
        if (route && guest.called && beat >= guest.called) {
          guest.called = undefined;
          const hops = route();
          if (hops.length)
            guest.out = { trip: hopping(who.home, who.yaw, hops), from: Math.ceil(beat) };
        }
        if (guest.out && beat >= guest.out.from) {
          const { trip, from } = guest.out;
          who.place(trip.pose(beat - from, scene.view));
          if (beat - from < trip.long) continue;
          guest.out = undefined;
          guest.view = 0;
        }
        if (!scene.busy) groove(guest, scene, delta, looks);
      }
      bounced += delta;
      bag?.sway(1 - 0.2 * Math.exp(-5.5 * bounced) * Math.cos(13 * bounced), 0);
      for (const key of keys) {
        key.since += delta;
        const deep = key.since < 0.32 ? Math.sin(Math.PI * Math.sqrt(key.since / 0.32)) : 0;
        key.node.position.y = key.high - deep * 0.012;
      }
      return true;
    }
  };
};
export type Party = ReturnType<typeof party>;
