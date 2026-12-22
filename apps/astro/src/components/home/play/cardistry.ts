import * as THREE from 'three';
import { cardComponents, spreadCardComponents } from './card-geometry';
import { createFraming } from './framing';
import { button, coarse, materialList, meshesWithin, normalizeName, requireNode } from './stage';
import type { PlayContext, PlaySession } from './types';

const worldPose = (object: THREE.Object3D) => {
  object.updateWorldMatrix(true, false);
  return {
    position: object.getWorldPosition(new THREE.Vector3()),
    quaternion: object.getWorldQuaternion(new THREE.Quaternion()),
    scale: object.getWorldScale(new THREE.Vector3())
  };
};

type Card = {
  node: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  face: THREE.Material;
  back: THREE.Material;
  edge: THREE.Material;
  faceUp?: THREE.Quaternion;
  flip?: THREE.Quaternion;
  legacy?: boolean;
  faceHome: { tint: THREE.Color; color: THREE.Color; intensity: number } | null;
  backHome: { tint: THREE.Color; color: THREE.Color; intensity: number } | null;
};

const shuffled = <T>(source: T[]) => {
  const values = [...source];
  for (let index = values.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [values[index], values[other]] = [values[other], values[index]];
  }
  return values;
};

export const cardistry = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy;
  const spread = requireNode(room, 'Skill toy card spread');
  const spreadMeshes = meshesWithin(spread);
  const deckMeshes = meshesWithin(requireNode(room, 'Skill toy cardistry deck'));
  if (spreadMeshes.length !== 1 && spreadMeshes.length !== 3)
    throw new Error(
      `Expected one legacy card mesh or three card primitives, found ${spreadMeshes.length}`
    );
  const spreadVisible = spread.visible;
  const deckMaterials = deckMeshes.flatMap((mesh) => materialList(mesh.material));
  const spreadMaterials = spreadMeshes.flatMap((mesh) => materialList(mesh.material));
  const faceSource = spreadMaterials.find((material) =>
    normalizeName(material.name).startsWith('cardfacesuits')
  );
  const legacy = spreadMeshes.length === 1;
  const backSource = (legacy ? deckMaterials : spreadMaterials).find((material) =>
    normalizeName(material.name).startsWith(legacy ? 'cardbacknavy' : 'cardbackprint')
  );
  const edgeSource = legacy
    ? backSource
    : spreadMaterials.find((material) =>
        normalizeName(material.name).startsWith('cardedgeunprintedpaper')
      );
  if (!backSource || !faceSource || !edgeSource)
    throw new Error('Card spread face, back, and edge materials are incomplete');
  spread.updateWorldMatrix(true, true);
  const faceMatches = spreadMeshes.filter((mesh) =>
    materialList(mesh.material).some((material) => material === faceSource)
  );
  const backMatches = spreadMeshes.filter((mesh) =>
    materialList(mesh.material).some((material) => material === backSource)
  );
  const edgeMatches = spreadMeshes.filter((mesh) =>
    materialList(mesh.material).some((material) => material === edgeSource)
  );
  let geometries: THREE.BufferGeometry[];
  if (legacy) {
    geometries = cardComponents(spreadMeshes[0].geometry);
    const transform = spread.matrixWorld.clone().invert().multiply(spreadMeshes[0].matrixWorld);
    geometries.forEach((geometry) => {
      geometry.applyMatrix4(transform);
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    });
  } else {
    if (faceMatches.length !== 1 || backMatches.length !== 1 || edgeMatches.length !== 1)
      throw new Error('Card spread primitives must map to distinct face, back, and edge materials');
    geometries = spreadCardComponents(
      [
        { mesh: faceMatches[0], role: 0 },
        { mesh: backMatches[0], role: 1 },
        { mesh: edgeMatches[0], role: 2 }
      ],
      spread
    );
  }
  if (geometries.length !== 12) {
    geometries.forEach((geometry) => geometry.dispose());
    throw new Error(`Expected twelve separated cards, found ${geometries.length}`);
  }
  const spreadPose = worldPose(spread);
  const spreadBounds = new THREE.Box3().setFromObject(spread);
  const center = spreadBounds.getCenter(new THREE.Vector3());
  const right = new THREE.Vector3(1, 0, 0).transformDirection(spread.matrixWorld);
  const width = Math.max(
    ...geometries.map((geometry) => {
      const bounds = geometry.boundingBox!;
      let min = Infinity;
      let max = -Infinity;
      for (const x of [bounds.min.x, bounds.max.x]) {
        for (const y of [bounds.min.y, bounds.max.y]) {
          for (const z of [bounds.min.z, bounds.max.z]) {
            const projection = new THREE.Vector3(x, y, z)
              .applyMatrix4(spread.matrixWorld)
              .dot(right);
            min = Math.min(min, projection);
            max = Math.max(max, projection);
          }
        }
      }
      return max - min;
    })
  );
  const slotSpacing = Math.max(width * 1.16, 0.025);
  const slots = Array.from({ length: 3 }, (_, index) =>
    center.clone().addScaledVector(right, (index - 1) * slotSpacing)
  );
  const chosen = shuffled(geometries).slice(0, 3);
  geometries
    .filter((geometry) => !chosen.includes(geometry))
    .forEach((geometry) => geometry.dispose());
  scene.updateWorldMatrix(true, false);
  const sceneInverse = scene.matrixWorld.clone().invert();
  const cards: Card[] = chosen.map((geometry, index) => {
    const localCenter = geometry.boundingBox!.getCenter(new THREE.Vector3());
    geometry.translate(-localCenter.x, -localCenter.y, -localCenter.z);
    const face = faceSource.clone();
    const back = backSource.clone();
    const edge = edgeSource.clone();
    face.side = THREE.DoubleSide;
    back.side = THREE.DoubleSide;
    const node = new THREE.Mesh(geometry, legacy ? back : [face, back, edge]);
    const matrix = sceneInverse
      .clone()
      .multiply(new THREE.Matrix4().compose(slots[index], spreadPose.quaternion, spreadPose.scale));
    matrix.decompose(node.position, node.quaternion, node.scale);
    scene.add(node);
    const standardFace = face as THREE.MeshStandardMaterial;
    const standardBack = back as THREE.MeshStandardMaterial;
    return {
      node,
      geometry,
      face,
      back,
      edge,
      faceUp: node.quaternion.clone(),
      flip: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI),
      legacy,
      faceHome: standardFace.isMeshStandardMaterial
        ? {
            tint: standardFace.color.clone(),
            color: standardFace.emissive.clone(),
            intensity: standardFace.emissiveIntensity
          }
        : null,
      backHome: standardBack.isMeshStandardMaterial
        ? {
            tint: standardBack.color.clone(),
            color: standardBack.emissive.clone(),
            intensity: standardBack.emissiveIntensity
          }
        : null
    };
  });
  spread.visible = false;
  const accentValue = getComputedStyle(stats).getPropertyValue('--atelier-accent').trim();
  const accent = accentValue ? new THREE.Color(accentValue) : null;
  let target = cards[Math.floor(Math.random() * cards.length)];
  let selected = -1;
  let state: 'watch' | 'shuffling' | 'guess' | 'result' = 'watch';
  let result = '';
  let steps: [number, number][] = [];
  let step = 0;
  let progress = 0;
  let activeSwap:
    | {
        left: Card;
        right: Card;
        leftStart: THREE.Vector3;
        rightStart: THREE.Vector3;
        leftRotation: THREE.Quaternion;
        rightRotation: THREE.Quaternion;
      }
    | undefined;
  const setFace = (card: Card, faceUp: boolean) => {
    if (card.legacy) card.node.material = faceUp ? card.face : card.back;
    else
      card.node.quaternion
        .copy(card.faceUp!)
        .multiply(faceUp ? new THREE.Quaternion() : card.flip!);
  };
  const setEmissive = (
    material: THREE.Material,
    home: Card['faceHome'],
    color: THREE.Color | null
  ) => {
    const standard = material as THREE.MeshStandardMaterial;
    if (!standard.isMeshStandardMaterial || !home) return;
    standard.color.copy(color ?? home.tint);
    standard.emissive.copy(color ?? home.color);
    standard.emissiveIntensity = color ? 0.3 : home.intensity;
  };
  const clearHighlights = () => {
    cards.forEach((card) => {
      setEmissive(card.face, card.faceHome, null);
      setEmissive(card.back, card.backHome, null);
    });
  };
  const highlightTarget = () => {
    if (accent) setEmissive(target.face, target.faceHome, accent);
  };
  const select = (index: number) => {
    if (index < 0 || index > 2) return;
    selected = index;
    cards.forEach((card, cardIndex) =>
      setEmissive(card.back, card.backHome, cardIndex === selected ? accent : null)
    );
  };
  const render = () => {
    if (result) stats.textContent = result;
    else if (state === 'guess') stats.textContent = copy.cardistry.find;
    else if (state === 'shuffling') stats.textContent = copy.cardistry.shuffle;
    else stats.textContent = copy.cardistry.find;
  };
  const reveal = () => {
    if (state !== 'guess' || selected < 0) return;
    cards.forEach((card) => setFace(card, true));
    result = cards[selected] === target ? copy.cardistry.win : copy.cardistry.miss;
    state = 'result';
    clearHighlights();
    highlightTarget();
    render();
  };
  const nextRound = () => {
    if (state !== 'result') return;
    target = cards[Math.floor(Math.random() * cards.length)];
    selected = -1;
    result = '';
    clearHighlights();
    cards.forEach((card) => setFace(card, true));
    highlightTarget();
    state = 'watch';
    render();
  };
  const shuffle = () => {
    if (state === 'result') {
      nextRound();
      return;
    }
    if (state !== 'watch') return;
    selected = -1;
    result = '';
    clearHighlights();
    cards.forEach((card) => setFace(card, false));
    steps = Array.from({ length: 9 }, () => {
      const left = Math.floor(Math.random() * 3);
      let rightIndex = Math.floor(Math.random() * 2);
      if (rightIndex >= left) rightIndex += 1;
      return [left, rightIndex];
    });
    step = 0;
    progress = 0;
    activeSwap = undefined;
    state = 'shuffling';
    render();
  };
  const beginSwap = () => {
    if (step >= steps.length) {
      state = 'guess';
      cards.forEach((card) => setFace(card, false));
      render();
      return;
    }
    const [leftIndex, rightIndex] = steps[step];
    activeSwap = {
      left: cards[leftIndex],
      right: cards[rightIndex],
      leftStart: cards[leftIndex].node.position.clone(),
      rightStart: cards[rightIndex].node.position.clone(),
      leftRotation: cards[leftIndex].node.quaternion.clone(),
      rightRotation: cards[rightIndex].node.quaternion.clone()
    };
    progress = 0;
  };
  const shuffleButton = button(copy.cardistry.shuffle, shuffle);
  const revealButton = button(copy.cardistry.reveal, reveal);
  controls.append(shuffleButton, revealButton);
  cards.forEach((card) => setFace(card, true));
  highlightTarget();
  render();
  const raycaster = new THREE.Raycaster();
  const framing = createFraming(context, {
    center: center.clone(),
    direction: new THREE.Vector3(-0.3, -0.72, -0.62),
    width: 0.32,
    height: 0.24,
    distance: 0.8
  });
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'pointer',
    intro: coarse() ? copy.cardistry.touchIntro : copy.cardistry.intro,
    update: (dt) => {
      framing.tick(dt);
      if (state !== 'shuffling') return;
      if (!activeSwap) beginSwap();
      if (!activeSwap) return;
      progress = Math.min(1, progress + dt / 0.24);
      const eased = progress * progress * (3 - 2 * progress);
      const arc = Math.sin(progress * Math.PI) * Math.min(0.11, width * 0.55);
      activeSwap.left.node.position
        .copy(activeSwap.leftStart)
        .lerp(activeSwap.rightStart, eased)
        .add(new THREE.Vector3(0, arc, 0));
      activeSwap.right.node.position
        .copy(activeSwap.rightStart)
        .lerp(activeSwap.leftStart, eased)
        .add(new THREE.Vector3(0, arc * 0.5, 0));
      const turn = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        Math.PI * progress
      );
      activeSwap.left.node.quaternion.copy(activeSwap.leftRotation).multiply(turn);
      activeSwap.right.node.quaternion.copy(activeSwap.rightRotation).multiply(turn);
      if (progress < 1) return;
      activeSwap.left.node.position.copy(activeSwap.rightStart);
      activeSwap.right.node.position.copy(activeSwap.leftStart);
      activeSwap.left.node.quaternion.copy(activeSwap.leftRotation);
      activeSwap.right.node.quaternion.copy(activeSwap.rightRotation);
      const [leftIndex, rightIndex] = steps[step];
      [cards[leftIndex], cards[rightIndex]] = [cards[rightIndex], cards[leftIndex]];
      activeSwap = undefined;
      step += 1;
      if (step >= steps.length) {
        state = 'guess';
        cards.forEach((card) => setFace(card, false));
        render();
      }
    },
    pointerDown: (ndc) => {
      if (state !== 'guess') return;
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(
        cards.map((card) => card.node),
        false
      )[0];
      if (!hit) return;
      select(cards.findIndex((card) => card.node === hit.object));
      render();
    },
    pointerMove: () => {},
    pointerUp: () => {},
    keyDown: (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return false;
      if (event.key === ' ') {
        if (event.repeat) return true;
        if (state === 'result') nextRound();
        else if (state === 'watch') shuffle();
        else if (state === 'guess') reveal();
        return true;
      }
      if (/^[1-3]$/.test(event.key) && state === 'guess') {
        select(Number(event.key) - 1);
        return true;
      }
      if (event.key === 'Enter' && state === 'guess') {
        if (event.repeat) return true;
        reveal();
        return true;
      }
      return false;
    },
    keyUp: (event) => event.key === ' ',
    dispose: () => {
      framing.dispose();
      cards.forEach((card) => {
        card.node.removeFromParent();
        card.geometry.dispose();
        card.face.dispose();
        card.back.dispose();
        card.edge.dispose();
      });
      spread.visible = spreadVisible;
    }
  };
};
