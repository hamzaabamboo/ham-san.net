import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree } from 'three-mesh-bvh';
import { targetDefinitions, type TargetId, type Bindings } from './bindings';
import type { World } from './world';
import type { Switches } from './switches';
import type { bindContent } from './content';

const getTargetDefinition = (id: TargetId) => targetDefinitions.find((target) => target.id === id);
const getRoomTarget = (object: THREE.Object3D): TargetId | undefined => {
  let current: THREE.Object3D | null = object;
  while (current) {
    const target = current.userData?.roomTarget;
    if (typeof target === 'string' && getTargetDefinition(target as TargetId)) {
      return target as TargetId;
    }
    current = current.parent;
  }
  return undefined;
};

const isOpaqueObject = (object: THREE.Object3D) =>
  object instanceof THREE.Mesh &&
  [object.material].flat().some((material) => !material.transparent && material.depthWrite);

export const bindTargets = (
  ui: Bindings,
  world: World,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  controls: Switches,
  content: ReturnType<typeof bindContent>,
  focusTarget: (id: TargetId) => void,
  enabled: () => boolean,
  redraw: () => void
) => {
  const { root, targetLabelsRoot, reticle, copy, hint, signal } = ui;
  const { room, scene } = world;
  const { labelFor, isHobbyTarget } = content;
  const raycaster = new THREE.Raycaster();
  raycaster.firstHitOnly = true;
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let lastHitObject: THREE.Object3D | null = null;
  const targetPosition = (id: TargetId) =>
    new THREE.Vector3(...world.navigation.targets[id].position);
  const targetLabels = new Map<TargetId, HTMLElement>();
  targetDefinitions.forEach((target) => {
    if (target.label === false) return;
    const label = document.createElement('button');
    label.type = 'button';
    label.setAttribute('aria-label', labelFor(target.id));
    label.className = 'room-target-label';
    label.dataset.roomTargetLabel = target.id;
    if (isHobbyTarget(target.id)) label.dataset.roomTargetMarker = '';
    label.textContent = labelFor(target.id);
    label.addEventListener('pointerenter', () => setHint(target.id));
    label.addEventListener('pointerleave', () => setHint());
    label.addEventListener('focus', () => setHint(target.id));
    label.addEventListener('blur', () => setHint());
    label.addEventListener('click', () => {
      if (enabled()) focusTarget(target.id);
    });
    targetLabelsRoot.append(label);
    targetLabels.set(target.id, label);
  });
  let highlightedTarget: TargetId | undefined;
  const targetMeshes = new Map<TargetId, THREE.Mesh[]>();
  const highlightOverlays: THREE.Mesh[] = [];
  const highlightMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color(getComputedStyle(root).getPropertyValue('--atelier-accent').trim()),
    transparent: true,
    opacity: 0.095,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const applyModelHighlight = (target?: TargetId) => {
    redraw();
    highlightOverlays.splice(0).forEach((overlay) => overlay.removeFromParent());
    if (!target) return;
    targetMeshes.get(target)?.forEach((mesh) => {
      if (mesh instanceof THREE.InstancedMesh) return;
      const overlay = new THREE.Mesh(mesh.geometry, highlightMaterial);
      overlay.raycast = () => {};
      mesh.add(overlay);
      highlightOverlays.push(overlay);
    });
  };
  const setHighlightedTarget = (target?: TargetId) => {
    if (highlightedTarget === target) return;
    highlightedTarget = target;
    applyModelHighlight(target);
    reticle.toggleAttribute('data-target', Boolean(target));
    targetLabels.forEach((label, id) => {
      if (id === target) label.dataset.roomTargetHover = '';
      else delete label.dataset.roomTargetHover;
    });
  };

  const nearLabelDistance = 2.2;
  const labelRaycaster = new THREE.Raycaster();
  const labelVisibility = new Map<TargetId, boolean>();
  const labelCameraPosition = new THREE.Vector3(Infinity, Infinity, Infinity);
  const labelCameraQuaternion = new THREE.Quaternion();
  const labelProjectionMatrix = new THREE.Matrix4();
  let lastLabelVisibilityCheck = -Infinity;
  const updateTargetLabels = (now: number) => {
    const visible = enabled();
    if (!visible && targetLabelsRoot.hidden) return;
    targetLabelsRoot.hidden = !visible;
    if (!visible) {
      targetLabels.forEach((label) => {
        label.hidden = true;
      });
      return;
    }
    const canvasRect = renderer.domElement.getBoundingClientRect();
    const rootRect = targetLabelsRoot.getBoundingClientRect();
    if (!canvasRect.width || !canvasRect.height) return;
    const checkVisibility =
      now - lastLabelVisibilityCheck >= 150 &&
      (!camera.position.equals(labelCameraPosition) ||
        !camera.quaternion.equals(labelCameraQuaternion) ||
        !camera.projectionMatrix.equals(labelProjectionMatrix));
    if (checkVisibility) {
      labelCameraPosition.copy(camera.position);
      labelCameraQuaternion.copy(camera.quaternion);
      labelProjectionMatrix.copy(camera.projectionMatrix);
      lastLabelVisibilityCheck = now;
    }
    targetLabels.forEach((label, id) => {
      if (!world.navigation.targets[id]) {
        label.hidden = true;
        return;
      }
      const position = targetPosition(id);
      const projected = position.clone().project(camera);
      const onScreen =
        projected.z >= -1 &&
        projected.z <= 1 &&
        projected.x >= -1 &&
        projected.x <= 1 &&
        projected.y >= -1 &&
        projected.y <= 1;
      if (onScreen && checkVisibility) {
        const direction = position.clone().sub(camera.position);
        labelRaycaster.far = direction.length();
        labelRaycaster.set(camera.position, direction.normalize());
        const blocker = labelRaycaster
          .intersectObject(room, true)
          .find((intersection) => isOpaqueObject(intersection.object));
        labelVisibility.set(id, !blocker || getRoomTarget(blocker.object) === id);
      }
      const screenY = ((1 - projected.y) / 2) * canvasRect.height;
      const underHud = screenY < 88 || screenY > canvasRect.height - 120;
      label.hidden = !onScreen || underHud || labelVisibility.get(id) === false;
      if (label.hidden) return;
      label.toggleAttribute(
        'data-room-target-near',
        position.distanceToSquared(camera.position) < nearLabelDistance * nearLabelDistance
      );
      label.style.left = `${canvasRect.left - rootRect.left + ((projected.x + 1) / 2) * canvasRect.width}px`;
      label.style.top = `${canvasRect.top - rootRect.top + screenY}px`;
    });
  };

  const targetFromPointer = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    return targetAt(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
  };

  const targetAt = (x: number, y: number) => {
    lastHitObject = null;
    if (!room) return undefined;
    pointer.set(x, y);
    raycaster.setFromCamera(pointer, camera);
    const intersections = raycaster.intersectObject(room, true);
    for (const intersection of intersections) {
      const target = getRoomTarget(intersection.object);
      lastHitObject = intersection.object;
      if (target) return target;
      if (isOpaqueObject(intersection.object)) return undefined;
    }
    return undefined;
  };

  const floorPointFromPointer = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    const point = new THREE.Vector3();
    return raycaster.ray.intersectPlane(floorPlane, point) ? point : null;
  };

  const setHint = (target?: TargetId) => {
    if (!enabled()) {
      setHighlightedTarget();
      hint.hidden = true;
      return;
    }
    setHighlightedTarget(target);
    const action =
      target === 'light' || target === 'fan'
        ? copy.toggle
        : target === 'nesoberi'
          ? copy.pat
          : target === 'closet'
            ? controls.closet
              ? copy.closetClose
              : copy.closetOpen
            : copy.look;
    hint.textContent = target ? `${labelFor(target)} · ${action}` : '';
    hint.hidden = !target;
  };

  const pats: { object: THREE.Object3D; base: THREE.Vector3; t: number }[] = [];
  const hearts: { sprite: THREE.Sprite; t: number; velocity: THREE.Vector3 }[] = [];
  const heartTexture = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = getComputedStyle(root).getPropertyValue('--atelier-accent').trim();
      context.beginPath();
      context.moveTo(32, 54);
      context.bezierCurveTo(4, 34, 8, 8, 32, 20);
      context.bezierCurveTo(56, 8, 60, 34, 32, 54);
      context.fill();
    }
    return new THREE.CanvasTexture(canvas);
  })();
  const patPlush = () => {
    let object: THREE.Object3D | null = lastHitObject;
    while (object && object.userData?.roomTarget !== 'nesoberi') object = object.parent;
    if (!object || pats.some((pat) => pat.object === object)) return;
    pats.push({ object, base: object.scale.clone(), t: 0 });
    const bounds = new THREE.Box3().setFromObject(object);
    for (let index = 0; index < 3; index += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: heartTexture, transparent: true, depthWrite: false })
      );
      sprite.scale.setScalar(0.06);
      sprite.position.set(
        (bounds.min.x + bounds.max.x) / 2 + (index - 1) * 0.05,
        bounds.max.y + 0.02,
        (bounds.min.z + bounds.max.z) / 2
      );
      scene.add(sprite);
      hearts.push({
        sprite,
        t: -index * 0.12,
        velocity: new THREE.Vector3((index - 1) * 0.04, 0.22, 0)
      });
    }
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.setValueAtTime(520, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(340, context.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.25);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.26);
    oscillator.onended = () => void context.close();
  };

  const updatePats = (delta: number) => {
    for (let index = pats.length - 1; index >= 0; index -= 1) {
      const pat = pats[index];
      pat.t += delta;
      const phase = Math.min(1, pat.t / 0.55);
      const squash = Math.sin(phase * Math.PI * 2) * (1 - phase) * 0.22;
      pat.object.scale.set(
        pat.base.x * (1 + squash * 0.5),
        pat.base.y * (1 - squash),
        pat.base.z * (1 + squash * 0.5)
      );
      if (phase >= 1) {
        pat.object.scale.copy(pat.base);
        pats.splice(index, 1);
      }
    }
    for (let index = hearts.length - 1; index >= 0; index -= 1) {
      const heart = hearts[index];
      heart.t += delta;
      if (heart.t < 0) continue;
      heart.sprite.position.addScaledVector(heart.velocity, delta);
      (heart.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - heart.t / 1.1);
      if (heart.t >= 1.1) {
        heart.sprite.removeFromParent();
        heart.sprite.material.dispose();
        hearts.splice(index, 1);
      }
    }
  };
  const prepare = () => {
    const pending: THREE.BufferGeometry[] = [];
    const seen = new Set<THREE.BufferGeometry>();
    room.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return;
      const target = getRoomTarget(mesh);
      if (target) {
        const group = targetMeshes.get(target) ?? [];
        group.push(mesh);
        targetMeshes.set(target, group);
      }
      if (mesh.geometry.attributes.position.count < 500 || mesh instanceof THREE.InstancedMesh)
        return;
      mesh.raycast = acceleratedRaycast;
      if (seen.has(mesh.geometry)) return;
      seen.add(mesh.geometry);
      pending.push(mesh.geometry);
    });
    const step = () => {
      if (signal.aborted || !pending.length) return;
      const started = performance.now();
      do {
        const geometry = pending.pop()!;
        if (!geometry.boundsTree) computeBoundsTree.call(geometry, { indirect: true });
      } while (pending.length && performance.now() - started < 5);
      if (pending.length) {
        if ('requestIdleCallback' in window) requestIdleCallback(step, { timeout: 245 });
        else setTimeout(step, 16);
      }
    };
    step();
  };

  signal.addEventListener('abort', () => {
    targetLabelsRoot.replaceChildren();
    heartTexture.dispose();
    highlightMaterial.dispose();
  });

  return {
    prepare,
    targetAt,
    targetFromPointer,
    floorPointFromPointer,
    setHint,
    patPlush,
    updateTargetLabels,
    tick(delta: number) {
      if (!pats.length && !hearts.length) return;
      updatePats(delta);
      renderer.shadowMap.needsUpdate = true;
      redraw();
    }
  };
};
