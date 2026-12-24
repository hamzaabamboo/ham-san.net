import * as THREE from 'three';
import { Parts, batchParts, type Point } from './parts';
import { finishes } from './surfaces';
import { freshMattes } from './mattes';
import { keyboard as buildKeyboard } from './keyboard';
import { floorplan } from './floorplan';
import { motes } from './motes';
import { discard } from './discard';
import type { Ambience, Compile, fitOut, Opened } from './fit-out';

export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Navigation = {
  bounds: Bounds;
  colliders: (Bounds & { id: string })[];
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

  return {
    room,
    scene,
    opener: opener.root,
    keyboard,
    dust,
    palette: surfaces.palette,
    navigation: floorplan,
    async assemble(fit: typeof fitOut, compile: Compile, changed: () => void, opened?: Opened) {
      indoors = fit({ scene, room, opener: opener.root, renderer, mobile, surfaces });
      indoors.set(ambience);
      await indoors.build(compile, changed, opened);
      whole(() => indoors?.finish());
      changed();
    },
    sharpen: surfaces.sharpen,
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
    get arriving() {
      return indoors?.arriving ?? false;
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
