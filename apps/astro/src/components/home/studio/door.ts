import * as THREE from 'three';

export const doorName = 'Balcony door';
const travel = -0.995;
const passable = 0.6;

type DoorState = { open?: boolean; amount?: number };

export const balconyDoor = (room: THREE.Object3D) => {
  let leaf: THREE.Object3D | undefined;
  const state = (): DoorState => (leaf ??= room.getObjectByName(doorName))?.userData ?? {};
  return {
    get open() {
      return Boolean(state().open);
    },
    get amount() {
      return state().amount ?? 0;
    },
    get passable() {
      return (state().amount ?? 0) > passable;
    },
    toggle() {
      const now = state();
      now.open = !now.open;
    }
  };
};

export const slideDoor = (room: THREE.Object3D) => {
  const leaf = room.getObjectByName(doorName)!;
  const state = leaf.userData as Required<DoorState>;
  Object.assign(state, { open: false, amount: 0 });
  let last = 0;
  let stale = false;
  const pane = leaf.children.find(
    (child) => child instanceof THREE.Mesh && (child.material as THREE.Material).transparent
  )!;
  pane.onBeforeRender = (renderer) => {
    if (stale) renderer.shadowMap.needsUpdate = true;
    stale = false;
  };
  return (still: boolean) => {
    const now = performance.now();
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    const goal = Number(state.open);
    if (state.amount === goal) return;
    const next = still ? goal : THREE.MathUtils.damp(state.amount, goal, 4.6, delta);
    state.amount = Math.abs(next - goal) < 0.002 ? goal : next;
    leaf.position.x = travel * state.amount;
    stale = true;
  };
};
