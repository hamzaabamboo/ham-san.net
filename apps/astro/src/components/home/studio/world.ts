import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Parts, batchParts, type Point } from './parts';
import { finishes } from './surfaces';
import { architecture } from './interior';
import { gallery } from './gallery';
import { workbench } from './workbench';
import { illuminate } from './lighting';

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

export const createWorld = (renderer: THREE.WebGLRenderer, mobile: boolean) => {
  const scene = new THREE.Scene();
  const palette = finishes();
  const build = new Parts(palette, 'Atelier');
  const { doors, lights } = architecture(build);
  const keyboard = workbench(build);
  gallery(build);
  batchParts(build.root);
  const room = build.root;
  scene.add(room);
  const light = illuminate(scene, renderer, lights, mobile);
  const curtains: {
    pivot: THREE.Group;
    center: number;
    closed: number;
    ratio: number;
    phase: number;
  }[] = [];
  const backdrops: THREE.Object3D[] = [];
  const penlights: THREE.MeshStandardMaterial[] = [];
  const screens = new Set<THREE.Texture>();
  const time = { value: 0 };
  let rotor: THREE.Object3D | undefined;
  let disposed = false;
  let night = false;
  let curtain = 0;
  let open = true;
  let closet = 0;
  let fanSpeed = 0;
  let navigation: Navigation;
  const setupMaterial = (material: THREE.MeshStandardMaterial) => {
    const name = material.name;
    if (material.map) material.map.anisotropy = 4;
    if (material instanceof THREE.MeshPhysicalMaterial && material.transmission > 0) {
      material.transmission = 0;
      material.opacity = 0.18;
      material.transparent = true;
      material.depthWrite = false;
      material.roughness = 0.11;
      material.metalness = 0.4;
    }
    if (/AcrylicClear case|Optical clear display case/i.test(name)) {
      material.opacity = 0.065;
      material.transparent = true;
      material.depthWrite = false;
      material.envMapIntensity = 1.3;
    } else if (name.startsWith('Penlight core')) {
      penlights.push(material);
      material.emissive.copy(material.color);
      material.emissiveIntensity = 1.8;
    } else if (name.startsWith('Screen ')) {
      material.emissiveMap = material.map ?? material.emissiveMap;
      material.emissive.setRGB(0.86, 0.96, 1);
      material.emissiveIntensity = 1.7;
      material.roughness = 0.27;
      material.metalness = 0.18;
      if (name === 'Screen laptop' && material.emissiveMap) {
        material.emissiveMap.wrapT = THREE.RepeatWrapping;
        screens.add(material.emissiveMap);
      }
    } else if (name.startsWith('Beanbag')) {
      material.color.set(0x9b7763);
      material.roughness = 0.87;
    } else if (name.startsWith('Curtain ')) {
      material.color.set(name.includes('mustard') ? 0xad7844 : 0x566883);
      material.side = THREE.DoubleSide;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.sway = time;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float sway;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            transformed.z += .012 * sin(position.x * 9. + sway * 1.3) * max(0., 1. - position.y);`
          );
      };
    } else if (/Camera|metal|brass|collar|aluminium/i.test(name)) {
      material.metalness = Math.max(0.31, material.metalness);
      material.roughness = Math.min(0.34, material.roughness);
    } else if (name.startsWith('Backdrop')) {
      material.emissiveMap = material.map ?? material.emissiveMap;
      material.emissive.setRGB(1, 1, 1);
      material.emissiveIntensity = name.includes('night') ? 0.68 : 0.79;
      material.fog = false;
    }
  };

  const setLighting = (evening: boolean, left: boolean, right: boolean, curtainsOpen: boolean) => {
    night = evening;
    open = curtainsOpen;
    for (const object of backdrops)
      object.visible = (object.userData.roomBackdrop === 'night') === night;
    scene.background = new THREE.Color(night ? 0x122644 : 0xabcde7);
    light.set(night, left, right, open);
  };

  const load = async () => {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene: contents } = await loader.loadAsync('/models/home-objects.glb');
    if (disposed) {
      discard(contents);
      return;
    }
    navigation = JSON.parse(contents.userData.roomNavigation);
    navigation.targets.namecard = {
      position: [-1.17, 0.731, -0.234],
      camera: [-0.94, 0.987, -0.143]
    };
    navigation.targets.light = { position: [-0.257, 1.17, 1.785] };
    navigation.targets.typing.position = [-1.28, 0.738, -0.961];
    navigation.targets.projects.position = [-1.66, 1.15, -0.84];
    navigation.targets.darts.position = [0.795, 1.54, -1.72];
    navigation.colliders.push({ id: 'photo-shelf', minX: 0.2, maxX: 0.66, minZ: 1.43, maxZ: 1.83 });
    const seen = new Set<THREE.Material>();
    const panels: THREE.Object3D[] = [];
    contents.traverse((object) => {
      if (object.userData.roomBackdrop) backdrops.push(object);
      if (object.userData.roomCurtain) panels.push(object);
      if (object.name.replace(/[ _]/g, '') === 'Deskfanrotor') rotor = object;
      if (object instanceof THREE.Light) object.visible = false;
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of [object.material].flat()) {
        if (!(material instanceof THREE.MeshStandardMaterial) || seen.has(material)) continue;
        seen.add(material);
        setupMaterial(material);
      }
      object.castShadow =
        !object.userData.roomBackdrop &&
        !object.userData.roomCurtain &&
        !object.material.transparent &&
        !object.name.includes('fan');
      object.receiveShadow = !object.userData.roomBackdrop;
    });
    for (const panel of panels) {
      const data = panel.userData;
      const bounds = new THREE.Box3().setFromObject(panel);
      const pivot = new THREE.Group();
      const center = (bounds.min.x + bounds.max.x) / 2;
      pivot.position.x = center;
      contents.add(pivot);
      pivot.attach(panel);
      curtains.push({
        pivot,
        center,
        phase: curtains.length * 1.7,
        closed: data.roomCurtainClosedCenter,
        ratio: 1 / data.roomCurtainGatheredScale
      });
    }
    room.add(contents);
    room.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
  };

  return {
    room,
    scene,
    keyboard,
    load,
    setLighting,
    get navigation() {
      return navigation;
    },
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
      time.value = seconds;
      const prev = closet;
      closet = reduced
        ? Number(closetOpen)
        : THREE.MathUtils.damp(closet, Number(closetOpen), 6, delta);
      for (const [i, door] of doors.entries()) door.position.x = (i ? -0.43 : 0.43) * closet;
      if (Math.abs(closet - prev) > 0.0001) renderer.shadowMap.needsUpdate = true;
      curtain = reduced ? Number(!open) : THREE.MathUtils.damp(curtain, Number(!open), 5, delta);
      for (const { pivot, center, closed, ratio, phase } of curtains) {
        pivot.position.x = THREE.MathUtils.lerp(center, closed, curtain);
        pivot.scale.x = THREE.MathUtils.lerp(1, ratio, curtain);
        pivot.position.z = reduced ? 0 : 0.009 * Math.sin(seconds * 1.07 + phase);
      }
      fanSpeed = THREE.MathUtils.damp(fanSpeed, Number(fan), 2, delta);
      if (!reduced) rotor?.rotateX(fanSpeed * 12 * delta);
      penlights.forEach((material, index) => {
        material.emissiveIntensity = reduced
          ? 1.8
          : 1.8 + 0.41 * Math.sin(seconds * 1.75 + index * 0.61);
      });
      if (!reduced)
        screens.forEach((map) => {
          map.offset.y = (seconds * 0.024) % 1;
        });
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
export type World = ReturnType<typeof createWorld>;
