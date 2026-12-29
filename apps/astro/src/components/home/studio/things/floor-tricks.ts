import * as THREE from 'three';
import { flipComb } from '../comb';
import { recolour } from '../recolour';
import { member, type Member } from './crew';
import { arch, during, hold, type Trick } from './tricks';

const { lerp, smootherstep } = THREE.MathUtils;
const right = new THREE.Vector3(1, 0, 1).normalize();
const toward = new THREE.Vector3(-1, 0, 1).normalize();
const up = new THREE.Vector3(0, 1, 0);

const pattern = new THREE.Vector3(1.14, 0.47, -1.22);
const [outer, inner, high] = [0.15, 0.075, 0.36];
const throws = 14;
const carried = 0.3;

const cascade = (beat: number, i: number, out: THREE.Vector3) => {
  const cycle = (beat - i + 3) / 3;
  const count = Math.floor(cycle);
  const share = cycle - count;
  const side = (count * 3 + i) % 2 ? 1 : -1;
  const held = share / carried;
  const flown = (share - carried) / (1 - carried);
  const x = held < 1 ? side * lerp(outer, inner, held) : lerp(side * inner, -side * outer, flown);
  const y = held < 1 ? -0.045 * arch(held) : 4 * high * flown * (1 - flown);
  return out.copy(pattern).addScaledVector(right, x).addScaledVector(up, y);
};

export const jugglingBalls = (room: THREE.Object3D) => {
  const balls = [0, 1].map((i) => room.getObjectByName(`Juggling ball ${i}`) as THREE.Mesh);
  const third = recolour(balls[0], 0x2f9e5b);
  third.name = 'Juggling ball third';
  third.visible = false;
  const spots = [...balls, third].map(hold);
  const goal = new THREE.Vector3();
  const roll = new THREE.Quaternion();
  const trick: Trick = (share) => {
    const beat = during(share, 0.08, 0.92) * throws;
    third.visible = share > 0 && share < 1;
    spots.forEach(({ object, at, turn }, i) => {
      const there =
        smootherstep(share, i * 0.03, 0.12 + i * 0.03) *
        (1 - smootherstep(share, 0.84 + i * 0.03, 0.94 + i * 0.03));
      cascade(beat, i, goal);
      object.position.lerpVectors(at, goal, there);
      object.position.y += arch(there) * 0.12;
      object.position.addScaledVector(toward, arch(there) * 0.16);
      roll.setFromAxisAngle(right, (share * Math.PI * 4) / 0.36 + i);
      object.quaternion.copy(turn).premultiply(there ? roll : roll.identity());
    });
  };
  return { third, trick };
};

const spot = new THREE.Vector3(1.62, 0, -1.3);
const halfway = new THREE.Vector3(2.08, 0, -1.12);
const turns = 5;

export const jumpRope = (room: THREE.Object3D, red: THREE.Material) => {
  const group = new THREE.Group();
  group.name = 'Skipping rope';
  const black = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.5 });
  const grips = [-1, 1].map(() => {
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.1, 6, 24), red);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0125, 0.022, 24), black);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.01, 24), black);
    collar.position.y = -0.064;
    cap.position.y = 0.052;
    [grip, collar, cap].forEach((part) => (part.castShadow = true));
    grip.add(collar, cap);
    group.add(grip);
    return grip;
  });
  const points = Array.from({ length: 13 }, () => new THREE.Vector3());
  const curve = new THREE.CatmullRomCurve3(points);
  const shape = () => new THREE.TubeGeometry(curve, 60, 0.0034, 7);
  points.forEach((point, i) => point.set(i, 0, 0));
  const rope = new THREE.Mesh(shape(), red);
  rope.castShadow = true;
  rope.frustumCulled = false;
  group.add(rope);
  const [flat, held, aim] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const way = new THREE.Quaternion();
  let jumper: Member | undefined;

  const draw = (lift: number, angle: number) => {
    grips.forEach((grip, k) => {
      const side = k * 2 - 1;
      flat
        .copy(spot)
        .addScaledVector(right, side * 0.2)
        .addScaledVector(toward, 0.16)
        .setY(0.012);
      held
        .copy(spot)
        .addScaledVector(right, side * 0.235)
        .setY(0.235);
      grip.position.lerpVectors(flat, held, lift);
      aim
        .copy(toward)
        .multiplyScalar(1 - lift)
        .addScaledVector(right, side * lift)
        .normalize();
      grip.quaternion.copy(way.setFromUnitVectors(up, aim));
    });
    const [from, to] = grips.map(({ position, quaternion }) =>
      new THREE.Vector3(0, -0.075, 0).applyQuaternion(quaternion).add(position)
    );
    points.forEach((point, i) => {
      const share = i / (points.length - 1);
      const wide = Math.sin(Math.PI * share) ** 0.72;
      point.lerpVectors(from, to, share);
      const swing = 0.222 * wide * lift;
      point.addScaledVector(up, -Math.cos(angle) * swing);
      point.addScaledVector(toward, Math.sin(angle) * swing);
      const lying = (1 - lift) * wide;
      point.addScaledVector(toward, lying * (0.2 + 0.05 * Math.sin(share * 19)));
      point.addScaledVector(right, lying * 0.05 * Math.sin(share * 13));
      point.y = Math.max(0.0045, point.y - lying * 0.02);
    });
    const next = shape();
    for (const name of ['position', 'normal']) {
      const now = rope.geometry.attributes[name] as THREE.BufferAttribute;
      now.copy(next.attributes[name] as THREE.BufferAttribute);
      now.needsUpdate = true;
    }
    next.dispose();
  };
  draw(0, 0);

  const trick: Trick = (share) => {
    const lift = smootherstep(share, 0.14, 0.24) * (1 - smootherstep(share, 0.82, 0.92));
    const spun = during(share, 0.2, 0.84) * turns;
    draw(lift, Math.PI + spun * Math.PI * 2);
    if (!jumper) {
      const cat = room.getObjectByName('White cat plush');
      if (!cat) return;
      jumper = member(cat);
    }
    if (!share) return jumper.rest();
    const { home: at } = jumper;
    const there = during(share, 0, 0.17) - during(share, 0.87, 1);
    const [first, second] = [during(there, 0, 0.5), during(there, 0.5, 1)];
    aim.lerpVectors(at, halfway, first);
    if (second) aim.lerpVectors(halfway, spot, second);
    const phase = (((spun + 0.5) % 1) + 1) % 1;
    const over = lift > 0.5 ? Math.max(0, 1 - ((phase - 0.5) / 0.27) ** 2) * 0.1 : 0;
    aim.y += arch(first) * 0.2 + arch(second) * 0.13 + over;
    const down = over ? 0 : lift * Math.max(0, 1 - Math.abs(((phase + 0.5) % 1) - 0.5) / 0.23);
    jumper.place({ at: aim, yaw: jumper.yaw - there * 0.55, squash: 1 - 0.14 * down });
  };
  return { group, trick };
};

export const balisong = (coat: THREE.Material) => {
  const { group, open } = flipComb(coat);
  const lying = new THREE.Vector3(2.235, 0.3668, -0.69);
  const raised = new THREE.Vector3(2.3, 0.475, -0.6);
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.9));
  const facing = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.9, 0));
  const roll = new THREE.Quaternion();
  const axis = new THREE.Vector3(0, 0, 1);
  const trick: Trick = (share) => {
    const lift = smootherstep(share, 0, 0.16) * (1 - smootherstep(share, 0.88, 1));
    group.position.lerpVectors(lying, raised, lift);
    group.position.y += arch(during(share, 0.38, 0.62)) * 0.035;
    group.quaternion.slerpQuaternions(flat, facing, lift);
    roll.setFromAxisAngle(axis, smootherstep(share, 0.36, 0.64) * Math.PI * 2);
    group.quaternion.multiply(roll);
    const blade =
      smootherstep(share, 0.14, 0.29) -
      smootherstep(share, 0.38, 0.48) +
      smootherstep(share, 0.5, 0.62) -
      smootherstep(share, 0.74, 0.88);
    const bite =
      smootherstep(share, 0.16, 0.34) -
      smootherstep(share, 0.38, 0.5) +
      smootherstep(share, 0.5, 0.66) -
      smootherstep(share, 0.7, 0.88);
    open(blade, bite);
  };
  trick(0);
  return { group, trick };
};
