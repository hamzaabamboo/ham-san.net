import * as THREE from 'three';
import { unify } from '../unify';
import { clamp, degToRad, lerp, smootherstep, steady, type Card } from './paper';

type Held = { card: Card; mesh: THREE.Mesh; t: number; open: boolean };

export const hands = (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
  const held: Held[] = [];
  const paper = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.8 });
  const block = new THREE.BoxGeometry(1, 1, 1);
  const from = {
    at: new THREE.Vector3(),
    turn: new THREE.Quaternion(),
    size: new THREE.Vector3()
  };
  const to = new THREE.Vector3();
  const facing = new THREE.Quaternion();
  const tilt = new THREE.Quaternion();
  const angle = new THREE.Euler();
  const pose = new THREE.Matrix4();
  const release = (item: Held) => {
    item.card.hide(false);
    item.mesh.removeFromParent();
    item.card.map.dispose();
    (item.mesh.material as THREE.Material[])[4].dispose();
    held.splice(held.indexOf(item), 1);
  };
  const drop = () => held.forEach((item) => (item.open = false));
  return {
    drop,
    get open() {
      return held.find(({ open }) => open)?.card;
    },
    lift(card: Card) {
      drop();
      const again = held.find((item) => item.card.key === card.key);
      if (again) {
        card.map.dispose();
        again.open = true;
        return;
      }
      card.hide(true);
      const mesh = new THREE.Mesh(block, [paper, paper, paper, paper, steady(card.map), paper]);
      unify(mesh);
      scene.add(mesh);
      held.push({ card, mesh, t: 0, open: true });
    },
    touches: (ray: THREE.Raycaster) =>
      held.some(({ mesh, open }) => open && ray.intersectObject(mesh, false).length > 0),
    update(delta: number, lean: THREE.Vector2, reduced: boolean) {
      let moved = false;
      for (const item of [...held]) {
        const { card, mesh, open } = item;
        item.t =
          reduced || (!open && card.canReturn?.() === false)
            ? Number(open)
            : clamp(item.t + (open ? delta / 0.55 : -delta / 0.4), 0, 1);
        if (!open && item.t === 0) {
          release(item);
          moved = true;
          continue;
        }
        const t = smootherstep(item.t, 0, 1);
        card.from.decompose(from.at, from.turn, from.size);
        const depth = Math.min(1.1, camera.near * 12);
        const tall = 2 * depth * Math.tan(degToRad(camera.fov / 2));
        const wide = tall * camera.aspect * (camera.aspect > 1.05 ? 0.62 : 0.88);
        const h = Math.min(tall * 0.8, (wide * card.height) / card.width);
        const { offsetX = 0, offsetY = 0, fullHeight = 1 } = camera.view ?? {};
        to.set((offsetX / fullHeight) * tall, (-offsetY / fullHeight) * tall, -depth).applyMatrix4(
          camera.matrixWorld
        );
        facing
          .copy(camera.quaternion)
          .multiply(tilt.setFromEuler(angle.set(lean.y * 0.32, lean.x * 0.42, 0)));
        mesh.position.lerpVectors(from.at, to, t);
        mesh.position.y += Math.sin(Math.PI * t) * 0.12;
        mesh.quaternion.slerpQuaternions(from.turn, facing, t);
        mesh.scale.set(
          lerp(from.size.x, (h * card.width) / card.height, t),
          lerp(from.size.y, h, t),
          Math.max(0.001, card.thick * (t * 0.6 + 0.4) * h * 2.4)
        );
        if (
          !reduced ||
          !mesh.matrix.equals(pose.compose(mesh.position, mesh.quaternion, mesh.scale))
        )
          moved = true;
      }
      return moved;
    },
    dispose() {
      [...held].forEach(release);
      paper.dispose();
      block.dispose();
    }
  };
};
