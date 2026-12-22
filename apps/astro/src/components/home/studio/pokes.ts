import * as THREE from 'three';
import { playNotes, playTone } from '../play/tone';

type Kind = 'pat' | 'squash' | 'hop' | 'buzz' | 'chime' | 'spin';
type Poke = {
  object: THREE.Object3D;
  kind: Kind;
  t: number;
  base: THREE.Matrix4;
  automatic: boolean;
  pivot: THREE.Vector3;
  lift: number;
};

const kinds: Record<string, Kind> = {
  'Floor cushion': 'squash',
  'Striped bag': 'squash',
  'Item beanbag': 'squash',
  'Foam roller': 'hop',
  'Massage ball': 'hop',
  'Reed diffuser': 'hop',
  'Game console': 'hop',
  Projector: 'hop',
  Tripod: 'hop',
  'Pen cup': 'hop',
  Headphones: 'hop',
  'Label printer': 'hop',
  'Water bottle': 'hop',
  'Jump rope': 'hop',
  'Folding fan': 'hop',
  'Massage gun': 'buzz',
  'Item chair': 'spin',
  'Item lucky-cat': 'chime'
};
const lengths: Record<Kind, number> = {
  pat: 0.55,
  squash: 0.6,
  hop: 0.5,
  buzz: 0.75,
  chime: 1.5,
  spin: 1.3
};
const heartLife = 1.1;

const sounds: Record<Kind, (size: number) => void> = {
  pat: () => playTone(520, 0.25, 0.08, 0, 340),
  squash: () => playTone(190, 0.22, 0.12, 0, 90),
  hop: (size) => {
    const pitch = THREE.MathUtils.clamp(150 / Math.max(0.08, size), 220, 1300);
    playTone(pitch, 0.05, 0.08, 0, pitch * 0.7);
    playTone(pitch * 0.8, 0.07, 0.1, 0.3, pitch * 0.5);
  },
  buzz: () => playTone(74, 0.7, 0.16, 0, 68),
  chime: () => playNotes([1568, 2093], 0.14, 0.05),
  spin: () => playTone(240, 0.5, 0.05, 0, 130)
};

const drawHeart = (color: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(32, 54);
    context.bezierCurveTo(4, 34, 8, 8, 32, 20);
    context.bezierCurveTo(56, 8, 60, 34, 32, 54);
    context.fill();
  }
  return new THREE.CanvasTexture(canvas);
};

const pose = ({ kind, t, lift }: Poke, shift: THREE.Matrix4) => {
  const p = Math.min(1, t / lengths[kind]);
  const { smootherstep } = THREE.MathUtils;
  if (kind === 'pat' || kind === 'squash') {
    const squash = Math.sin(p * Math.PI * 2) * (1 - p) * 0.22;
    return shift.makeScale(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
  }
  if (kind === 'hop') {
    const high =
      p < 0.66 ? Math.sin((p / 0.66) * Math.PI) : Math.sin(((p - 0.66) / 0.34) * Math.PI) * 0.2;
    return shift
      .makeRotationZ(Math.sin(p * Math.PI * 2) * 0.09 * (1 - p))
      .setPosition(0, high * lift, 0);
  }
  if (kind === 'buzz')
    return shift.makeTranslation(
      Math.sin(t * 260) * 0.0016 * (1 - p),
      0,
      Math.sin(t * 310) * 0.001
    );
  if (kind === 'chime') return shift.makeRotationZ(Math.sin(t * 9) * 0.2 * Math.exp(-t * 2.4));
  return shift.makeRotationY(Math.PI * 2 * smootherstep(p, 0, 1));
};

export const createPokes = (scene: THREE.Scene, accent: string) => {
  const active: Poke[] = [];
  const hearts: { sprite: THREE.Sprite; t: number; velocity: THREE.Vector3 }[] = [];
  const heart = drawHeart(accent);
  const shift = new THREE.Matrix4();
  const home = new THREE.Matrix4();

  const find = (from: THREE.Object3D | null) => {
    for (let object = from; object; object = object.parent) {
      if (object.userData.roomTarget === 'nesoberi') return { object, kind: 'pat' as const };
      const kind = kinds[object.name];
      if (kind) return { object, kind };
    }
  };

  const sendHearts = (bounds: THREE.Box3) => {
    const middle = bounds.getCenter(new THREE.Vector3());
    for (let index = 0; index < 3; index += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: heart, transparent: true, depthWrite: false })
      );
      sprite.scale.setScalar(0.06);
      sprite.position.set(middle.x + (index - 1) * 0.05, bounds.max.y + 0.02, middle.z);
      sprite.visible = index === 0;
      scene.add(sprite);
      const velocity = new THREE.Vector3((index - 1) * 0.04, 0.22, 0);
      hearts.push({ sprite, t: -index * 0.12, velocity });
    }
  };

  const drift = (delta: number) => {
    for (let index = hearts.length - 1; index >= 0; index -= 1) {
      const item = hearts[index];
      item.t += delta;
      if (item.t < 0) continue;
      item.sprite.visible = true;
      item.sprite.position.addScaledVector(item.velocity, delta);
      item.sprite.material.opacity = Math.max(0, 1 - item.t / heartLife);
      if (item.t < heartLife) continue;
      item.sprite.removeFromParent();
      item.sprite.material.dispose();
      hearts.splice(index, 1);
    }
  };

  return {
    find,
    get busy() {
      return active.length + hearts.length > 0;
    },
    poke(from: THREE.Object3D | null) {
      const found = find(from);
      if (!found || active.some(({ object }) => object === found.object)) return Boolean(found);
      const { object, kind } = found;
      const bounds = new THREE.Box3().setFromObject(object);
      const size = bounds.getSize(new THREE.Vector3());
      const pivot = bounds.getCenter(new THREE.Vector3()).setY(bounds.min.y);
      object.parent?.worldToLocal(pivot);
      object.updateMatrix();
      active.push({
        object,
        kind,
        t: 0,
        base: object.matrix.clone(),
        automatic: object.matrixAutoUpdate,
        pivot,
        lift: THREE.MathUtils.clamp(size.y * 0.3, 0.012, 0.06)
      });
      object.matrixAutoUpdate = false;
      sounds[kind](size.y);
      if (kind === 'pat') sendHearts(bounds);
      return true;
    },
    tick(delta: number) {
      drift(delta);
      for (let index = active.length - 1; index >= 0; index -= 1) {
        const item = active[index];
        const { object, base, pivot } = item;
        item.t += delta;
        const done = item.t >= lengths[item.kind];
        if (done) object.matrix.copy(base);
        else
          object.matrix
            .makeTranslation(pivot)
            .multiply(pose(item, shift))
            .multiply(home.makeTranslation(-pivot.x, -pivot.y, -pivot.z))
            .multiply(base);
        object.matrixWorldNeedsUpdate = true;
        if (!done) continue;
        object.matrixAutoUpdate = item.automatic;
        active.splice(index, 1);
      }
    },
    dispose: () => heart.dispose()
  };
};
