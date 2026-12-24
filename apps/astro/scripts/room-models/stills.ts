import * as THREE from 'three';
import { createDiorama } from '~/components/home/studio/diorama';
import { fitOut } from '~/components/home/studio/fit-out';
import { createLens } from '~/components/home/studio/lens';
import { frameShot, shot } from '~/components/home/studio/shots';
import { laptopScreen } from '~/components/home/studio/things/laptop-screen';
import { noteShelf } from '~/components/home/studio/things/note-shelf';
import { lightLevel, readyFaces } from '~/components/home/studio/things/paper';
import { perPage, photoWall } from '~/components/home/studio/things/photo-wall';
import { projectScreen } from '~/components/home/studio/things/project-screen';
import { ticketFloor } from '~/components/home/studio/things/ticket-floor';
import { compass, modelView, models, type Model } from '~/components/home/studio/turn';
import { createWorld } from '~/components/home/studio/world';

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
await Promise.all([world.assemble(fitOut, lens.compile, () => {}), readyFaces()]);
for (let i = 0; i < 80 && !world.room.getObjectByName('Item cap'); i++)
  await new Promise((resolve) => setTimeout(resolve, 100));
for (let i = 0; i < 80; i++) world.tick(0.05, 1, true, false, true, false);
const model = await createDiorama(world, renderer, lens.compile);
const [projects, pictures, events, shelf, now] = await Promise.all(
  ['projects', 'photos', 'events', 'shelf', 'now'].map(read)
);
const screen = projectScreen(projects, '{n} / {total} projects', 'en', false, never, () => {});
world.room.getObjectByName('Monitor picture')!.visible = false;
world.room.add(screen.mesh);
await screen.load();
const laptop = laptopScreen(now, 'en', false, never, () => {});
laptop.update(true, 0, true);
world.room.getObjectByName('Laptop lid')!.add(laptop.mesh);
const words = { shelf: '{notes} notes, {jobs} jobs', note: '', job: '', present: '' };
const books = await noteShelf(shelf.notes, shelf.jobs, words, 'en', world.room);
books.fit();
world.room.add(books.group);
const wall = await photoWall(
  pictures,
  { photos: 'photos I took', onX: '' },
  world.room,
  false,
  never
);
world.scene.add(wall.group);
let pages = 0;
wall.load(async () => void pages++);
while (pages < Math.ceil((pictures.length + 1) / perPage))
  await new Promise((resolve) => setTimeout(resolve, 100));
await new Promise((resolve) => setTimeout(resolve, 100));
const floor = await ticketFloor(
  events,
  {
    shows: 'shows since 2014',
    venues: 'venues',
    next: 'Next:',
    favourite: '{count} times',
    open: ''
  },
  false
);
world.scene.add(floor.group);

const take = (name: Model, night: boolean) => {
  const [width, height] = sizeOf(name);
  renderer.setDrawingBufferSize(width, height, 1);
  world.setLighting(night, night, night, !night);
  lightLevel.value = night ? 0.86 : 0.78;
  model.show(true);
  wall.update(name === 'photos', 1, true);
  floor.update(name === 'events', 1, true);
  world.tick(1, 1, true, false, true, false);
  const { yaw, pitch, reach, fov, aim, shift } = modelView(
    name,
    { x: 0, y: 0, side: width },
    width,
    height
  );
  const middle = new THREE.Vector3(...aim);
  const eye = compass(yaw, pitch).out.multiplyScalar(reach).add(middle);
  const aspect = width / height;
  const frame = { aspect, fov, near: 0.45, far: 30, x: shift[0] * aspect, y: shift[1] };
  const view = { ...shot([0, 0, 0], [0, 0, 0], fov, 0, 0, 0), eye, aim: middle, frame };
  const focus = frameShot(camera, view, aspect, false);
  model.turn(THREE.MathUtils.degToRad(yaw));
  renderer.shadowMap.needsUpdate = true;
  lens.render(world.scene, { focus, aperture: 0, night, seconds: 1, open: 1 });
  return renderer.domElement.toDataURL('image/png');
};
Object.assign(window, { take, names: Object.keys(models) });
