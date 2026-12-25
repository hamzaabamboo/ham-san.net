import * as THREE from 'three';
import type { Compile } from './fit-out';
import type { World } from './world';

const { lerp, smootherstep } = THREE.MathUtils;
const [left, right, back, front, tall] = [-1.8, 3.29, -1.92, 1.86, 2.36];
const deskWall = new Set([
  'Air conditioner',
  'Handwritten notes',
  'Certificates and hanging poster',
  'Folding fan',
  'Orange pouch',
  'Things by the desk'
]);
const shelfWall = new Set([
  'Library',
  'Yellow torii',
  'Blue torii',
  'Noodle cup',
  'Mug',
  'Ring fan',
  'Round tin',
  'Reed diffuser',
  'Item lucky-cat',
  'Item plush-twintail',
  'Itabag',
  'Penlight halos',
  'Note shelf'
]);
const standing = new Set(['Taiko plush']);
const onDartRack = ({ name }: THREE.Object3D, { x, z }: THREE.Vector3) =>
  /^(Darts?\b|Dartboard|Juggling|Clear plush pouches|Pointed hat|Kendama tub|Spare kendama)/.test(
    name
  ) ||
  (name.startsWith('Item ') && z < -1.4 && x > 0.45 && x < 1.15);
export type Wall = 'desk' | 'shelf' | 'window' | 'door';

type Hung = {
  object: THREE.Object3D;
  side: Wall;
  at: THREE.Vector3;
  size: THREE.Vector3;
  pivot: THREE.Vector3;
};

export const createDiorama = async (
  world: World,
  renderer: THREE.WebGLRenderer,
  compile: Compile
) => {
  const { scene, room } = world;
  const hidden = new Set<THREE.Object3D>();
  let shown: Map<THREE.Object3D, boolean> | undefined;
  let before = '';
  const hide = (object: THREE.Object3D) => {
    if (hidden.has(object)) return;
    hidden.add(object);
    if (!shown) return;
    shown.set(object, object.visible);
    object.visible = false;
  };
  const hideBackdrop = (part: THREE.Object3D) =>
    part.traverse((object) => {
      if (object.name === 'Penlight halos') return;
      const drawn = object instanceof THREE.Mesh && !Array.isArray(object.material);
      if (
        object instanceof THREE.Points ||
        (drawn &&
          object.material instanceof THREE.ShaderMaterial &&
          !['key', 'steady'].includes(object.material.name) &&
          !object.layers.isEnabled(1))
      )
        hide(object);
    });

  const hung: Hung[] = [];
  const known = new Set<THREE.Object3D>();
  const box = new THREE.Box3();
  const hang = (object: THREE.Object3D, door = false) => {
    if (known.has(object) || hidden.has(object) || standing.has(object.name)) return;
    known.add(object);
    box.setFromObject(object);
    const centre = box.getCenter(new THREE.Vector3());
    const side = door
      ? 'door'
      : deskWall.has(object.name)
        ? 'desk'
        : object.name === 'Tapestry' || onDartRack(object, centre)
          ? 'window'
          : shelfWall.has(object.name) || centre.x > 2.85
            ? 'shelf'
            : undefined;
    if (!side) return;
    hung.push({
      object,
      side,
      at: object.position.clone(),
      size: object.scale.clone(),
      pivot: new THREE.Vector3(centre.x, box.min.y, centre.z)
    });
  };
  const sheets: { object: THREE.Object3D; side: Wall; y: number; tall: number }[] = [];
  const fold = (object: THREE.Object3D | undefined, side: Wall) => {
    if (object) sheets.push({ object, side, y: object.position.y, tall: object.scale.y });
  };
  const adopt = (part: THREE.Object3D) => {
    if (part.userData.unseen) return hide(part);
    const shell = part.getObjectByName('Room');
    shell?.children
      .filter(({ name }) => !['Floor', 'Window wall', 'Entry'].includes(name))
      .forEach(hide);
    hideBackdrop(part);
    fold(part.getObjectByName('Window wall'), 'window');
    fold(part.getObjectByName('Entry'), 'door');
    const mat = part.getObjectByName('Throw mat');
    if (mat) part.attach(mat);
    for (const child of [...part.children]) {
      if (child === shell || hidden.has(child)) continue;
      if (child instanceof THREE.Mesh && !child.name) fold(child, 'window');
      else if (child.name === 'Wall prints')
        child.children.forEach((print, index) => {
          if (!index) deskWall.add(print.name);
          hang(print, Boolean(index));
        });
      else hang(child);
    }
    before = '';
  };
  const gather = () =>
    room.children
      .filter(({ name }) => /^Item |^Note shelf$/.test(name))
      .forEach((child) => hang(child));

  const stand = new THREE.Group();
  stand.name = 'Diorama';
  const plaster = new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.92 });
  const lip = new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.7 });
  const block = new THREE.BoxGeometry(1, 1, 1);
  const solid = (material: THREE.Material) => {
    const mesh = new THREE.Mesh(block, material);
    mesh.castShadow = mesh.receiveShadow = true;
    stand.add(mesh);
    return mesh;
  };
  const fill = (mesh: THREE.Mesh, [x0, x1, y0, y1, z0, z1]: number[]) => {
    mesh.visible = y1 - y0 > 0.002;
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.scale.set(x1 - x0, Math.max(0.001, y1 - y0), z1 - z0);
  };
  const [slab, desk, shelf, door] = [solid(lip), solid(plaster), solid(plaster), solid(plaster)];
  await compile(stand, scene);
  stand.visible = false;
  scene.children.filter((child) => child !== room).forEach(hideBackdrop);
  scene.add(stand);

  const key = scene.children.find(
    (o): o is THREE.DirectionalLight => o instanceof THREE.DirectionalLight
  )!;
  const lamps = scene.children.filter((o): o is THREE.PointLight => o instanceof THREE.PointLight);
  const others = scene.children.filter(
    (o): o is THREE.Light =>
      o instanceof THREE.Light && o !== key && !(o instanceof THREE.PointLight)
  );
  const reach = key.shadow.camera;
  const narrow = {
    left: reach.left,
    right: reach.right,
    bottom: reach.bottom,
    top: reach.top,
    far: reach.far
  };
  let backdrop: THREE.Scene['background'] = null;
  let levels = { key: 0, lamps: [0], others: [0], air: 0 };

  const aimShadow = (area: typeof narrow) => {
    Object.assign(reach, area);
    reach.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };

  const model = {
    adopt,
    get on() {
      return Boolean(shown);
    },
    show(on: boolean) {
      if (on === Boolean(shown)) return;
      stand.visible = on;
      before = '';
      if (on) {
        shown = new Map([...hidden].map((object) => [object, object.visible]));
        hidden.forEach((object) => (object.visible = false));
        backdrop = scene.background;
        scene.background = null;
        levels = {
          key: key.intensity,
          lamps: lamps.map(({ intensity }) => intensity),
          others: others.map(({ intensity }) => intensity),
          air: scene.environmentIntensity
        };
        aimShadow({ left: -5.2, right: 5.2, bottom: -4.4, top: 4.4, far: 18 });
        return;
      }
      shown?.forEach((visible, object) => (object.visible = visible));
      shown = undefined;
      scene.background = backdrop;
      key.intensity = levels.key;
      scene.environmentIntensity = levels.air;
      lamps.forEach((lamp, index) => (lamp.intensity = levels.lamps[index]));
      others.forEach((light, index) => (light.intensity = levels.others[index]));
      hung.forEach(({ object, at, size }) => {
        object.visible = true;
        object.position.copy(at);
        object.scale.copy(size);
      });
      sheets.forEach(({ object, y, tall }) => {
        object.visible = true;
        object.position.y = y;
        object.scale.y = tall;
      });
      aimShadow(narrow);
    },
    turn(yaw: number, hush = 0) {
      if (!shown) return;
      if (!world.arriving) gather();
      const wall: Record<Wall, number> = {
        desk: smootherstep(Math.sin(yaw), -0.12, 0.34),
        shelf: smootherstep(-Math.sin(yaw), -0.12, 0.34),
        window: smootherstep(Math.cos(yaw), -0.12, 0.34),
        door: smootherstep(-Math.cos(yaw), -0.12, 0.34)
      };
      const [x0, x1] = [left - lerp(0.035, 0.09, wall.desk), right + lerp(0.035, 0.09, wall.shelf)];
      const [z0, z1] = [
        back - lerp(0.035, 0.13, wall.window),
        front + lerp(0.035, 0.09, wall.door)
      ];
      fill(slab, [x0, x1, -0.17, -0.042, z0, z1]);
      fill(desk, [left - 0.085, left + 0.015, -0.04, tall * wall.desk - 0.04, z0, z1]);
      fill(shelf, [right - 0.01, right + 0.09, -0.04, tall * wall.shelf - 0.04, z0, z1]);
      fill(door, [x0, x1, -0.04, tall * wall.door - 0.04, front - 0.004, front + 0.09]);
      for (const { object, side, y, tall: full } of sheets) {
        object.visible = wall[side] > 0.004;
        object.position.y = y * wall[side];
        object.scale.y = full * Math.max(0.001, wall[side]);
      }
      for (const { object, side, at, size, pivot } of hung) {
        const scale = smootherstep(wall[side], 0.4, 1);
        object.visible = scale > 0.01;
        object.scale.copy(size).multiplyScalar(Math.max(0.0001, scale));
        object.position.copy(at).sub(pivot).multiplyScalar(scale).add(pivot);
      }
      const lit = 1 - 0.9 * hush;
      key.intensity = levels.key * (world.night ? 1 : 0.62) * (1 - 0.4 * wall.door) * lit;
      scene.environmentIntensity = (world.night ? 0.5 : 0.92) * lit;
      others.forEach((light, index) => (light.intensity = levels.others[index] * lit));
      lamps.forEach(
        (lamp, index) => (lamp.intensity = levels.lamps[index] * (world.night ? 2.1 : 1) * lit)
      );
      const now = `${Object.values(wall).map((up) => up.toFixed(2))} ${hung.length}`;
      if (now !== before) renderer.shadowMap.needsUpdate = true;
      before = now;
    }
  };
  world.keepWhole((change) => {
    if (!shown) return change();
    const extras = ['Photo album', 'Ticket box'].flatMap((name) => {
      const group = scene.getObjectByName(name);
      return group?.visible ? [group] : [];
    });
    model.show(false);
    extras.forEach((group) => (group.visible = false));
    change();
    extras.forEach((group) => (group.visible = true));
    model.show(true);
  });
  return model;
};
export type Diorama = Awaited<ReturnType<typeof createDiorama>>;
