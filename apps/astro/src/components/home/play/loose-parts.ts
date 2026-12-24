import * as THREE from 'three';
import { kitOf, type Badge, type Kit, type Limp } from '../studio/loose';
import type { Life, Motion } from './hold';
import { createSway } from './sway';
import { playTone } from './tone';

const sag = 0.05;
const swing = 1.1;
const deepest = 0.2;
const spinTime = 0.75;

const attributes = ({ geometry }: THREE.Mesh) => ({
  position: geometry.attributes.position as THREE.BufferAttribute,
  normal: geometry.attributes.normal as THREE.BufferAttribute
});

const dangle = (mesh: THREE.Mesh, parts: Limp[]) => {
  const { position } = attributes(mesh);
  const values = position.array as Float32Array;
  const rest = values.slice();
  position.setUsage(THREE.DynamicDrawUsage);
  const loose = parts.map((part) => {
    const make = ([low, high]: [number, number]) =>
      createSway({ stiff: part.stiff, drag: part.drag, low, high });
    return { part, x: make(part.x), z: make(part.z), fastX: 0, fastZ: 0, wasX: 0, wasZ: 0 };
  });
  return {
    tick(dt: number, { down, rate }: Motion) {
      for (const each of loose) {
        const { part, x, z } = each;
        const [a, b, c] = part.lever;
        const fastX = rate.y * c - rate.z * b;
        const fastZ = rate.x * b - rate.y * a;
        x.push((each.fastX - fastX) * swing);
        z.push((each.fastZ - fastZ) * swing);
        each.fastX = fastX;
        each.fastZ = fastZ;
        const toX = x.step(down.x * sag, dt);
        const toZ = z.step(down.z * sag, dt);
        if (Math.abs(toX - each.wasX) + Math.abs(toZ - each.wasZ) < 2e-5) continue;
        each.wasX = toX;
        each.wasZ = toZ;
        const { start, count, weight } = part;
        const drop = (toX * toX + toZ * toZ) * 3;
        for (let i = 0; i < count; i++) {
          const at = (start + i) * 3;
          const w = weight[i];
          values[at] = rest[at] + w * toX;
          values[at + 1] = rest[at + 1] - w * drop;
          values[at + 2] = rest[at + 2] + w * toZ;
        }
        position.addUpdateRange(start * 3, count * 3);
        position.needsUpdate = true;
      }
    },
    rest() {
      values.set(rest);
      position.needsUpdate = true;
    }
  };
};

const pins = (kit: Kit, badges: Badge[], still: boolean) => {
  const layers = [kit.caps!, kit.rims!].map((mesh) => {
    const { position, normal } = attributes(mesh);
    return {
      position,
      normal,
      at: (position.array as Float32Array).slice(),
      out: (normal.array as Float32Array).slice()
    };
  });
  const move = new THREE.Matrix4();
  const step = new THREE.Matrix4();
  const spin = badges.map(() => ({
    active: false,
    t: 1,
    way: 0,
    x: createSway({ stiff: 420, drag: 9, low: -deepest, high: deepest }),
    y: createSway({ stiff: 420, drag: 9, low: -deepest, high: deepest })
  }));
  const place = (
    { at, lean, radius, cap, rim }: Badge,
    tipX: number,
    tipY: number,
    way: number
  ) => {
    const lift = radius * Math.max(Math.abs(Math.sin(tipX)), Math.abs(Math.sin(tipY))) * 0.8;
    move
      .makeTranslation(...at)
      .multiply(step.makeRotationX(lean))
      .multiply(step.makeTranslation(0, 0, lift))
      .multiply(step.makeRotationX(tipX))
      .multiply(step.makeRotationY(tipY))
      .multiply(step.makeRotationZ(way))
      .multiply(step.makeRotationX(-lean))
      .multiply(step.makeTranslation(-at[0], -at[1], -at[2]));
    const e = move.elements;
    for (let k = 0; k < 2; k++) {
      const layer = layers[k];
      const { start, count } = k ? rim : cap;
      const positions = layer.position.array as Float32Array;
      const normals = layer.normal.array as Float32Array;
      for (let i = start * 3; i < (start + count) * 3; i += 3) {
        const [x, y, z] = [layer.at[i], layer.at[i + 1], layer.at[i + 2]];
        const [nx, ny, nz] = [layer.out[i], layer.out[i + 1], layer.out[i + 2]];
        for (let axis = 0; axis < 3; axis++) {
          const [a, b, c] = [e[axis], e[axis + 4], e[axis + 8]];
          positions[i + axis] = a * x + b * y + c * z + e[axis + 12];
          normals[i + axis] = a * nx + b * ny + c * nz;
        }
      }
      for (const attribute of [layer.position, layer.normal]) {
        attribute.addUpdateRange(start * 3, count * 3);
        attribute.needsUpdate = true;
      }
    }
  };
  const find = (at: THREE.Vector3) => {
    let best = -1;
    let reach = badges[0].radius;
    badges.forEach(({ at: [x, y, z] }, i) => {
      const away = Math.hypot(at.x - x, at.y - y);
      if (away > reach || Math.abs(at.z - z) > 0.03) return;
      best = i;
      reach = away;
    });
    return best;
  };
  return {
    over: (at: THREE.Vector3) => find(at) >= 0,
    touch(at: THREE.Vector3) {
      const index = find(at);
      if (index < 0) return false;
      const { at: spot, radius } = badges[index];
      const one = spin[index];
      const x = (at.x - spot[0]) / radius;
      const y = (at.y - spot[1]) / radius;
      one.active = true;
      one.x.push(-y * 5);
      one.y.push(x * 5 || 1);
      if (!still && one.t === 1) {
        one.t = 0;
        one.way = x > 0 ? -1 : 1;
      }
      playTone(2300, 0.025, 0.07, 0, 1500);
      playTone(900, 0.05, 0.05, 0.018, 620);
      return true;
    },
    tick(dt: number) {
      for (let i = 0; i < badges.length; i++) {
        const one = spin[i];
        if (!one.active) continue;
        const tipX = one.x.step(0, dt);
        const tipY = one.y.step(0, dt);
        one.t = Math.min(1, one.t + dt / spinTime);
        const ease = 1 - (1 - one.t) ** 3;
        one.active = one.t < 1 || !one.x.still || !one.y.still;
        if (one.active) place(badges[i], tipX, tipY, one.way * ease * Math.PI * 2);
        else place(badges[i], 0, 0, 0);
      }
    },
    rest() {
      layers.forEach(({ position, normal, at, out }) => {
        (position.array as Float32Array).set(at);
        (normal.array as Float32Array).set(out);
        position.needsUpdate = normal.needsUpdate = true;
      });
    }
  };
};

const shine = ({ plastic }: Kit) => {
  const { map, opacity } = plastic;
  const home = map!.offset.x;
  return {
    tick(_: number, { toward }: Motion) {
      map!.offset.x = home + toward.x * 0.62 + toward.y * 0.3;
      plastic.opacity = opacity + 0.24 * (1 - Math.min(1, Math.abs(toward.z)));
    },
    rest() {
      map!.offset.x = home;
      plastic.opacity = opacity;
    }
  };
};

export const looseParts = (object: THREE.Object3D, still: boolean): Life => {
  const kit = kitOf(object);
  if (!kit) return {};
  const straps = kit.straps && kit.limp && dangle(kit.straps, kit.limp);
  const badges = kit.badges && pins(kit, kit.badges, still);
  const film = shine(kit);
  return {
    over: badges?.over,
    touch: badges?.touch,
    tick(dt, motion) {
      if (!still) straps?.tick(dt, motion);
      badges?.tick(dt);
      film.tick(dt, motion);
    },
    rest() {
      straps?.rest();
      badges?.rest();
      film.rest();
    }
  };
};
