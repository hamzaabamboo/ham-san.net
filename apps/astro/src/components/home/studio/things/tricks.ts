import * as THREE from 'three';

const { clamp, lerp, smootherstep } = THREE.MathUtils;
export type Trick = (share: number) => void;
export type Held = { object: THREE.Object3D; at: THREE.Vector3; turn: THREE.Quaternion };

const up = new THREE.Vector3(0, 1, 0);
const quarter = Math.PI / 2;
export const during = (t: number, from: number, to: number) =>
  clamp((t - from) / (to - from), 0, 1);
export const arch = (t: number) => Math.sin(Math.PI * t);
export const hold = (object: THREE.Object3D): Held => ({
  object,
  at: object.position.clone(),
  turn: object.quaternion.clone()
});

const tumbler = (object: THREE.Object3D) => {
  const { at, turn } = hold(object);
  const pivot = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
  object.parent!.worldToLocal(pivot);
  const spin = new THREE.Quaternion();
  return (lift: number, axis: THREE.Vector3, angle: number, slide = 0) => {
    spin.setFromAxisAngle(axis, angle);
    object.quaternion.copy(spin).multiply(turn);
    object.position.copy(at).sub(pivot).applyQuaternion(spin).add(pivot);
    object.position.y += lift;
    object.position.x += slide;
  };
};

const cord = (still: THREE.Mesh, home: THREE.Object3D) => {
  const bend = new THREE.QuadraticBezierCurve3();
  const shape = () => new THREE.TubeGeometry(bend, 32, 0.0009, 6);
  bend.v2.set(0, 0.1, 0);
  const mesh = new THREE.Mesh(shape(), still.material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.castShadow = true;
  home.add(mesh);
  return (on: boolean, from?: THREE.Vector3, to?: THREE.Vector3, long = 0.2, floor = 0) => {
    mesh.visible = on;
    still.visible = !on;
    if (!on || !from || !to) return;
    bend.v0.copy(from);
    bend.v2.copy(to);
    bend.v1.lerpVectors(from, to, 0.5);
    bend.v1.y = Math.max(floor, bend.v1.y - Math.max(0, long - from.distanceTo(to)) * 0.9);
    const next = shape();
    for (const name of ['position', 'normal']) {
      const now = mesh.geometry.attributes[name] as THREE.BufferAttribute;
      now.copy(next.attributes[name] as THREE.BufferAttribute);
      now.needsUpdate = true;
    }
    next.dispose();
  };
};

type Layer = { axis: 0 | 1 | 2; side: 1 | -1; quarters: 1 | -1 };
const mix: Layer[] = [
  { axis: 0, side: 1, quarters: 1 },
  { axis: 1, side: 1, quarters: -1 },
  { axis: 2, side: 1, quarters: 1 },
  { axis: 0, side: -1, quarters: -1 },
  { axis: 1, side: 1, quarters: 1 }
];
const solve = mix.map((turn) => ({ ...turn, quarters: -turn.quarters as 1 | -1 })).reverse();
const axes = [0, 1, 2].map((axis) => new THREE.Vector3().setComponent(axis, 1));

export const solvingCube = (group: THREE.Object3D): Trick => {
  const toss = tumbler(group);
  const pieces = group.children.filter(({ name }) => /^Rubik (cubie|sticker)/.test(name));
  const core = pieces.filter(({ name }) => name.startsWith('Rubik cubie'));
  const middle = new THREE.Vector3();
  core.forEach(({ position }) => middle.add(position));
  middle.divideScalar(core.length);
  const spots = pieces.map((piece) => ({
    ...hold(piece),
    cell: new THREE.Vector3(...piece.name.split(' ').slice(-3).map(Number))
  }));
  const twist = new THREE.Quaternion();
  const total = new THREE.Quaternion();
  const cell = new THREE.Vector3();
  const turns = [...mix, ...solve];
  const windows = turns.map((_, i) =>
    i < mix.length
      ? [0.1 + i * 0.05, 0.16 + i * 0.05]
      : [0.44 + (i - mix.length) * 0.09, 0.53 + (i - mix.length) * 0.09]
  );
  return (share) => {
    const lift = smootherstep(share, 0, 0.14) * (1 - smootherstep(share, 0.88, 1));
    toss(lift * 0.05, up, smootherstep(share, 0.04, 0.96) * Math.PI * 2);
    for (const { object, at, turn, cell: home } of spots) {
      total.identity();
      cell.copy(home);
      turns.forEach(({ axis, side, quarters }, i) => {
        const done = smootherstep(share, windows[i][0], windows[i][1]);
        if (!done || Math.round(cell.getComponent(axis)) !== side) return;
        twist.setFromAxisAngle(axes[axis], done * quarters * quarter);
        total.premultiply(twist);
        if (done === 1) cell.applyQuaternion(twist).round();
      });
      object.position.copy(at).sub(middle).applyQuaternion(total).add(middle);
      object.quaternion.copy(turn).premultiply(total);
    }
  };
};

export const flippingCards = (spread: THREE.Object3D, count = 12): Trick => {
  const faces = spread.children
    .filter((child): child is THREE.Mesh => child instanceof THREE.Mesh)
    .map(({ geometry }) => {
      const position = geometry.attributes.position as THREE.BufferAttribute;
      const normal = geometry.attributes.normal as THREE.BufferAttribute;
      return {
        position,
        normal,
        each: position.count / count,
        at: (position.array as Float32Array).slice(),
        out: (normal.array as Float32Array).slice()
      };
    });
  const hinges = Array.from({ length: count }, (_, i) => {
    const across = (i - (count - 1) / 2) * 0.011;
    const turn = across * -1.64;
    return {
      at: new THREE.Vector3(across + 0.0315, 0, across * across * 0.82),
      axis: new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn))
    };
  });
  const spin = new THREE.Quaternion();
  const point = new THREE.Vector3();
  let shown = 0;
  return (share) => {
    if (share === shown) return;
    shown = share;
    hinges.forEach(({ at, axis }, i) => {
      const late = (count - 1 - i) * 0.022;
      const there = smootherstep(share, 0.02 + late, 0.2 + late);
      const back = smootherstep(share, 0.55 + (0.242 - late), 0.73 + (0.242 - late));
      spin.setFromAxisAngle(axis, -Math.PI * (there - back));
      for (const face of faces) {
        for (let k = i * face.each; k < (i + 1) * face.each; k++) {
          point
            .fromArray(face.at, k * 3)
            .sub(at)
            .applyQuaternion(spin)
            .add(at);
          face.position.setXYZ(k, point.x, point.y + there * (1 - back) * i * 0.0002, point.z);
          point.fromArray(face.out, k * 3).applyQuaternion(spin);
          face.normal.setXYZ(k, point.x, point.y, point.z);
        }
      }
    });
    faces.forEach(({ position, normal }) => (position.needsUpdate = normal.needsUpdate = true));
  };
};

export const spinningPen = (pen: THREE.Object3D): Trick => {
  const toss = tumbler(pen);
  const facing = new THREE.Vector3(-0.8, 0.28, 0.53)
    .normalize()
    .applyQuaternion(pen.parent!.getWorldQuaternion(new THREE.Quaternion()).invert());
  return (share) => {
    const lift = smootherstep(share, 0, 0.16) * (1 - smootherstep(share, 0.86, 1));
    toss(lift * 0.055, facing, smootherstep(share, 0.08, 0.92) * Math.PI * 8);
  };
};

export const walkingYoyo = (body: THREE.Object3D, string: THREE.Mesh): Trick => {
  const toss = tumbler(body);
  const link = cord(string, body.parent!);
  const axle = new THREE.Vector3(0, 0, 1);
  const wound = new THREE.Vector3(1.769, 0.3625, -0.352);
  const hub = new THREE.Vector3();
  return (share) => {
    const out = smootherstep(share, 0.02, 0.48) - smootherstep(share, 0.54, 0.98);
    const hop = arch(during(share, 0.4, 0.62)) * 0.045;
    toss(hop, axle, (-out * 0.16) / 0.028, out * 0.16);
    const moving = share > 0 && share < 1;
    link(moving, wound, hub.copy(body.position), 0.2, 0.3625);
  };
};

export const catchingKendama = (group: THREE.Object3D): Trick => {
  const find = (name: string) => group.getObjectByName(name)!;
  const [ken, ball] = ['Kendama ken', 'Kendama tama'].map(find);
  const link = cord(find('Kendama string') as THREE.Mesh, group);
  const [stand, rest] = [hold(ken), hold(ball)];
  const cup = stand.at.clone().add(new THREE.Vector3(0, 0.0564, 0));
  const eyelet = stand.at.clone().add(new THREE.Vector3(-0.006, 0.002, -0.004));
  const [from, dip, tail] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const roll = new THREE.Quaternion();
  const axis = new THREE.Vector3(0.6, 0, 0.8);
  const settle = (t: number) => (t <= 0 ? 0 : Math.exp(-9 * t) * Math.sin(26 * t));
  return (share) => {
    const first = during(share, 0.06, 0.42);
    const second = during(share, 0.56, 0.86);
    const landed = settle(during(share, 0.42, 0.56)) + settle(during(share, 0.86, 1));
    dip.set(0, -landed * 0.006, 0);
    ken.position.copy(stand.at).add(dip);
    from.lerpVectors(rest.at, cup, smootherstep(first, 0, 1));
    from.y += arch(first) * 0.085 + arch(second) * 0.1;
    ball.position.copy(from).addScaledVector(dip, first);
    roll.setFromAxisAngle(axis, (smootherstep(first, 0, 1) + second) * Math.PI * 2);
    ball.quaternion.copy(roll).multiply(rest.turn);
    tail.copy(ball.position).y -= 0.029;
    link(share > 0, eyelet, tail, 0.24, 0.3625);
  };
};

const board = new THREE.Vector3(0.795, 1.54, -1.756);
const landings: [number, number][] = [
  [0.004, 0.102],
  [-0.071, -0.052],
  [0.078, -0.024]
];
export const flyingDart = (object: THREE.Object3D, i: number): Trick => {
  const { at, turn } = hold(object);
  const goal = board.clone().add(new THREE.Vector3(...landings[i], 0));
  const tail = new THREE.Vector3((i - 1) * 0.08, 0.16, 1).normalize();
  const landed = new THREE.Quaternion().setFromUnitVectors(up, tail);
  const swing = at
    .clone()
    .lerp(goal, 0.3)
    .add(new THREE.Vector3(0.06, 0.3, 0.95));
  const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
  return (share) => {
    const t = during(share, i * 0.25, 0.5 + i * 0.25);
    a.lerpVectors(at, swing, t);
    b.lerpVectors(swing, goal, t);
    object.position.lerpVectors(a, b, t);
    object.quaternion.slerpQuaternions(turn, landed, smootherstep(t, 0, 0.55));
  };
};

export const wavingLight = (light: THREE.Object3D, i: number) => {
  const { at, turn } = hold(light);
  const hook = new THREE.Vector3(0, 0.1385, 0).applyQuaternion(turn).add(at);
  const lean = new THREE.Quaternion();
  const axis = new THREE.Vector3(1, 0, 0);
  return (share: number, seconds: number) => {
    lean.setFromAxisAngle(axis, Math.sin(seconds * 2.6 - i * 0.28) * lerp(0, 0.11, share));
    light.quaternion.copy(lean).multiply(turn);
    light.position.copy(at).sub(hook).applyQuaternion(lean).add(hook);
  };
};
