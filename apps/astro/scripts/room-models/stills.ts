import * as THREE from 'three';
import { createDiorama, type Diorama } from '~/components/home/studio/diorama';
import { fitOut } from '~/components/home/studio/fit-out';
import { createLens } from '~/components/home/studio/lens';
import { frameShot, shot } from '~/components/home/studio/shots';
import { laptopScreen } from '~/components/home/studio/things/laptop-screen';
import { noteShelf } from '~/components/home/studio/things/note-shelf';
import { lightLevel, readyFaces } from '~/components/home/studio/things/paper';
import { photoAlbum } from '~/components/home/studio/things/photo-album';
import { projectScreen } from '~/components/home/studio/things/project-screen';
import { hobbyLabels } from '~/components/home/studio/things/hobby-labels';
import { ticketBox } from '~/components/home/studio/things/ticket-box';
import { compass, modelView, models, type Model } from '~/components/home/studio/turn';
import { createWorld } from '~/components/home/studio/world';
import { closeups, type Closeup } from './closeups';

const sizeOf = (name: Model) => (name === 'front' ? [2400, 1920] : [1200, 960]);
const never = new AbortController().signal;
const read = async (part: string) => (await fetch(`/en/room-things/${part}.json`)).json();

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const world = createWorld(renderer, false);
const camera = new THREE.PerspectiveCamera();
const lens = createLens(renderer, camera, 4, world.dust);
renderer.setDrawingBufferSize(...(sizeOf('projects') as [number, number]), 1);
world.setLighting(false, false, false, true);
let diorama: Diorama | undefined;
const stages = {
  compile: lens.compile,
  async adopt(part: THREE.Object3D) {
    diorama ??= await createDiorama(world, renderer, lens.compile);
    diorama.adopt(part);
  }
};
await Promise.all([world.assemble(fitOut, stages), readyFaces()]);
await world.bringSoftThings(stages);
await world.finish(stages);
await world.sharpen();
for (let i = 0; i < 80 && !world.room.getObjectByName('Item cap'); i++)
  await new Promise((resolve) => setTimeout(resolve, 100));
for (let i = 0; i < 80; i++) world.tick(0.05, 1, true, false, true, false);
const model = diorama!;
const [projects, pictures, events, shelf, now] = await Promise.all(
  ['projects', 'photos', 'events', 'shelf', 'now'].map(read)
);
const screen = projectScreen(projects, '{n} / {total} projects', 'en', false, never, () => {});
world.room.add(screen.mesh);
await screen.load();
const laptop = laptopScreen(now, 'en', false, never, () => {});
laptop.update(true, 0, true);
world.room.getObjectByName('Laptop lid')!.add(laptop.mesh);
const words = { shelf: '{notes} notes, {jobs} jobs', note: '', job: '', present: '' };
const books = await noteShelf(shelf.notes, shelf.jobs, words, 'en', world.room);
books.fit();
world.room.add(books.group);
const album = photoAlbum(
  pictures,
  { photos: 'photos I took', tag: '#カメコしてみた', all: 'All photos', onX: '' },
  false,
  never,
  () => {}
);
album.stand(true);
album.update(3, 0, true);
album.ask();
world.room.add(album.group);
while (!album.ready) await new Promise((resolve) => setTimeout(resolve, 100));
const tickets = await ticketBox(
  events,
  {
    shows: 'shows since 2014',
    venues: 'venues',
    next: 'Next:',
    favourite: '{count} times',
    open: ''
  },
  world.palette,
  false
);

const labels = hobbyLabels('en', 'All hobbies', false).group;
world.room.add(tickets.group, labels);

type View = { eye: THREE.Vector3; aim: THREE.Vector3; fov: number; near: number };
type Setting = { width: number; height: number; night: boolean; open: number };

const still = (on: boolean) => {
  screen.mesh.visible = laptop.mesh.visible = !on;
  world.room.getObjectByName('Monitor picture')!.visible = on;
};
const shine = ({ width, height, night, open }: Setting) => {
  renderer.setDrawingBufferSize(width, height, 1);
  world.setLighting(night, night, night, !night);
  lightLevel.value = night ? 0.86 : 0.78;
  labels.visible = open > 0;
  still(false);
  model.show(open > 0);
  world.tick(1, 1, true, false, true, false);
};
const expose = (view: View, set: Setting, shift = [0, 0], yaw = 0) => {
  const { eye, aim, fov, near } = view;
  const aspect = set.width / set.height;
  const frame = { aspect, fov, near, far: 30, x: shift[0] * aspect, y: shift[1] };
  const focus = frameShot(
    camera,
    { ...shot([0, 0, 0], [0, 0, 0], fov, 0, 0, 0), eye, aim, frame },
    aspect,
    false
  );
  model.turn(THREE.MathUtils.degToRad(yaw));
  renderer.shadowMap.needsUpdate = true;
  lens.render(world.scene, { focus, aperture: 0, night: set.night, seconds: 1, open: set.open });
  return renderer.domElement.toDataURL('image/png');
};

const take = (name: Model, night: boolean) => {
  const [width, height] = sizeOf(name);
  const set = { width, height, night, open: 1 };
  shine(set);
  album.update(name === 'photos' ? 3 : 0, 1, true);
  tickets.update(Number(name === 'events'), -1, 1, true);
  const view = modelView(name, { x: 0, y: 0, side: width }, width, height);
  const aim = new THREE.Vector3(...view.aim);
  const eye = compass(view.yaw, view.pitch).out.multiplyScalar(view.reach).add(aim);
  return expose({ eye, aim, fov: view.fov, near: 0.45 }, set, view.shift, view.yaw);
};

const closeup = (name: string, night: boolean, change: Partial<Closeup> = {}) => {
  const { yaw, pitch, wide, aim: at, fov = 28 } = { ...closeups[name], ...change };
  const set = { width: 1600, height: 1000, night, open: 1 };
  shine(set);
  labels.visible = false;
  still(true);
  album.update(0, 1, true);
  tickets.update(0, -1, 1, true);
  const aim = new THREE.Vector3(...at);
  const reach = (wide * set.height) / set.width / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const eye = compass(yaw, pitch).out.multiplyScalar(reach).add(aim);
  return expose({ eye, aim, fov, near: reach * 0.25 }, set, [0, 0], yaw);
};

const lost = (night: boolean) => {
  const set = { width: 1904, height: 1071, night, open: 0 };
  shine(set);
  const eye = new THREE.Vector3(1.0, 1.35, 1.3);
  return expose({ eye, aim: new THREE.Vector3(2.0, 1.0, -1.2), fov: 60, near: 0.03 }, set);
};
Object.assign(window, { world, take, closeup, lost, names: Object.keys(models), closeups });
