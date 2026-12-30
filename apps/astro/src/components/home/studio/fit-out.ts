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
import { contactShadows } from './contact';
import { outside } from './outside';
import { discard } from './discard';
import { firstPaints, laterPaints } from './unify';

export type Compile = (
  object: THREE.Object3D,
  scene: THREE.Scene,
  unseen?: boolean
) => Promise<void>;
export type Ambience = { night: boolean; left: boolean; right: boolean; open: boolean };
export type Stages = {
  compile: Compile;
  adopt?: (part: THREE.Object3D) => Promise<void> | void;
  opened?: () => void;
  pictured?: () => boolean;
};
type Site = {
  scene: THREE.Scene;
  room: THREE.Object3D;
  opener: THREE.Object3D;
  renderer: THREE.WebGLRenderer;
  mobile: boolean;
  surfaces: ReturnType<typeof finishes>;
};
type Step = (parts: Parts) => unknown;

const riseTime = 0.42;
const spring = (t: number) => 1 - (1 - t) ** 3 * Math.cos(t * 4.2);

export const fitOut = ({ scene, room, opener, renderer, mobile, surfaces }: Site) => {
  const { palette, print, settled } = surfaces;
  let ambience: Ambience = { night: false, left: false, right: false, open: true };
  let disposed = false;
  let curtain = 0;
  let opening = 0;
  let fanSpeed = 0;
  let complete = false;
  let baked = '';
  let filed = '';
  let light: ReturnType<typeof illuminate> | undefined;
  let outdoors: ReturnType<typeof outside> | undefined;
  let drapes: ReturnType<typeof hangCurtains> | undefined;
  let doors: THREE.Object3D[] = [];
  let rotor: THREE.Object3D | undefined;
  let pulseBlades: ((seconds: number) => void) | undefined;
  const arrivals: { object: THREE.Object3D; scale: THREE.Vector3; wait: number }[] = [];
  const rising: { part: THREE.Object3D; t: number }[] = [];
  let prepare: Compile = async () => {};

  const stateNow = () => Object.values(ambience).join(' ');
  const apply = () => {
    const { night, left, right, open } = ambience;
    outdoors?.set(night);
    const state = stateNow();
    if (!light || state === baked) return;
    if (complete) baked = state;
    light.set(night, left, right, open, complete);
  };

  opener.removeFromParent();
  const batch: Step = (parts) => batchParts(parts.root);
  const wing = async (
    name: string,
    steps: Step[],
    { compile, adopt, opened, pictured }: Stages,
    unseen = false
  ) => {
    const parts = new Parts(palette, name);
    const { root } = parts;
    root.userData.unseen = unseen;
    for (const step of steps) {
      await step(parts);
      await pause();
      if (disposed) return discard(root);
    }
    root.updateMatrixWorld(true);
    await adopt?.(root);
    await compile(root, scene);
    if (disposed) return discard(root);
    room.add(root);
    renderer.shadowMap.needsUpdate = true;
    if (adopt && !unseen && !(name === 'Shell' && pictured?.())) {
      root.scale.y = 0.0001;
      rising.push({ part: root, t: 0 });
    }
    opened?.();
  };

  const shell: Step[] = [
    (parts) => {
      const fixtures = architecture(parts);
      doors = fixtures.doors;
      light = illuminate(scene, renderer, fixtures.lights, fixtures.ceiling, mobile);
      apply();
      filed = stateNow();
      void prepare(firstPaints(), scene);
      return light.restore(ambience.night);
    },
    batch,
    () => settled(['oak', 'oak-normal', 'wallpaper-normal', 'veneer'])
  ];
  const deskSide: Step[] = [
    workbench,
    deskware,
    (parts) => hangPrints(parts, print),
    batch,
    (parts) => {
      parts.root.add(opener);
      drapes = hangCurtains(parts.root, palette, room);
      rotor = parts.root.getObjectByName('Desk fan rotor');
    },
    (parts) => furnish(parts.root, 'items', furniture),
    () => settled()
  ];
  const shelfSide: Step[] = [
    (parts) => gallery(parts, print),
    toys,
    (parts) => keepsakes(parts, print),
    batch,
    (parts) => {
      pulseBlades = lightBlades(parts.root);
    },
    () => settled()
  ];
  const outOfSight: Step[] = [
    closet,
    (parts) => {
      outdoors = outside(parts, room);
      batchParts(parts.root);
      parts.root.add(...outdoors.objects);
      outdoors.set(ambience.night);
    },
    () => settled()
  ];

  const settleArrivals = (delta: number, reduced: boolean) => {
    if (!arrivals.length && !rising.length) return;
    for (let i = rising.length - 1; i >= 0; i--) {
      const { part } = rising[i];
      const t = reduced ? 1 : Math.min(1, (rising[i].t += delta / riseTime));
      part.scale.y = t === 1 ? 1 : Math.max(0.0001, spring(t));
      if (t === 1) rising.splice(i, 1);
    }
    for (let i = arrivals.length - 1; i >= 0; i--) {
      const { object, scale } = arrivals[i];
      const t = reduced ? 1 : THREE.MathUtils.clamp(-(arrivals[i].wait -= delta) / 0.4, 0, 1);
      object.scale.copy(scale).multiplyScalar(Math.max(0.0001, spring(t)));
      if (t === 1) arrivals.splice(i, 1);
    }
    room.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
  };

  return {
    async build(stages: Stages) {
      prepare = stages.compile;
      await wing('Shell', shell, stages);
      if (!disposed) void prepare(laterPaints(), scene);
      if (!disposed) await wing('Desk side', deskSide, stages);
      if (!disposed) await wing('Shelf side', shelfSide, stages);
      if (disposed) return;
      room.updateMatrixWorld(true);
      const ground = contactShadows(room);
      await prepare(ground, scene);
      if (!disposed) room.add(ground);
    },
    async bringSoftThings({ compile, opened }: Stages) {
      const soft = new THREE.Group();
      await furnish(soft, 'soft', softThings);
      if (!disposed) await compile(soft, scene);
      if (disposed) return discard(soft);
      for (const [index, object] of [...soft.children].entries()) {
        arrivals.push({ object, scale: object.scale.clone(), wait: index * 0.02 });
        object.scale.setScalar(0.0001);
        room.add(object);
      }
      opened?.();
    },
    async buildUnseen({ compile, adopt, opened }: Stages) {
      await wing('Out of sight', outOfSight, { compile, adopt }, true);
      if (disposed) return;
      await compile(scene, scene, true);
      opened?.();
    },
    finish() {
      if (disposed) return;
      complete = true;
      if (light?.restored && filed === stateNow()) baked = filed;
      else settleArrivals(0, true);
      apply();
    },
    set(next: Ambience) {
      ambience = next;
      apply();
    },
    rebake() {
      baked = filed = '';
    },
    get arriving() {
      return arrivals.length + rising.length > 0;
    },
    get settling() {
      return light?.settling ?? false;
    },
    settle: () => light?.settle(),
    rehearse: () => light?.rehearse(),
    tick(delta: number, seconds: number, reduced: boolean, closetOpen: boolean, fan: boolean) {
      settleArrivals(delta, reduced);
      if (!light) return;
      const { damp } = THREE.MathUtils;
      if (drapes) drapes.time.value = seconds;
      const previous = opening;
      opening = reduced ? Number(closetOpen) : damp(opening, Number(closetOpen), 6, delta);
      for (const [i, door] of doors.entries()) door.position.x = (i ? -0.43 : 0.43) * opening;
      if (Math.abs(opening - previous) > 0.0001) renderer.shadowMap.needsUpdate = true;
      curtain = reduced ? Number(!ambience.open) : damp(curtain, Number(!ambience.open), 5, delta);
      drapes?.draw(curtain);
      fanSpeed = damp(fanSpeed, Number(fan), 2, delta);
      if (!reduced) rotor?.rotateX(fanSpeed * 14 * delta);
      pulseBlades?.(seconds);
      light.tick(seconds);
      outdoors?.tick(seconds);
    },
    dispose() {
      disposed = true;
      light?.dispose();
    }
  };
};
