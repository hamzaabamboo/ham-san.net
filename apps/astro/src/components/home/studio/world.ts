import * as THREE from 'three';
import { Parts, batchParts, type Point } from './parts';
import { finishes } from './surfaces';
import { freshMattes } from './mattes';
import { keyboard as buildKeyboard } from './keyboard';
import { floorplan } from './floorplan';
import { motes } from './motes';
import { discard } from './discard';
import type { Ambience, fitOut, Stages } from './fit-out';

export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Solid = Bounds & { id: string; round?: boolean };
export type Navigation = {
  bounds: Bounds;
  colliders: Solid[];
  targets: Record<string, { position: Point; camera?: Point }>;
  entry: Point;
  lookAt: Point;
};

export const createWorld = (renderer: THREE.WebGLRenderer, mobile: boolean) => {
  freshMattes();
  const scene = new THREE.Scene();
  const surfaces = finishes(mobile);
  const build = new Parts(surfaces.palette, 'Atelier');
  const room = build.root;
  scene.add(room);
  const opener = build.group('Opening');
  const keyboard = buildKeyboard(opener);
  batchParts(opener.root);
  const dust = motes();

  let ambience: Ambience = { night: false, left: false, right: false, open: true };
  let indoors: ReturnType<typeof fitOut> | undefined;
  let whole = (change: () => void) => change();
  let finishing: Promise<void> | undefined;

  return {
    room,
    scene,
    keyboard,
    dust,
    palette: surfaces.palette,
    navigation: structuredClone(floorplan),
    async assemble(fit: typeof fitOut, stages: Stages) {
      indoors = fit({ scene, room, opener: opener.root, renderer, mobile, surfaces });
      indoors.set(ambience);
      await indoors.build(stages);
    },
    bringSoftThings: (stages: Stages) => indoors?.bringSoftThings(stages),
    finish(stages: Stages) {
      finishing ??= (async () => {
        await indoors?.buildUnseen(stages);
        whole(() => indoors?.finish());
        stages.opened?.();
      })();
      return finishing;
    },
    sharpen: () => surfaces.sharpen(renderer, scene),
    setLighting(night: boolean, left: boolean, right: boolean, open: boolean) {
      ambience = { night, left, right, open };
      whole(() => {
        scene.background = new THREE.Color(night ? 0x122644 : 0xabcde7);
        indoors?.set(ambience);
      });
    },
    rebake: () => indoors?.rebake(),
    keepWhole(guard: typeof whole) {
      whole = guard;
    },
    get night() {
      return ambience.night;
    },
    prepareSwitches: () => indoors?.rehearse(),
    get arriving() {
      return indoors?.arriving ?? false;
    },
    get settling() {
      return indoors?.settling ?? false;
    },
    tick(
      delta: number,
      seconds: number,
      reduced: boolean,
      closetOpen: boolean,
      fan: boolean,
      pressed: boolean
    ) {
      keyboard.update(seconds, delta, ambience.night, pressed);
      indoors?.tick(delta, seconds, reduced, closetOpen, fan);
      if (indoors?.settling) whole(() => indoors?.settle());
    },
    dispose() {
      indoors?.dispose();
      keyboard.labels.dispose();
      dust.dispose();
      discard(scene);
    }
  };
};
export type World = ReturnType<typeof createWorld>;
