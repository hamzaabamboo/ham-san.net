import * as THREE from 'three';

export const normalizeName = (name: string) => name.replace(/[ _]/g, '').toLowerCase();

export const findNode = (root: THREE.Object3D, name: string) => {
  const wanted = normalizeName(name);
  let found: THREE.Object3D | undefined;
  root.traverse((object) => {
    if (!found && normalizeName(object.name) === wanted) found = object;
  });
  return found;
};

export const requireNode = (root: THREE.Object3D, name: string) => {
  const found = findNode(root, name);
  if (!found) throw new Error(`Missing room play asset: ${name}`);
  return found;
};

export const meshesWithin = (node: THREE.Object3D) => {
  const meshes: THREE.Mesh[] = [];
  node.traverse((object) => {
    if (object instanceof THREE.Mesh) meshes.push(object);
  });
  return meshes;
};

export const materialList = (material: THREE.Material | THREE.Material[]) =>
  Array.isArray(material) ? material : [material];

export type TransformHome = {
  parent: THREE.Object3D | null;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: THREE.Vector3;
  matrix: THREE.Matrix4;
  matrixAutoUpdate: boolean;
  visible: boolean;
};

export const captureHome = (object: THREE.Object3D): TransformHome => ({
  parent: object.parent,
  position: object.position.clone(),
  quaternion: object.quaternion.clone(),
  scale: object.scale.clone(),
  matrix: object.matrix.clone(),
  matrixAutoUpdate: object.matrixAutoUpdate,
  visible: object.visible
});

export const restoreHome = (object: THREE.Object3D, home: TransformHome) => {
  if (home.parent) home.parent.add(object);
  else object.removeFromParent();
  object.position.copy(home.position);
  object.quaternion.copy(home.quaternion);
  object.scale.copy(home.scale);
  object.matrixAutoUpdate = home.matrixAutoUpdate;
  object.matrix.copy(home.matrix);
  object.matrixWorldNeedsUpdate = true;
  object.visible = home.visible;
};

export const borrow = (scene: THREE.Object3D, objects: THREE.Object3D[]) => {
  const homes = objects.map(captureHome);
  const casting = objects.flatMap(meshesWithin).filter((mesh) => mesh.castShadow);
  casting.forEach((mesh) => (mesh.castShadow = false));
  objects.forEach((object) => scene.attach(object));
  return () => {
    objects.forEach((object, index) => restoreHome(object, homes[index]));
    casting.forEach((mesh) => (mesh.castShadow = true));
  };
};

export const button = (label: string, onClick: () => void) => {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'room-play-button';
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

export const toggle = (label: string, on: boolean, change: (on: boolean) => void) => {
  const node = button(label, () => set(node.getAttribute('aria-pressed') !== 'true'));
  const set = (value: boolean) => {
    node.setAttribute('aria-pressed', String(value));
    change(value);
  };
  node.setAttribute('aria-pressed', String(on));
  return node;
};

export const say = (node: HTMLElement, text: string) => {
  if (node.textContent !== text) node.textContent = text;
};

export const roomRoot = (node: HTMLElement) =>
  node.closest<HTMLElement>('[data-room-home]') ?? document.body;

export const token = (node: HTMLElement, name: string) =>
  new THREE.Color(getComputedStyle(node).getPropertyValue(name).trim() || 'orange');

export const coarse = () => window.matchMedia('(pointer: coarse)').matches;

export const calm = (node: HTMLElement) => {
  const chosen = roomRoot(node).dataset.roomMotion;
  return chosen ? chosen === 'off' : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const chord = (event: KeyboardEvent) => event.metaKey || event.ctrlKey || event.altKey;
