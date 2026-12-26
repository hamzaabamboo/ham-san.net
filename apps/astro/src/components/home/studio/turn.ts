import * as THREE from 'three';
import { homeStops } from '~/utils/corners';
import type { Shot } from './shots';
import { albumSpot } from './things/photo-album';
import { middleOf } from './things/letter-spots';
import { boxAt } from './things/ticket-box';

const { clamp, degToRad, euclideanModulo, lerp, radToDeg, smootherstep } = THREE.MathUtils;
type Triple = [number, number, number];
export type View = {
  yaw: number;
  pitch: number;
  reach: number;
  fov: number;
  aim: Triple;
  shift: [number, number];
};
export type Box = {
  x: number;
  y: number;
  side: number;
  controls?: { top: number; right: number; bottom: number };
};
export const last = homeStops['home-outro'];
export const stopOf = {
  projects: homeStops['home-builds'],
  now: homeStops['home-now'],
  photos: homeStops['home-photos'],
  notes: homeStops['home-notes'],
  events: homeStops['home-crowd'],
  hobbies: homeStops['home-practice']
};
const half = Math.tan(degToRad(13));
type Angle = { yaw: number; pitch: number; aim: Triple; reach: number; middle: [number, number] };

export const compass = (yaw: number, pitch: number) => {
  const [turn, lift] = [degToRad(yaw), degToRad(pitch)];
  const out = new THREE.Vector3(
    Math.sin(turn) * Math.cos(lift),
    Math.sin(lift),
    Math.cos(turn) * Math.cos(lift)
  );
  const right = new THREE.Vector3(Math.cos(turn), 0, -Math.sin(turn));
  return { out, right, up: new THREE.Vector3().crossVectors(out, right) };
};

const fitted = (yaw: number, pitch: number): Angle => {
  const { out, right, up } = compass(yaw, pitch);
  const near = (x: number, z: number) => x * out.x + z * out.z;
  const plan = [-1.9, 3.39].flatMap((x) => [-2.05, 1.95].map((z) => [x, z]));
  const closest = plan.reduce((a, b) => (near(a[0], a[1]) > near(b[0], b[1]) ? a : b));
  const corners = plan.flatMap((spot) => {
    const [x, z] = spot;
    const foot = new THREE.Vector3(x, -0.17, z);
    return spot === closest ? [foot] : [foot, new THREE.Vector3(x, 2.36, z)];
  });
  const aim = new THREE.Vector3(0.75, 0.9, 0);
  const way = new THREE.Vector3();
  let reach = 14.6;
  for (let i = 0; i < 8; i++) {
    const seen = corners.map((corner) => {
      way.copy(corner).sub(aim);
      const depth = reach - way.dot(out);
      return [way.dot(right) / depth, way.dot(up) / depth];
    });
    const [low, high] = [Math.min, Math.max].map((pick) =>
      [0, 1].map((axis) => pick(...seen.map((spot) => spot[axis])))
    );
    aim
      .addScaledVector(right, ((low[0] + high[0]) / 2) * reach)
      .addScaledVector(up, ((low[1] + high[1]) / 2) * reach);
    reach *= Math.max((high[0] - low[0]) / 2 / half, (high[1] - low[1]) / 1.6 / half) / 0.98;
  }
  return { yaw, pitch, reach, aim: aim.toArray(), middle: [0.5, 0.4] };
};

const hero = (yaw: number, aim: Triple, wide: number, pitch = 13): Angle => ({
  yaw,
  pitch,
  aim,
  reach: wide / 2 / half,
  middle: [0.5, 0.4]
});

export const models = {
  front: { yaw: -52, pitch: 24, reach: 14.6, aim: [0.92, 0.86, -0.05], middle: [0.53, 0.36] },
  projects: fitted(40, 21),
  photos: fitted(164, 46),
  notes: fitted(-66, 18),
  events: fitted(-48, 40),
  hobbies: fitted(-30, 20),
  about: fitted(-52, 24),
  contact: fitted(60, 20),
  tags: fitted(-74, 25),
  desk: fitted(38, 20),
  door: fitted(128, 30),
  shelf: fitted(218, 22),
  wall: fitted(268, 17),
  back: fitted(308, 24),
  heroHome: { yaw: -52, pitch: 27, reach: 14.6, aim: [0.92, 0.86, -0.05], middle: [0.53, 0.36] },
  closeHome: { yaw: -38, pitch: 19, reach: 9.6, aim: [1.15, 0.8, -0.35], middle: [0.5, 0.4] },
  closeFloor: hero(-40, [1.42, 0.45, -1.3], 1.24, 10),
  closeCards: hero(-60, [1.92, 0.4, -0.54], 0.58, 24),
  closePen: hero(-54, [1.94, 0.402, -0.39], 0.5, 18),
  closeKendama: hero(-54, [2.2, 0.485, -0.47], 0.62, 9),
  closeNotes: hero(-58, [2.9, 1.2, -1.24], 1.02, 13),
  closeEvents: hero(-91, [3.2, 1.53, 1.09], 1.16, 3),
  closePhotos: hero(181, [albumSpot(true).x, 0.03, albumSpot(true).z], 0.6, 52),
  closeProjects: hero(76, [-1.55, 1.08, -0.74], 1.3, 8),
  heroProjects: hero(64, [-1.55, 1.26, 0.06], 3.7, 8),
  heroNow: hero(66, [-1.45, 0.92, -0.62], 1.4, 14),
  heroNotes: hero(-40, [2.2, 1.26, -1.45], 2.8, 8),
  heroHobbies: hero(-54, [1.72, 0.37, -0.95], 3.1, 16),
  heroEvents: hero(-97, [3.05, 1.36, 0.36], 2.6, 8),
  heroPhotos: hero(187, [1.32, 0.36, 1.36], 2.85, 24),
  heroAbout: hero(-24, [0.14, 0.34, -0.9], 2.8, 16),
  heroContact: hero(57, [-1.5, 1.06, 0.27], 2.55, 13),
  heroTags: hero(-78, [1.9, 0.24, 0], 2.8, 22),
  heroScreen: hero(76, [-1.66, 1.15, -0.84], 1.15, 5),
  heroPage: hero(-52, [1.95, 0.38, -0.75], 0.95, 38),
  heroCamera: hero(168, [0.45, 0.84, 1.62], 1.05, 14),
  heroTyping: hero(72, [-1.36, 0.76, -0.95], 0.95, 30),
  heroMusic: hero(62, [-1.46, 0.8, 0.55], 1.7, 26),
  heroRubiks: hero(-58, [2.06, 0.4, -0.53], 0.62, 24),
  heroPen: hero(-58, [1.96, 0.38, -0.45], 0.62, 34),
  heroKendama: hero(-54, [2.18, 0.42, -0.42], 0.66, 24),
  heroCards: hero(-54, [1.8, 0.37, -0.52], 0.74, 38),
  heroYoyo: hero(-60, [1.87, 0.39, -0.335], 0.6, 28),
  heroRoller: hero(-12, [1.42, 0.3, -1.6], 1.3, 14),
  heroBoard: hero(12, [0.83, 1.46, -1.76], 1.35, 4),
  heroShogi: hero(-68, [2.0, 0.16, -0.6], 1.25, 14),
  heroBooks: hero(-76, [3.05, 1.25, -1.22], 1.1, 8),
  heroDarts: hero(-6, [0.95, 1.02, -1.6], 2.6, 9)
} satisfies Record<string, Angle>;
export type Model = keyof typeof models;
const narrow: Partial<Record<Model, { height?: number; aim?: Triple; back?: number }>> = {
  heroProjects: { aim: [-1.79, 0.98, 0.38], back: 1.12 },
  heroNotes: { height: 1.06 },
  heroHobbies: { height: 0.36, back: 0.82 },
  heroEvents: { aim: [3.05, 1.3, 0.88] },
  heroPhotos: { aim: [1.28, 0.46, 1.4], back: 1.14 },
  heroAbout: { height: 0.42 },
  heroContact: { aim: [-1.79, 1, 0.42], back: 1.34 },
  heroTags: { height: 0.4 },
  closeFloor: { back: 1.75 },
  closeCards: { back: 1.35 },
  closePen: { back: 1.3 },
  closeKendama: { back: 1.35 },
  closeNotes: { back: 1.3 },
  closeEvents: { back: 1.75 },
  closePhotos: { aim: [albumSpot(false).x, 0.03, albumSpot(false).z], back: 1.4 },
  closeProjects: { aim: [-1.6, 1.08, -0.82], back: 1.5 }
};
const tall: Partial<Record<Model, Angle>> = {
  heroProjects: hero(92, [-1.6, 0.64, 0.8], 4.1, 14),
  heroHobbies: hero(-46, [0.98, 0.62, -1], 3.7, 16),
  heroNotes: hero(-42, [2.1, 1.05, -1.7], 3.1, 9),
  heroEvents: hero(-93, [3.05, 1.12, 1.05], 2.7, 10),
  heroPhotos: hero(183, [1.4, 0.46, 1.4], 4.7, 28)
};
const narrowAim = (model: Model, usual: Triple): Triple => {
  const { aim, height = usual[1] } = narrow[model] ?? {};
  const middle = middleOf(model);
  return aim ?? (middle ? [middle[0], height, middle[1]] : usual);
};
export type Target = {
  page: string;
  box: Box;
  stop?: number;
  model?: Model;
  scene?: Model;
  fixed?: boolean;
  live?: boolean;
  look?: [number, number];
  act?: number;
  close?: Model[];
  near?: number;
  push?: number;
  before?: { model: Model; close: Model[]; near: number; share: number; box: Box };
};

export const modelView = (
  model: Model,
  box: Box,
  width: number,
  height: number,
  whole = box.side > width * 1.9 ? tall[model] : undefined
): View => {
  const { yaw, pitch, reach, aim: usual, middle }: Angle = whole ?? models[model];
  const upright = !whole && width / height < 1.05;
  const aim = upright ? narrowAim(model, usual) : usual;
  return {
    yaw,
    pitch,
    reach: upright ? reach * (narrow[model]?.back ?? 1) : reach,
    aim,
    fov: 2 * radToDeg(Math.atan((half * height) / box.side)),
    shift: [
      0.5 - (box.x + middle[0] * box.side) / width,
      0.5 - (box.y + middle[1] * box.side) / height
    ]
  };
};

const views = (width: number, height: number, box: Box): View[] => {
  const aspect = width / height;
  const landscape = aspect > 1.05;
  const fit = (wide: number, tall: number, fov: number) =>
    Math.max(tall, wide / aspect) / 2 / Math.tan(degToRad(fov / 2));
  const view = (
    yaw: number,
    pitch: number,
    [wide, tall]: [number, number],
    fov: number,
    aim: Triple
  ): View => ({ yaw, pitch, reach: fit(wide, tall, fov), fov, aim, shift: [0, 0] });
  const front = modelView('front', box, width, height);
  const album = albumSpot(landscape);
  const open: Triple = [album.x, 0.02, album.z];
  return [
    front,
    view(74, 5, [0.74, 0.54], 30, [-1.66, 1.15, -0.84]),
    view(84, 17, [landscape ? 0.42 : 0.37, 0.29], 30, [-1.45, 0.815, landscape ? -0.55 : -0.562]),
    view(161, 13, landscape ? [1.25, 0.95] : [0.7, 1.2], 30, [0.58, 0.45, 1.4]),
    view(176, 53, landscape ? [0.66, 0.4] : [0.43, 0.68], 30, open),
    view(185, 53, landscape ? [0.66, 0.4] : [0.43, 0.68], 30, open),
    view(281, 3, [0.76, 0.45], 30, [2.94, 1.215, -1.3]),
    view(289, 21, [landscape ? 1.2 : 0.7, 1.36], 30, [boxAt.x + 0.3, 0.42, boxAt.z - 0.1]),
    view(284, 32, [0.56, 0.6], 30, [boxAt.x + 0.34, 0.12, boxAt.z]),
    view(300, 42, [landscape ? 0.92 : 0.7, 0.66], 30, [1.985, 0.37, -0.59]),
    view(326, 13, [1.2, 2], 30, [0.9, 1.02, -1.55]),
    { ...front, yaw: 308 }
  ];
};

const blend = (a: View, b: View, t: number, direct = false, flat = false): View => {
  const way = direct ? euclideanModulo(b.yaw - a.yaw + 180, 360) - 180 : b.yaw - a.yaw;
  const arc = flat ? 0 : Math.sin(Math.PI * t) ** 2;
  const swing = Math.abs(way);
  const apart = Math.hypot(...a.aim.map((value, i) => b.aim[i] - value));
  const rise = direct
    ? Math.max(0, Math.log((0.9 + apart * 0.28) / Math.max(a.reach, b.reach)))
    : Math.min(1.15, Math.min(0.5, swing / 190) + apart * 0.26);
  return {
    yaw: a.yaw + way * t,
    pitch: lerp(a.pitch, b.pitch, t) + arc * Math.min(direct ? 5 : 12, swing / 9),
    reach: Math.exp(lerp(Math.log(a.reach), Math.log(b.reach), t) + arc * rise),
    fov: lerp(a.fov, b.fov, t),
    aim: a.aim.map((value, i) => lerp(value, b.aim[i], t)) as Triple,
    shift: [lerp(a.shift[0], b.shift[0], t), lerp(a.shift[1], b.shift[1], t)]
  };
};

export const opening = 0.14;
const along = (
  {
    model,
    close = [],
    near = 0,
    push = 1,
    box
  }: Pick<Target, 'close' | 'near' | 'push' | 'box'> & {
    model: Model;
  },
  width: number,
  height: number
): View => {
  if (model === 'heroPhotos') {
    const landscape = width / height > 1.05;
    const { top, right, bottom } = box.controls ?? { top: 64, right: 50, bottom: 0 };
    const scale = box.side / Math.max(1, width - right - 22);
    const across = box.side / Math.max(1, height - top - bottom - 18);
    const cover = landscape
      ? hero(187, [1.32, 0.36, 1.36], Math.max(2.85, across), 24)
      : hero(210, [1.24, 0.42, 1.38], scale * 1.92, 20);
    const spot = albumSpot(landscape);
    const span = landscape
      ? Math.max(0.6, scale * 0.6, across * 0.32)
      : Math.max(0.74, scale * 0.41);
    const spread = hero(181, [spot.x, landscape ? 0.03 : 0.04, spot.z], span, landscape ? 52 : 65);
    const first = modelView(model, box, width, height, cover);
    const last = modelView('closePhotos', box, width, height, spread);
    if (landscape) {
      if (bottom) first.shift[1] = (bottom - top) / (2 * height);
      last.shift[1] = ((bottom - top) / 2 + (box.side * 0.028) / span) / height;
    }
    const share = smootherstep(near, 0.16, 0.7) * push;
    const view = blend(first, last, share, true, true);
    const focus = (first.reach - view.reach) / (first.reach - last.reach);
    view.aim = first.aim.map((val, i) => lerp(val, last.aim[i], focus)) as Triple;
    view.shift[0] += right / (2 * width);
    return view;
  }
  let desk: Angle | undefined;
  if (model === 'heroProjects' && width / height < 1.05) {
    const span = Math.max(4.1, (box.side * 2.29) / width);
    const clearOfButtons = Math.max(1, 345 / width);
    desk = hero(60, [-1.62, 0.995, -0.18], span * clearOfButtons, 17);
  }
  const wide = modelView(model, box, width, height, desk);
  if (!close.length || !push || !near) return wide;
  const at = (i: number) => (i < 0 ? wide : modelView(close[i], box, width, height));
  if (close.length === 1) {
    const share = model === 'heroHome' ? near : smootherstep(near, 0.16, 0.7);
    return blend(wide, at(0), share * push, true, true);
  }
  const reached = Math.max(0, (near - opening) / (1 - opening)) * close.length;
  const next = Math.min(close.length - 1, Math.floor(reached));
  const share = smootherstep(reached - next, 0, 0.55);
  return blend(wide, blend(at(next - 1), at(next), share, true, true), push, true, true);
};

const cruise = 2.4;
const pageTrip = 1.2;
const touchTrip = 0.7;
const farAway = 2.2;

export const turntable = () => {
  const lean = new THREE.Vector2();
  const turnedTo = new THREE.Vector2();
  let stops: View[] = [];
  let measured = '';
  let page = '';
  let place = 0;
  let now: View | undefined;
  let leap: { from: View; t: number; trip: number } | undefined;
  let called = false;
  const gaze = new THREE.Vector2();
  let steady = false;
  let travelling = false;
  let walked = '';
  const at = (where: number) => {
    const index = Math.min(last - 1, Math.floor(where));
    return blend(stops[index], stops[index + 1], smootherstep(where - index, 0.14, 0.9));
  };
  const follow = (goal: number, delta: number) => {
    const gap = goal - place;
    if (now && Math.abs(gap) > (called ? 0.02 : farAway)) {
      called = false;
      leap = { from: now, t: 0, trip: touchTrip };
      place = goal;
    } else if (Math.abs(gap) < 0.0004) place = goal;
    else {
      const step = Math.abs(gap) * (1 - Math.exp(-6.5 * delta));
      place += Math.sign(gap) * Math.min(step, cruise * delta);
    }
  };
  return {
    lean,
    get place() {
      return place;
    },
    get leaping() {
      return Boolean(leap);
    },
    get page() {
      return page;
    },
    get travelling() {
      return travelling;
    },
    get steady() {
      return steady;
    },
    call() {
      called = true;
    },
    carry(share: number) {
      for (const view of [now, leap?.from])
        if (view) view.shift = [view.shift[0], view.shift[1] + share];
    },
    get reach() {
      return now?.reach ?? Infinity;
    },
    get yaw() {
      return now ? degToRad(now.yaw) + lean.x * 0.07 : degToRad(models.front.yaw);
    },
    pose(
      { page: next, box, stop = 0, model, look, close, near = 0, push = 1, before }: Target,
      delta: number,
      reduced: boolean,
      pointer: THREE.Vector2,
      width: number,
      height: number
    ): Shot {
      const wasAt = place;
      const size = [width, height, box.x, box.y, box.side].join();
      if (size !== measured && !model) stops = views(width, height, box);
      if (next !== page) {
        const from = now ?? (stop > 0.5 ? stops[0] : undefined);
        leap = from && !reduced ? { from: { ...from }, t: 0, trip: pageTrip } : undefined;
        place = reduced ? Math.round(stop) : stop;
      }
      if (reduced) {
        place = Math.round(stop);
        leap = undefined;
        lean.set(0, 0);
      } else {
        lean.lerp(pointer, 1 - Math.exp(-4 * delta));
        if (!model) follow(stop, delta);
      }
      if (model && close) {
        now = along({ model, close, near: reduced ? 0 : near, push, box }, width, height);
        if (before && !reduced) {
          const start = along({ ...before, push }, width, height);
          now = blend(start, now, smootherstep(before.share, 0, 1), true);
        }
      } else now = model ? modelView(model, box, width, height) : at(clamp(place, 0, last));
      const spot = [near, push, before?.share].join();
      const still = spot === walked;
      walked = spot;
      if (leap) {
        leap.t = Math.min(1, leap.t + delta / leap.trip);
        now = blend(leap.from, now, smootherstep(leap.t, 0, 1), true);
        if (leap.t === 1) leap = undefined;
      }
      gaze.lerp(turnedTo.set(...(look ?? [0, 0])), reduced ? 1 : 1 - Math.exp(-5 * delta));
      if (look || gaze.lengthSq() > 1e-6)
        now = { ...now, yaw: now.yaw + gaze.x, pitch: now.pitch + gaze.y };
      travelling = Boolean(leap) || next !== page || size !== measured || place !== wasAt;
      steady =
        !travelling &&
        still &&
        gaze.distanceToSquared(turnedTo) < 1e-4 &&
        (reduced || lean.distanceToSquared(pointer) < 1e-6);
      page = next;
      measured = size;
      const { out } = compass(
        now.yaw + radToDeg(lean.x * 0.07),
        now.pitch - radToDeg(lean.y * 0.03)
      );
      const aim = new THREE.Vector3(...now.aim);
      const eye = out.multiplyScalar(now.reach).add(aim);
      const aspect = width / height;
      return {
        eye,
        aim,
        roll: 0,
        fov: now.fov,
        aperture: 0,
        offset: 0,
        frame: {
          aspect,
          fov: now.fov,
          near: now.reach * 0.03,
          far: now.reach + 14,
          x: now.shift[0] * aspect,
          y: now.shift[1]
        }
      };
    }
  };
};
export type Turntable = ReturnType<typeof turntable>;
