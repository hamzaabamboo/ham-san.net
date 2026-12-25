import * as THREE from 'three';
import { unify } from '../studio/unify';
import plan from '../../../assets/room/dog.json';
import { createPlushBody, rotate, type Quat, type Vec } from './plush-body';
import { cutPlush, dressPlush } from './plush-coat';
import { block, floorAt, mound, wall, type Collider } from './plush-solids';
import { findNode } from './stage';
import { atRest } from '../studio/things/crew';

const size = 0.24;
const seat = 'Item plush-striped-dog';
const awake = 0.006;
const homeward = 0.95;

const boxes = [
  'Low table top',
  'Library',
  'Foam roller',
  'Camera shelf',
  'Ticket box',
  'Item chair'
];
const mounds = ['Item beanbag', 'Floor cushion', 'Item plush-white-round', 'Item plush-chick'];
const legs = 0.055;

const solids = (room: THREE.Object3D): Collider[] => {
  const boxOf = (name: string) => {
    const node = findNode(room, name);
    return node ? [atRest(node, () => new THREE.Box3().setFromObject(node))] : [];
  };
  const vec = (point: THREE.Vector3) => point.toArray() as Vec;
  const table = boxOf('Low table').flatMap(({ min, max }) =>
    [min.x, max.x - legs].flatMap((x) =>
      [min.z, max.z - legs].map((z) => block([x, 0, z], [x + legs, max.y - 0.02, z + legs]))
    )
  );
  return [
    floorAt(0),
    wall([1, 0, 0], -1.02),
    wall([-1, 0, 0], -3.2),
    wall([0, 0, 1], -1.86),
    wall([0, 0, -1], -1.7),
    wall([0, -1, 0], -2.3),
    ...table,
    block([0.48, 0, -1.83], [1.11, 1.3, -1.45]),
    ...boxes.flatMap(boxOf).map(({ min, max }) => block(vec(min), vec(max))),
    ...mounds.flatMap(boxOf).map((box) => {
      const middle = box.getCenter(new THREE.Vector3());
      const half = box.getSize(new THREE.Vector3());
      const low = new THREE.Vector3(middle.x, box.min.y, middle.z);
      return mound(vec(low), [half.x * 0.47, half.y * 0.96, half.z * 0.47]);
    })
  ];
};

const build = async (room: THREE.Object3D) => {
  const cut = await cutPlush('dog.bin');
  const holder = findNode(room, seat);
  if (!holder) throw new Error('The dog has no place to sit');
  const body = createPlushBody(plan, size);
  const coat = await dressPlush(cut, body, size);
  room.updateWorldMatrix(true, true);
  const turn = holder.quaternion.toArray() as Quat;
  const heart = rotate(turn, 0, ...body.heart);
  const at = holder.position.toArray().map((value, k) => value + heart[k]) as Vec;
  const home = { at, turn };
  const { mesh } = coat;
  mesh.name = 'Dog';
  mesh.userData.roomTarget = 'dog';
  let moved: ((at: Vec) => void) | undefined;
  const rest = () => {
    moved?.(body.middle);
    mesh.geometry.computeBoundingSphere();
    mesh.geometry.computeBoundingBox();
  };
  body.place(home.at, home.turn);
  coat.drape();
  rest();
  unify(mesh);
  room.add(mesh);
  holder.visible = false;
  let quiet = 0;
  let keeper = 0;
  let colliders: Collider[] | undefined;
  return {
    body,
    coat,
    home,
    rest,
    onMove(tell: (at: Vec) => void) {
      moved = tell;
    },
    get asleep() {
      return quiet > 0.6;
    },
    wake() {
      quiet = 0;
    },
    claim() {
      const mine = ++keeper;
      return () => mine === keeper;
    },
    fall(delta: number) {
      colliders ??= solids(room);
      body.step(delta, 9.81, colliders);
      quiet = body.pace < awake ? quiet + delta : 0;
      coat.drape();
    },
    goHome() {
      const start = body.middle;
      const from = new THREE.Quaternion().fromArray(body.turns, 0);
      const to = new THREE.Quaternion().fromArray(home.turn);
      let t = 0;
      return (delta: number) => {
        t = Math.min(1, t + delta / homeward);
        const eased = THREE.MathUtils.smootherstep(t, 0, 1);
        const spot = start.map((value, k) => value + (home.at[k] - value) * eased) as Vec;
        spot[1] += Math.sin(Math.PI * eased) * 0.18;
        const way = from.clone().slerp(to, eased).toArray() as Quat;
        body.hold({ at: spot, turn: way, pull: 0.6 });
        body.step(delta, 3 * (1 - t), []);
        if (t === 1) {
          body.hold();
          body.place(home.at, home.turn);
        }
        coat.drape();
        return t < 1;
      };
    }
  };
};
export type Kennel = Awaited<ReturnType<typeof build>>;

const kennels = new WeakMap<THREE.Object3D, Kennel>();
const building = new WeakMap<THREE.Object3D, Promise<Kennel>>();
export const kennelOf = (room: THREE.Object3D) => kennels.get(room);
export const openKennel = (room: THREE.Object3D) => {
  const started =
    building.get(room) ??
    build(room).then((kennel) => {
      kennels.set(room, kennel);
      return kennel;
    });
  building.set(room, started);
  started.catch(() => building.delete(room));
  return started;
};
