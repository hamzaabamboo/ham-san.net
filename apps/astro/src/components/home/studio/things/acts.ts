import * as THREE from 'three';

const { clamp, lerp, smootherstep } = THREE.MathUtils;
const up = new THREE.Vector3(0, 1, 0);
const across = new THREE.Vector3(0.62, 0, 0.78);
const during = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);
const arch = (t: number) => Math.sin(Math.PI * t);

type Held = { object: THREE.Object3D; at: THREE.Vector3; turn: THREE.Quaternion };
type Move = (act: number) => void;

const hold = (object: THREE.Object3D): Held => ({
  object,
  at: object.position.clone(),
  turn: object.quaternion.clone()
});

const tumbler = (object: THREE.Object3D) => {
  const { at, turn } = hold(object);
  const pivot = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
  object.parent!.worldToLocal(pivot);
  const spin = new THREE.Quaternion();
  return (lift: number, axis: THREE.Vector3, angle: number) => {
    spin.setFromAxisAngle(axis, angle);
    object.quaternion.copy(spin).multiply(turn);
    object.position.copy(at).sub(pivot).applyQuaternion(spin).add(pivot);
    object.position.y += lift;
  };
};

const cube = (group: THREE.Object3D): Move => {
  const toss = tumbler(group);
  const pieces = group.children.filter(({ name }) => /^Rubik (cubie|sticker)/.test(name));
  const middle = new THREE.Vector3();
  const core = pieces.filter(({ name }) => name.startsWith('Rubik cubie'));
  core.forEach(({ position }) => middle.add(position));
  middle.divideScalar(core.length);
  const spots = pieces.map((piece) => {
    const [x, y] = piece.name.split(' ').slice(-3).map(Number);
    return { ...hold(piece), x, y };
  });
  const layers = [
    { from: 0.12, to: 0.5, axis: up, picked: ({ y }: { x: number; y: number }) => y === 1 },
    {
      from: 0.5,
      to: 0.88,
      axis: new THREE.Vector3(1, 0, 0),
      picked: ({ x }: { x: number; y: number }) => x === 1
    }
  ];
  const twist = new THREE.Quaternion();
  return (act) => {
    const t = during(act, 0.36, 0.78);
    toss(arch(t) * 0.17, across, smootherstep(t, 0, 1) * Math.PI * 2);
    for (const spot of spots) {
      const { object, at, turn } = spot;
      object.position.copy(at);
      object.quaternion.copy(turn);
      for (const { from, to, axis, picked } of layers) {
        const share = during(t, from, to);
        if (!share || share === 1 || !picked(spot)) continue;
        twist.setFromAxisAngle(axis, smootherstep(share, 0, 1) * Math.PI * 2);
        object.position.sub(middle).applyQuaternion(twist).add(middle);
        object.quaternion.premultiply(twist);
      }
    }
  };
};

const tossed = (
  object: THREE.Object3D,
  [from, to]: [number, number],
  lift: number,
  axis: THREE.Vector3,
  turns: number
): Move => {
  const toss = tumbler(object);
  return (act) => {
    const t = during(act, from, to);
    toss(arch(t) * lift, axis, smootherstep(t, 0, 1) * Math.PI * 2 * turns);
  };
};

const board = new THREE.Vector3(0.795, 1.54, -1.756);
const landings: [number, number][] = [
  [0.004, 0.102],
  [-0.071, -0.052],
  [0.078, -0.024]
];
const dart = (object: THREE.Object3D, i: number): Move => {
  const { at, turn } = hold(object);
  const goal = board.clone().add(new THREE.Vector3(...landings[i], 0));
  const tail = new THREE.Vector3((i - 1) * 0.08, 0.16, 1).normalize();
  const landed = new THREE.Quaternion().setFromUnitVectors(up, tail);
  const swing = at
    .clone()
    .lerp(goal, 0.3)
    .add(new THREE.Vector3(0.06, 0.3, 0.95));
  const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
  return (act) => {
    const t = during(act, 0.08 + i * 0.08, 0.24 + i * 0.08);
    a.lerpVectors(at, swing, t);
    b.lerpVectors(swing, goal, t);
    object.position.lerpVectors(a, b, t);
    object.quaternion.slerpQuaternions(turn, landed, smootherstep(t, 0, 0.55));
  };
};

const waver = (light: THREE.Object3D, i: number) => {
  const { at, turn } = hold(light);
  const hook = new THREE.Vector3(0, 0.1385, 0).applyQuaternion(turn).add(at);
  const lean = new THREE.Quaternion();
  const axis = new THREE.Vector3(1, 0, 0);
  return (share: number, seconds: number) => {
    lean.setFromAxisAngle(axis, Math.sin(seconds * 2.6 - i * 0.28) * 0.11 * share);
    light.quaternion.copy(lean).multiply(turn);
    light.position.copy(at).sub(hook).applyQuaternion(lean).add(hook);
  };
};

export const roomActs = (room: THREE.Object3D) => {
  let toys: Move[] | undefined;
  let lights: ReturnType<typeof waver>[] | undefined;
  let played = 0;
  let hush = 0;
  const find = (name: string) => room.getObjectByName(name);
  const gather = () => {
    const named = {
      cube: find('Rubik'),
      pen: find('Skill toy penspinning pen'),
      kendama: find('Kendama'),
      yoyo: find('Skill toy yoyo'),
      cards: find('Cardistry')
    };
    const darts = [1, 2, 3].map((n) => find(`Dart ${n}`));
    if (!named.cube || !named.pen || !named.kendama || !named.yoyo || !named.cards) return;
    if (darts.some((one) => !one)) return;
    room.updateMatrixWorld(true);
    return [
      ...darts.map((one, i) => dart(one!, i)),
      cube(named.cube),
      tossed(named.pen, [0.44, 0.82], 0.15, up, 3),
      tossed(named.kendama, [0.52, 0.9], 0.16, across, 1),
      tossed(named.yoyo, [0.6, 0.95], 0.18, new THREE.Vector3(0, 0, 1), 4),
      tossed(named.cards, [0.66, 0.98], 0.09, up, 1)
    ];
  };
  return {
    get hush() {
      return hush;
    },
    ready() {
      toys ??= gather();
    },
    rest() {
      if (played) toys?.forEach((move) => move(0));
      if (hush) lights?.forEach((wave) => wave(0, 0));
      played = hush = 0;
    },
    update(
      scene: string | undefined,
      act: number,
      seconds: number,
      delta: number,
      reduced: boolean
    ) {
      let moving = false;
      const goal = scene === 'hobbies' && !reduced ? act : 0;
      if (goal !== played) {
        toys ??= gather();
        const gap = goal - played;
        const next = scene === 'hobbies' || Math.abs(gap) < 0.002 ? goal : lerp(played, goal, 0.2);
        played = reduced ? 0 : next;
        toys?.forEach((move) => move(played));
        moving = true;
      }
      const dark =
        scene === 'events' && !reduced
          ? smootherstep(act, 0.14, 0.4) * (1 - 0.55 * smootherstep(act, 0.93, 1))
          : 0;
      const step = reduced ? 1 : 1 - Math.exp(-5 * delta);
      const before = hush;
      hush = Math.abs(dark - hush) < 0.003 ? dark : hush + (dark - hush) * step;
      if (before !== hush) moving = true;
      if ((hush || before) && !reduced) {
        lights ??= Array.from({ length: 12 }, (_, i) =>
          find(`Penlight row2 ${String(i + 1).padStart(2, '0')}`)
        )
          .filter((light) => !!light)
          .map(waver);
        lights.forEach((wave) => wave(hush, seconds));
        moving = true;
      }
      return moving;
    }
  };
};
export type RoomActs = ReturnType<typeof roomActs>;
