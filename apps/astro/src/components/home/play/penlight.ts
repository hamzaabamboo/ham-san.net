import * as THREE from 'three';
import { createFraming } from './framing';
import {
  button,
  captureHome,
  coarse,
  materialList,
  meshesWithin,
  normalizeName,
  requireNode,
  restoreHome,
  type TransformHome
} from './stage';
import type { PlayContext, PlaySession } from './types';

const hasMaterialName = (material: THREE.Material, name: string) =>
  normalizeName(material.name).startsWith(normalizeName(name));

type PenlightMaterialSet = {
  mesh: THREE.Mesh;
  original: THREE.Material | THREE.Material[];
  originals: THREE.Material[];
  clones: THREE.Material[];
};

type Penlight = {
  node: THREE.Object3D;
  home: TransformHome;
  materials: PenlightMaterialSet[];
  centerLocal: THREE.Vector3;
  handleColor: THREE.Color;
  core: { material: THREE.MeshStandardMaterial; color: THREE.Color; intensity: number }[];
};

export const penlight = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy;
  const names = Array.from(
    { length: 12 },
    (_, index) => `Penlight row2 ${String(index + 1).padStart(2, '0')}`
  );
  const sources = names.map((name) => {
    const node = requireNode(room, name);
    const meshes = meshesWithin(node);
    if (!meshes.length) throw new Error(`Penlight has no mesh primitives: ${name}`);
    const materials = meshes.map((mesh) => ({
      mesh,
      original: mesh.material,
      originals: materialList(mesh.material)
    }));
    const originals = materials.flatMap((entry) => entry.originals);
    const handle = originals.find((entry) => hasMaterialName(entry, 'Penlight handle'));
    const core = originals.filter(
      (entry): entry is THREE.MeshStandardMaterial =>
        hasMaterialName(entry, 'Penlight core') &&
        (entry as THREE.MeshStandardMaterial).isMeshStandardMaterial
    );
    if (!(handle instanceof THREE.MeshStandardMaterial) || !core.length)
      throw new Error(`Incomplete penlight materials: ${name}`);
    return {
      node,
      home: captureHome(node),
      materials,
      handle,
      centerLocal: node.worldToLocal(
        new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3())
      ),
      handleColor: handle.color.clone()
    };
  });
  const prepared = sources.map((source) => ({
    ...source,
    materials: source.materials.map((entry) => ({
      ...entry,
      clones: entry.originals.map((material) => material.clone())
    }))
  }));
  const wands: Penlight[] = prepared.map((source) => {
    source.materials.forEach((entry) => {
      entry.mesh.material = Array.isArray(entry.original) ? entry.clones : entry.clones[0];
    });
    const core = source.materials
      .flatMap((entry) => entry.clones)
      .filter(
        (entry): entry is THREE.MeshStandardMaterial =>
          hasMaterialName(entry, 'Penlight core') &&
          (entry as THREE.MeshStandardMaterial).isMeshStandardMaterial
      )
      .map((material) => ({
        material,
        color: material.emissive.clone(),
        intensity: material.emissiveIntensity
      }));
    return {
      node: source.node,
      home: source.home,
      materials: source.materials,
      centerLocal: source.centerLocal,
      handleColor: source.handleColor,
      core
    };
  });
  const colors = [
    ...new Map(wands.map((wand) => [wand.handleColor.getHex(), wand.handleColor])).values()
  ];
  const raycaster = new THREE.Raycaster();
  const aim = new THREE.Vector2();
  const plane = new THREE.Plane();
  const planeNormal = new THREE.Vector3();
  const planeOffset = new THREE.Vector3();
  const previous = new THREE.Vector2();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const sceneRotation = new THREE.Quaternion();
  let selected = 0;
  let colorIndex = 0;
  let glowing = false;
  let grabbed: Penlight | null = null;
  const accentValue = getComputedStyle(stats).getPropertyValue('--atelier-accent').trim();
  if (!colors.length && accentValue) colors.push(new THREE.Color(accentValue));
  const syncColorIndex = () => {
    const current = wands[selected].handleColor.getHex();
    const index = colors.findIndex((color) => color.getHex() === current);
    if (index >= 0) colorIndex = index;
  };
  const paintGlow = () => {
    wands.forEach((wand) => {
      wand.core.forEach(({ material, color, intensity }) => {
        if (wand !== wands[selected] || !glowing) {
          material.emissive.copy(color);
          material.emissiveIntensity = intensity;
          return;
        }
        material.emissive.copy(colors[colorIndex] ?? wand.handleColor);
        material.emissiveIntensity = intensity * 2;
      });
    });
  };
  const render = () => {
    stats.textContent = `${copy.penlight.picked}${grabbed ? ` · ${wands[selected].node.name}` : ''}`;
  };
  const setPlane = (point: THREE.Vector3) => {
    camera.getWorldDirection(planeNormal);
    plane.setFromNormalAndCoplanarPoint(planeNormal, point);
  };
  const setWandCenter = (wand: Penlight, centerWorld: THREE.Vector3) => {
    const centerLocal = scene.worldToLocal(centerWorld.clone());
    const offset = wand.centerLocal
      .clone()
      .multiply(wand.node.scale)
      .applyQuaternion(wand.node.quaternion);
    wand.node.position.copy(centerLocal.sub(offset));
    wand.node.updateWorldMatrix(true, true);
  };
  const positionGrabbed = (ndc: THREE.Vector2) => {
    if (!grabbed) return;
    raycaster.setFromCamera(ndc, camera);
    const point = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, point)) return;
    setWandCenter(grabbed, point.add(planeOffset));
  };
  const beginGrab = (ndc: THREE.Vector2) => {
    if (grabbed) return;
    grabbed = wands[selected];
    grabbed.node.updateWorldMatrix(true, true);
    const center = new THREE.Box3().setFromObject(grabbed.node).getCenter(new THREE.Vector3());
    raycaster.setFromCamera(ndc, camera);
    setPlane(center);
    const point = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, point)) planeOffset.copy(center).sub(point);
    else planeOffset.set(0, 0, 0);
    scene.attach(grabbed.node);
    grabbed.node.matrixAutoUpdate = true;
    setWandCenter(grabbed, center);
    previous.copy(ndc);
    render();
  };
  const endGrab = () => {
    grabbed = null;
    render();
  };
  const toggleGlow = () => {
    glowing = !glowing;
    paintGlow();
  };
  const cycleColor = () => {
    if (!colors.length) return;
    colorIndex = (colorIndex + 1) % colors.length;
    paintGlow();
  };
  controls.append(button(copy.penlight.toggleGlow, toggleGlow));
  controls.append(button(copy.penlight.cycleColor, cycleColor));
  render();
  const center = wands
    .reduce((sum, wand) => {
      wand.node.updateWorldMatrix(true, true);
      return sum.add(new THREE.Box3().setFromObject(wand.node).getCenter(new THREE.Vector3()));
    }, new THREE.Vector3())
    .divideScalar(wands.length);
  const framing = createFraming(context, {
    center: center.clone(),
    direction: new THREE.Vector3(0.8, -0.18, 0.28),
    width: coarse() ? 0.36 : 0.74,
    height: 0.42,
    distance: 0.87
  });
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'grab',
    intro: coarse() ? copy.penlight.touchIntro : copy.penlight.intro,
    update: (dt) => {
      framing.tick(dt);
      if (!grabbed) return;
      const delta = new THREE.Vector2().subVectors(aim, previous);
      previous.copy(aim);
      if (delta.lengthSq() < 1e-7) return;
      camera.getWorldDirection(forward);
      right.crossVectors(forward, camera.up).normalize();
      up.crossVectors(right, forward).normalize();
      const axis = right.clone().multiplyScalar(delta.y).addScaledVector(up, -delta.x);
      if (axis.lengthSq() > 1e-8) {
        const center = new THREE.Box3().setFromObject(grabbed.node).getCenter(new THREE.Vector3());
        scene.getWorldQuaternion(sceneRotation).invert();
        grabbed.node.quaternion.premultiply(
          new THREE.Quaternion().setFromAxisAngle(
            axis.applyQuaternion(sceneRotation).normalize(),
            Math.min(0.32, delta.length() * 3)
          )
        );
        setWandCenter(grabbed, center);
      }
    },
    pointerDown: (ndc) => {
      aim.copy(ndc);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(
        wands.map((wand) => wand.node),
        true
      )[0];
      if (hit) {
        if (grabbed) endGrab();
        selected = wands.findIndex((wand) => {
          let object: THREE.Object3D | null = hit.object;
          while (object) {
            if (object === wand.node) return true;
            object = object.parent;
          }
          return false;
        });
        syncColorIndex();
        paintGlow();
        beginGrab(ndc);
        render();
      }
    },
    pointerMove: (ndc) => {
      aim.copy(ndc);
      positionGrabbed(ndc);
    },
    pointerUp: (ndc) => {
      aim.copy(ndc);
      positionGrabbed(ndc);
      endGrab();
    },
    keyDown: (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return false;
      if (event.key === ' ') {
        if (event.repeat) return true;
        if (grabbed) endGrab();
        else beginGrab(new THREE.Vector2(0, 0));
        return true;
      }
      if (event.key.toLowerCase() === 'c') {
        if (event.repeat) return true;
        cycleColor();
        return true;
      }
      if (event.key === 'Enter') {
        if (event.repeat) return true;
        toggleGlow();
        return true;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (grabbed) endGrab();
        selected = (selected + (event.key === 'ArrowRight' ? 1 : 11)) % 12;
        syncColorIndex();
        paintGlow();
        render();
        return true;
      }
      if (grabbed && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
        camera.getWorldDirection(forward);
        right.crossVectors(forward, camera.up).normalize();
        up.crossVectors(right, forward).normalize();
        const center = new THREE.Box3().setFromObject(grabbed.node).getCenter(new THREE.Vector3());
        setWandCenter(
          grabbed,
          center.addScaledVector(up, event.key === 'ArrowUp' ? 0.025 : -0.025)
        );
        return true;
      }
      return false;
    },
    keyUp: (event) => event.key === ' ',
    dispose: () => {
      framing.dispose();
      wands.forEach((wand) => {
        wand.materials.forEach((entry) => {
          entry.clones.forEach((material) => material.dispose());
          entry.mesh.material = entry.original;
        });
        restoreHome(wand.node, wand.home);
      });
    }
  };
};
