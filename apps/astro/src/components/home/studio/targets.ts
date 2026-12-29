import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree } from 'three-mesh-bvh';
import { targetDefinitions, type TargetId, type Bindings } from './bindings';
import type { World } from './world';
import type { Switches } from './switches';
import type { bindContent } from './content';
import { createPokes } from './pokes';
import { stopOf } from './turn';
import { dressCards } from '../play/card-art';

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

const quiet = new Set<TargetId>(['dog', 'chair', 'itabag', 'photobag', 'cheerfan']);
const stops: Partial<Record<TargetId, number>> = {
  projects: stopOf.projects,
  photos: stopOf.photos,
  notes: stopOf.notes,
  events: stopOf.events,
  penlight: stopOf.events,
  hobbies: stopOf.hobbies
};

export const tourTouch =
  (
    root: HTMLElement,
    targets: ReturnType<typeof bindTargets>,
    switches: Switches,
    tour: ((stop: number) => void) | undefined,
    enter: (source: null, id: TargetId) => void,
    wakeDog: () => void,
    redraw: () => void
  ) =>
  (event: PointerEvent, press: boolean) => {
    const id = targets.targetFromPointer(event);
    if (!id && !targets.pokable) return false;
    if (root.dataset.homeFlow === 'menu') {
      root.dispatchEvent(new CustomEvent('room-over', { detail: id ?? '' }));
      targets.glow(id);
    }
    if (id === 'dog' && press) wakeDog();
    if (!press) return true;
    const stop = id && stops[id];
    if (id === 'light') switches.light();
    else if (id === 'fan') switches.toggleFan();
    else if (!id || id === 'nesoberi' || id === 'chair') targets.poke();
    else if (stop) tour?.(stop);
    else enter(null, id);
    redraw();
    return true;
  };

const lifted = new Set<TargetId>(['dog', 'namecard', 'itabag', 'photobag', 'cheerfan']);

const isShown = (object: THREE.Object3D | null): boolean =>
  !object || (object.visible && isShown(object.parent));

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
  focusTarget: (id: TargetId, from: HTMLElement) => void,
  enabled: () => boolean,
  free: () => boolean,
  redraw: () => void
) => {
  const { root, targetLabelsRoot, reticle, copy, hint, help, signal } = ui;
  const header = ui.exitButton.closest('header');
  const { room, scene } = world;
  const { labelFor, isHobbyTarget } = content;
  const nameOf = (id: TargetId) => (id === 'photos' ? copy.play.photos.title : labelFor(id));
  const raycaster = new THREE.Raycaster();
  raycaster.firstHitOnly = true;
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let lastHitObject: THREE.Object3D | null = null;
  const targetPosition = (id: TargetId) =>
    new THREE.Vector3(...world.navigation.targets[id].position);
  const targetLabels = new Map<TargetId, HTMLElement>();
  const labelWidths = new Map<Element, number>();
  const labelSizes = new ResizeObserver((entries) => {
    entries.forEach(({ target, borderBoxSize }) => {
      const width = borderBoxSize[0].inlineSize;
      if (width) labelWidths.set(target, width);
    });
    redraw();
  });
  const controlSizes = new ResizeObserver(redraw);
  if (header) controlSizes.observe(header);
  if (help.parentElement) controlSizes.observe(help.parentElement);
  targetDefinitions.forEach((target) => {
    if (target.label === false) return;
    const label = document.createElement('button');
    label.type = 'button';
    label.setAttribute('aria-label', nameOf(target.id));
    label.className = 'room-target-label';
    label.dataset.roomTargetLabel = target.id;
    if (isHobbyTarget(target.id) || quiet.has(target.id)) label.dataset.roomTargetMarker = '';
    label.textContent = nameOf(target.id);
    label.addEventListener('pointerenter', () => setHint(target.id));
    label.addEventListener('pointerleave', () => setHint());
    label.addEventListener('focus', () => setHint(target.id));
    label.addEventListener('blur', () => setHint());
    label.addEventListener('click', () => {
      if (free()) focusTarget(target.id, label);
    });
    targetLabelsRoot.append(label);
    labelSizes.observe(label);
    targetLabels.set(target.id, label);
  });
  const accent = getComputedStyle(root).getPropertyValue('--atelier-signal').trim();
  const pokes = createPokes(scene, accent);
  let highlightedTarget: TargetId | undefined;
  const targetMeshes = new Map<TargetId, THREE.Mesh[]>();
  const highlightOverlays: THREE.Mesh[] = [];
  const highlightMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accent),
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
    const top = Math.max(88, (header?.getBoundingClientRect().bottom ?? 0) - canvasRect.top + 24);
    const helpTop = help.getBoundingClientRect().top - canvasRect.top;
    const bottom = Math.min(canvasRect.height - 120, helpTop - 30);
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
      const underHud = screenY < top || screenY > bottom;
      label.hidden = !onScreen || underHud || labelVisibility.get(id) === false;
      if (label.hidden) return;
      label.toggleAttribute(
        'data-room-target-near',
        position.distanceToSquared(camera.position) < nearLabelDistance * nearLabelDistance
      );
      const margin = Math.min(canvasRect.width, (labelWidths.get(label) ?? 0) + 16) / 2;
      const screenX = THREE.MathUtils.clamp(
        ((projected.x + 1) / 2) * canvasRect.width,
        margin,
        canvasRect.width - margin
      );
      label.style.left = `${canvasRect.left - rootRect.left + screenX}px`;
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
      if (!isShown(intersection.object)) continue;
      const target = getRoomTarget(intersection.object);
      lastHitObject = intersection.object;
      if (target === 'namecard') void dressCards(room).catch(() => undefined);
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
    reticle.toggleAttribute(
      'data-target',
      enabled() && Boolean(target || pokes.find(lastHitObject))
    );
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
          : target && lifted.has(target)
            ? copy.lift
            : target === 'chair'
              ? root.hasAttribute('data-room-seated')
                ? copy.getUp
                : copy.sit
              : target === 'closet'
                ? controls.closet
                  ? copy.closetClose
                  : copy.closetOpen
                : target === 'balcony'
                  ? controls.balcony
                    ? copy.balconyClose
                    : copy.balconyOpen
                  : copy.look;
    hint.textContent = target ? `${nameOf(target)} · ${action}` : '';
    hint.hidden = !target;
  };

  const prepare = () => {
    const pending: THREE.BufferGeometry[] = [];
    const seen = new Set<THREE.BufferGeometry>();
    room.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh) || mesh.userData.scenery) return;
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
    labelSizes.disconnect();
    controlSizes.disconnect();
    targetLabelsRoot.replaceChildren();
    pokes.dispose();
    highlightMaterial.dispose();
  });

  return {
    nameOf,
    prepare,
    replace: (id: TargetId, mesh: THREE.Mesh) => targetMeshes.set(id, [mesh]),
    targetAt,
    targetFromPointer,
    floorPointFromPointer,
    setHint,
    glow(target?: TargetId) {
      highlightMaterial.opacity = target ? 0.42 : 0.095;
      setHighlightedTarget(target);
    },
    poke: (object = lastHitObject) => pokes.poke(object),
    get pokable() {
      return Boolean(pokes.find(lastHitObject));
    },
    updateTargetLabels,
    tick(delta: number) {
      if (!pokes.busy) return;
      pokes.tick(delta);
      renderer.shadowMap.needsUpdate = true;
      redraw();
    }
  };
};
