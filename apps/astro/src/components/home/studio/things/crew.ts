import * as THREE from 'three';

const turned = new THREE.Matrix4();
const step = new THREE.Matrix4();

export type Pose = {
  at: THREE.Vector3;
  yaw: number;
  squash?: number;
  lean?: number;
  flip?: number;
};

export const stageOf = (holder: THREE.Object3D): THREE.Group => {
  const { stage } = holder.userData as { stage?: THREE.Group };
  if (stage) return stage;
  const made = new THREE.Group();
  made.name = 'Stage';
  made.matrixAutoUpdate = false;
  made.add(...holder.children);
  holder.add(made);
  holder.userData.stage = made;
  return made;
};

export const atRest = <T>(holder: THREE.Object3D, measure: () => T): T => {
  const { stage } = holder.userData as { stage?: THREE.Group };
  if (!stage) return measure();
  const moved = stage.matrix.clone();
  stage.matrix.identity();
  holder.updateWorldMatrix(true, true);
  const found = measure();
  stage.matrix.copy(moved);
  stage.matrixWorldNeedsUpdate = true;
  return found;
};

export const member = (holder: THREE.Object3D) => {
  const stage = stageOf(holder);
  if (!holder.userData.home) holder.updateMatrix();
  const placed = ((holder.userData.home as THREE.Matrix4) ?? holder.matrix).clone();
  const back = placed.clone().invert();
  const home = new THREE.Vector3();
  const size = new THREE.Vector3();
  const way = new THREE.Quaternion();
  placed.decompose(home, way, size);
  const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(way);
  const yaw = Math.atan2(facing.x, facing.z);
  const tall = atRest(holder, () => {
    const box = new THREE.Box3().setFromObject(holder);
    const { y } = holder.getWorldScale(new THREE.Vector3());
    return box.isEmpty() ? size.y : ((box.max.y - box.min.y) / y) * size.y;
  });
  const settle = () => {
    stage.matrixWorldNeedsUpdate = true;
  };
  const shaped = (squash: number, lean: number) =>
    turned
      .makeRotationZ(lean)
      .multiply(step.makeScale(1 + (1 - squash) * 0.55, squash, 1 + (1 - squash) * 0.55));
  return {
    holder,
    home,
    yaw,
    tall,
    rest() {
      stage.matrix.identity();
      settle();
    },
    sway(squash: number, lean: number, turn = 0, lift = 0) {
      stage.matrix
        .makeTranslation(0, lift / size.y, 0)
        .multiply(step.makeRotationY(turn))
        .multiply(shaped(squash, lean));
      settle();
    },
    place({ at, yaw: heading, squash = 1, lean = 0, flip = 0 }: Pose) {
      const { matrix } = stage;
      matrix.makeTranslation(at).multiply(step.makeRotationY(heading));
      if (flip)
        matrix
          .multiply(step.makeTranslation(0, tall / 2, 0))
          .multiply(step.makeRotationX(flip))
          .multiply(step.makeTranslation(0, -tall / 2, 0));
      matrix.multiply(shaped(squash, lean)).multiply(step.makeScale(size.x, size.y, size.z));
      matrix.premultiply(back);
      settle();
    }
  };
};
export type Member = ReturnType<typeof member>;
