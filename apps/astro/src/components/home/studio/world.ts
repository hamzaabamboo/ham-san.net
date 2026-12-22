import * as THREE from 'three';
import { Parts, batchParts, pause, type Point } from './parts';
import { finishes } from './surfaces';
import { architecture } from './interior';
import { gallery } from './gallery';
import { hangPrints } from './prints';
import { lightBlades } from './blades';
import { toys } from './toys';
import { deskware } from './deskware';
import { keepsakes } from './keepsakes';
import { freshMattes } from './mattes';
import { furnish, furniture, softThings } from './items';
import { workbench } from './workbench';
import { illuminate } from './lighting';
import { floorplan } from './floorplan';
import { hangCurtains } from './curtains';

export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Navigation = {
  bounds: Bounds;
  colliders: (Bounds & { id: string })[];
  targets: Record<string, { position: Point; camera?: Point }>;
  entry: Point;
  lookAt: Point;
};

const discard = (object: THREE.Object3D) => {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  object.traverse((mesh) => {
    if (
      mesh instanceof THREE.Points ||
      mesh instanceof THREE.Mesh ||
      mesh instanceof THREE.Sprite
    ) {
      mesh.geometry?.dispose();
      for (const material of [mesh.material].flat()) materials.add(material);
    }
    if (mesh instanceof THREE.InstancedMesh) mesh.dispose();
  });
  for (const material of materials) {
    for (const texture of Object.values(material)) {
      if (texture instanceof THREE.Texture) textures.add(texture);
    }
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap)
      texture.image.close();
  }
};

export type Compile = (object: THREE.Object3D, scene: THREE.Scene) => Promise<void>;

export const createWorld = async (renderer: THREE.WebGLRenderer, mobile: boolean) => {
  const scene = new THREE.Scene();
  let texturesReady = () => {};
  const textured = new Promise<void>((resolve) => {
    texturesReady = resolve;
  });
  const { palette, print, complete } = finishes(() => texturesReady(), mobile);
  const build = new Parts(palette, 'Atelier');
  await pause();
  const { doors, lights, ceiling } = architecture(build);
  await pause();
  const keyboard = workbench(build);
  await pause();
  await gallery(build, print);
  await pause();
  const backdrops = hangPrints(build, print);
  await toys(build);
  await pause();
  freshMattes();
  deskware(build);
  await pause();
  await keepsakes(build, print);
  await pause();
  batchParts(build.root);
  complete();
  await pause();
  const rotor = build.root.getObjectByName('Desk fan rotor');
  const pulseBlades = lightBlades(build.root);
  const room = build.root;
  scene.add(room);
  const light = illuminate(scene, renderer, lights, ceiling, mobile);
  const drapes = hangCurtains(room, palette);
  room.add(...backdrops);
  let disposed = false;
  let night = false;
  let curtain = 0;
  let open = true;
  let closet = 0;
  let fanSpeed = 0;
  let loaded = false;
  let baked = '';
  let wanted = '';
  const setLighting = (evening: boolean, left: boolean, right: boolean, curtainsOpen: boolean) => {
    night = evening;
    open = curtainsOpen;
    for (const object of backdrops)
      object.visible = (object.userData.roomBackdrop === 'night') === night;
    scene.background = new THREE.Color(night ? 0x122644 : 0xabcde7);
    wanted = `${night} ${left} ${right} ${open}`;
    if (wanted === baked) return;
    if (loaded) baked = wanted;
    light.set(night, left, right, open, loaded);
  };

  const load = async (compile: Compile, changed: () => void) => {
    const settle = () => {
      if (disposed) return;
      room.updateMatrixWorld(true);
      renderer.shadowMap.needsUpdate = true;
    };
    await Promise.all([textured, furnish(room, 'items', furniture)]);
    if (disposed) return;
    settle();
    const applied = wanted;
    await light.rehearse(() => compile(scene, scene));
    if (disposed) return;
    loaded = true;
    baked = applied;
    const soft = new THREE.Group();
    void furnish(soft, 'soft', softThings)
      .then(async () => {
        if (!disposed) await compile(soft, scene);
        if (disposed) return discard(soft);
        room.add(...soft.children);
        settle();
        changed();
      })
      .catch((error: unknown) => console.error('Soft items did not load', error));
  };

  return {
    room,
    scene,
    keyboard,
    load,
    setLighting,
    rebake() {
      baked = '';
    },
    dim: light.dim,
    navigation: floorplan,
    get night() {
      return night;
    },
    tick(
      delta: number,
      seconds: number,
      reduced: boolean,
      closetOpen: boolean,
      fan: boolean,
      pressed: boolean
    ) {
      drapes.time.value = seconds;
      const prev = closet;
      closet = reduced
        ? Number(closetOpen)
        : THREE.MathUtils.damp(closet, Number(closetOpen), 6, delta);
      for (const [i, door] of doors.entries()) door.position.x = (i ? -0.43 : 0.43) * closet;
      if (Math.abs(closet - prev) > 0.0001) renderer.shadowMap.needsUpdate = true;
      curtain = reduced ? Number(!open) : THREE.MathUtils.damp(curtain, Number(!open), 5, delta);
      drapes.draw(curtain);
      fanSpeed = THREE.MathUtils.damp(fanSpeed, Number(fan), 2, delta);
      if (!reduced) rotor?.rotateX(fanSpeed * 14 * delta);
      if (!reduced) pulseBlades(seconds);
      keyboard.update(seconds, delta, night, pressed);
      light.tick(seconds);
    },
    dispose() {
      disposed = true;
      light.dispose();
      keyboard.labels.dispose();
      discard(scene);
    }
  };
};
export type World = Awaited<ReturnType<typeof createWorld>>;
