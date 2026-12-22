import * as THREE from 'three';
import { Parts, batchParts, pause } from './parts';
import type { finishes } from './surfaces';
import { architecture } from './interior';
import { gallery } from './gallery';
import { hangPrints } from './prints';
import { lightBlades } from './blades';
import { toys } from './toys';
import { deskware } from './deskware';
import { keepsakes } from './keepsakes';
import { furnish, furniture, softThings } from './items';
import { workbench } from './workbench';
import { illuminate } from './lighting';
import { hangCurtains } from './curtains';
import { closet } from './closet';
import { outside } from './outside';
import { discard } from './discard';

export type Compile = (object: THREE.Object3D, scene: THREE.Scene) => Promise<void>;
export type Ambience = { night: boolean; left: boolean; right: boolean; open: boolean };
type Site = {
  scene: THREE.Scene;
  room: THREE.Object3D;
  opener: THREE.Object3D;
  renderer: THREE.WebGLRenderer;
  mobile: boolean;
  surfaces: ReturnType<typeof finishes>;
};
type Step = (parts: Parts) => unknown;

export const fitOut = ({ scene, room, opener, renderer, mobile, surfaces }: Site) => {
  const { palette, print, settled } = surfaces;
  let ambience: Ambience = { night: false, left: false, right: false, open: true };
  let disposed = false;
  let curtain = 0;
  let opening = 0;
  let fanSpeed = 0;
  let reach = 0;
  let complete = false;
  let baked = '';
  let light: ReturnType<typeof illuminate> | undefined;
  let outdoors: ReturnType<typeof outside> | undefined;
  let drapes: ReturnType<typeof hangCurtains> | undefined;
  let doors: THREE.Object3D[] = [];
  let rotor: THREE.Object3D | undefined;
  let pulseBlades: ((seconds: number) => void) | undefined;
  const arrivals: { object: THREE.Object3D; scale: THREE.Vector3; wait: number }[] = [];

  const apply = () => {
    const { night, left, right, open } = ambience;
    outdoors?.set(night);
    const state = `${night} ${left} ${right} ${open}`;
    if (!light || state === baked) return;
    if (complete) baked = state;
    light.set(night, left, right, open, complete);
  };

  const wing = async (
    name: string,
    steps: Step[],
    finishing: Step[],
    visit: number,
    compile: Compile
  ) => {
    const parts = new Parts(palette, name);
    for (const step of [...steps, () => batchParts(parts.root), settled, ...finishing]) {
      await step(parts);
      await pause();
      if (disposed) return discard(parts.root);
    }
    await compile(parts.root, scene);
    if (disposed) return discard(parts.root);
    room.add(parts.root);
    room.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
    reach = visit;
  };

  const deskSide: Step[] = [
    (parts) => {
      const fixtures = architecture(parts);
      doors = fixtures.doors;
      light = illuminate(scene, renderer, fixtures.lights, fixtures.ceiling, mobile);
      apply();
      return light.restore(ambience.night);
    },
    workbench,
    deskware,
    (parts) => hangPrints(parts, print),
    (parts) => {
      outdoors = outside(parts, print);
    }
  ];
  const shelfSide: Step[] = [
    (parts) => gallery(parts, print),
    toys,
    closet,
    (parts) => keepsakes(parts, print)
  ];

  const bringSoftThings = async (compile: Compile, changed: () => void) => {
    const soft = new THREE.Group();
    await furnish(soft, 'soft', softThings);
    if (!disposed) await compile(soft, scene);
    if (disposed) return discard(soft);
    for (const [index, object] of [...soft.children].entries()) {
      arrivals.push({ object, scale: object.scale.clone(), wait: index * 0.035 });
      object.scale.setScalar(0.0001);
      room.add(object);
    }
    changed();
  };

  const settleArrivals = (delta: number, reduced: boolean) => {
    if (!arrivals.length) return;
    for (let i = arrivals.length - 1; i >= 0; i--) {
      const { object, scale } = arrivals[i];
      const t = reduced ? 1 : THREE.MathUtils.clamp(-(arrivals[i].wait -= delta) / 0.4, 0, 1);
      const spring = 1 - (1 - t) ** 3 * Math.cos(t * 4.2);
      object.scale.copy(scale).multiplyScalar(Math.max(0.0001, spring));
      if (t === 1) arrivals.splice(i, 1);
    }
    room.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
  };

  return {
    async build(compile: Compile, changed: () => void) {
      await wing(
        'Desk side',
        deskSide,
        [
          (parts) => {
            if (outdoors) parts.root.add(...outdoors.objects);
            outdoors?.set(ambience.night);
            drapes = hangCurtains(parts.root, palette);
            rotor = parts.root.getObjectByName('Desk fan rotor');
          },
          (parts) => furnish(parts.root, 'items', furniture),
          () => compile(opener, scene)
        ],
        2,
        compile
      );
      changed();
      if (disposed) return;
      await wing(
        'Shelf side',
        shelfSide,
        [
          (parts) => {
            pulseBlades = lightBlades(parts.root);
          }
        ],
        Infinity,
        compile
      );
      if (disposed) return;
      complete = true;
      const { night, left, right, open } = ambience;
      if (light?.restored) baked = `${night} ${left} ${right} ${open}`;
      apply();
      changed();
      void bringSoftThings(compile, changed).catch((error: unknown) =>
        console.error('Soft items did not load', error)
      );
    },
    set(next: Ambience) {
      ambience = next;
      apply();
    },
    rebake() {
      baked = '';
    },
    dim: (level: number) => light?.dim(level),
    get reach() {
      return reach;
    },
    get arriving() {
      return arrivals.length > 0;
    },
    tick(delta: number, seconds: number, reduced: boolean, closetOpen: boolean, fan: boolean) {
      settleArrivals(delta, reduced);
      if (!light || !drapes || !outdoors) return;
      const { damp } = THREE.MathUtils;
      drapes.time.value = seconds;
      const previous = opening;
      opening = reduced ? Number(closetOpen) : damp(opening, Number(closetOpen), 6, delta);
      for (const [i, door] of doors.entries()) door.position.x = (i ? -0.43 : 0.43) * opening;
      if (Math.abs(opening - previous) > 0.0001) renderer.shadowMap.needsUpdate = true;
      curtain = reduced ? Number(!ambience.open) : damp(curtain, Number(!ambience.open), 5, delta);
      drapes.draw(curtain);
      fanSpeed = damp(fanSpeed, Number(fan), 2, delta);
      if (!reduced) rotor?.rotateX(fanSpeed * 14 * delta);
      if (!reduced) pulseBlades?.(seconds);
      light.tick(seconds);
      outdoors.tick(seconds);
    },
    dispose() {
      disposed = true;
      light?.dispose();
    }
  };
};
