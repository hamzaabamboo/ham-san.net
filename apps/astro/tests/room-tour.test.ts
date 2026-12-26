import { describe, expect, test } from 'bun:test';
import * as THREE from 'three';
import {
  last,
  models,
  modelView,
  turntable,
  type Target
} from '../src/components/home/studio/turn';
import { roomPath } from '../src/components/home/room-path';
import { homeStops, roomModelNames, roomStops } from '../src/utils/corners';
import { hobbyObjects } from '../src/utils/hobby-object';

const screen = { width: 1440, height: 900 };
const box = { x: 760, y: 88, side: 600 };
const still = new THREE.Vector2();
const camera = new THREE.PerspectiveCamera();

const look = ({ eye, aim, frame }: ReturnType<ReturnType<typeof turntable>['pose']>) => {
  camera.position.copy(eye);
  camera.lookAt(aim);
  Object.assign(camera, { fov: frame!.fov, near: frame!.near, far: frame!.far });
  camera.setViewOffset(frame!.aspect, 1, frame!.x, frame!.y, frame!.aspect, 1);
  camera.updateMatrixWorld();
  return camera;
};

const pose = (table: ReturnType<typeof turntable>, target: Target, seconds = 0) =>
  table.pose(target, seconds, false, still, screen.width, screen.height);

describe('the room in a page header', () => {
  test('fits its place from every side', () => {
    for (const name of roomModelNames) {
      const view = look(pose(turntable(), { page: name, box, model: name }));
      const { yaw } = models[name];
      const turn = THREE.MathUtils.degToRad(yaw);
      const near = (x: number, z: number) => x * Math.sin(turn) + z * Math.cos(turn);
      const plan = [-1.89, 3.38].flatMap((x) => [-2.04, 1.94].map((z) => [x, z]));
      const closest = Math.max(...plan.map(([x, z]) => near(x, z)));
      for (const [x, z] of plan)
        for (const y of near(x, z) === closest ? [-0.17] : [-0.17, 2.36]) {
          const spot = new THREE.Vector3(x, y, z).project(view);
          const left = ((spot.x + 1) / 2) * screen.width;
          const top = ((1 - spot.y) / 2) * screen.height;
          expect(left).toBeGreaterThan(box.x - 1);
          expect(left).toBeLessThan(box.x + box.side + 1);
          expect(top).toBeGreaterThan(box.y - 1);
          expect(top).toBeLessThan(box.y + box.side * 0.8 + 1);
        }
    }
  });

  test('has a small and a large still for day and night until the live room is ready', async () => {
    const stills = [
      ...roomModelNames.map((name) => [name, 600, 1200] as const),
      ['front', 900, 1700] as const,
      ['missing', 960, 1904] as const,
      ...hobbyObjects.map((name) => [`hobby-${name}`, 640, 1280] as const)
    ];
    for (const [name, ...widths] of stills)
      for (const light of ['day', 'night'])
        for (const file of [`${light}.webp`, ...widths.map((width) => `${light}-${width}.avif`)]) {
          const { size } = Bun.file(`apps/astro/src/assets/stills/${name}-${file}`);
          expect(`${name}-${file} ${size > 4_000 && size < 200_000}`).toBe(`${name}-${file} true`);
        }
  });

  test('stands still once it has arrived, so a page being read costs nothing', () => {
    const table = turntable();
    pose(table, { page: 'home', box, stop: 0 });
    for (let i = 0; i < 120; i++) pose(table, { page: '/en/photos', box, model: 'photos' }, 1 / 60);
    expect(table.leaping).toBe(false);
    expect(table.steady).toBe(true);
    const arrived = modelView('photos', box, screen.width, screen.height);
    expect(table.yaw).toBeCloseTo(THREE.MathUtils.degToRad(arrived.yaw));
  });
});

describe('a corner that follows the scroll', () => {
  const corner = { page: 'home', box, model: 'heroNotes' as const, close: ['closeNotes' as const] };

  test('comes closer with the scroll and goes back the same way', () => {
    const table = turntable();
    const reachAt = (near: number) => {
      pose(table, { ...corner, near }, 1 / 60);
      return table.reach;
    };
    const wide = reachAt(0);
    expect(reachAt(1)).toBeLessThan(wide / 2);
    expect(reachAt(0)).toBeCloseTo(wide);
  });

  test('keeps the keys, monitor and laptop in the portrait Projects stop', () => {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [430, 932],
      [768, 1024]
    ]) {
      const side = height * 1.05;
      const desk: Target = {
        page: 'home',
        model: 'heroProjects',
        close: ['closeProjects'],
        box: { x: (width - side) / 2, y: 64 + height * 0.35 - side * 0.4, side }
      };
      for (const reduced of [true, false]) {
        const view = look(turntable().pose(desk, 0, reduced, still, width, height));
        const points = [
          new THREE.Vector3(-1.48, 0.795, 1.09),
          new THREE.Vector3(-1.48, 0.795, 0.07),
          new THREE.Vector3(-1.6622, 1.331, -1.152),
          new THREE.Vector3(-1.6622, 0.98, -0.528),
          new THREE.Vector3(-1.45, 0.815, -0.562)
        ];
        for (const point of points) {
          const { x, y } = point.project(view);
          expect(Math.abs(x)).toBeLessThan(1);
          expect(Math.abs(y)).toBeLessThan(1);
        }
      }
    }
  });

  test('costs nothing while the scroll rests', () => {
    const table = turntable();
    for (let i = 0; i < 3; i++) pose(table, { ...corner, near: 0.5 }, 1 / 60);
    expect(table.steady).toBe(true);
    pose(table, { ...corner, near: 0.6 }, 1 / 60);
    expect(table.steady).toBe(false);
  });
});

describe('the way through the room', () => {
  const stop = { model: 'heroNotes' as const, close: [], stretch: 1.5, lasts: 3 };
  const started = () => {
    const path = roomPath(Array.from({ length: 6 }, () => stop));
    let now = 1000;
    const run = (seconds: number) =>
      Array.from({ length: Math.round(seconds * 60) }, () => path.read((now += 1000 / 60), false));
    path.scroll(0);
    run(1);
    return { path, run };
  };
  const flick = ({ path, run }: ReturnType<typeof started>, to: number) => {
    const frames = [];
    for (let i = 1; i <= 20; i++) {
      path.scroll((path.topOf(to) * i) / 20);
      frames.push(...run(0.05));
    }
    return [...frames, ...run(9)];
  };

  test('shows every place in order after a hard flick, each long enough to see', () => {
    const frames = flick(started(), 4).map(({ at }) => at);
    expect(frames.filter((at, i) => at !== frames[i - 1])).toEqual([0, 1, 2, 3, 4]);
    for (const place of [1, 2, 3])
      expect(frames.filter((at) => at === place).length / 60).toBeGreaterThan(0.6);
  });

  test('goes straight to a place that was asked for', () => {
    const { path, run } = started();
    path.scroll(1);
    path.hop();
    expect(run(0.05).at(-1)!.at).toBe(5);
  });

  test('follows the scroll exactly when motion is off', () => {
    const { path } = started();
    path.scroll(path.topOf(3));
    expect(path.read(9000, true).at).toBe(3);
  });
});

describe('the room between pages', () => {
  test('stays where it was on the screen when a scrolled page is left', () => {
    const table = turntable();
    const scrolled = 240;
    const top = ({ frame }: ReturnType<typeof pose>) => (0.5 - frame!.y) * screen.height;
    const before = top(pose(table, { page: '/en/notes', box, model: 'notes' })) - scrolled;
    table.carry(scrolled / screen.height);
    const after = top(pose(table, { page: '/en/events', box, model: 'events' }));
    expect(table.leaping).toBe(true);
    expect(after).toBeCloseTo(before);
  });
});

describe('the turn of the room on the home page', () => {
  test('starts and ends on the same view', () => {
    const [first, final] = [0, last].map((stop) => {
      const view = pose(turntable(), { page: 'home', box, stop });
      return [...view.eye.toArray(), ...view.aim.toArray(), view.frame!.fov];
    });
    first.forEach((value, i) => expect(final[i]).toBeCloseTo(value));
  });

  test('scrolls through near stops and leaps to far ones', () => {
    const table = turntable();
    pose(table, { page: 'home', box, stop: 0 });
    pose(table, { page: 'home', box, stop: 1 }, 1 / 60);
    expect(table.leaping).toBe(false);
    expect(table.place).toBeGreaterThan(0);
    expect(table.place).toBeLessThan(0.2);
    const before = table.yaw;
    pose(table, { page: 'home', box, stop: 6 }, 1 / 60);
    expect(table.leaping).toBe(true);
    expect(Math.abs(table.yaw - before)).toBeLessThan(0.1);
  });

  test('asks for a new picture at every stop with motion off', () => {
    const table = turntable();
    const at = (stop: number) =>
      table.pose({ page: 'home', box, stop }, 1 / 60, true, still, screen.width, screen.height);
    for (const stop of [0, 1, 2, 3, 6, 8]) {
      at(stop);
      expect(table.steady).toBe(false);
      at(stop);
      expect(table.steady).toBe(true);
    }
  });

  test('every stop a page links to is a section of the home page', async () => {
    const body = await Bun.file('apps/astro/src/components/home/HomeBody.astro').text();
    for (const id of Object.keys(homeStops).filter((name) => name !== 'home-title')) {
      expect(body).toContain(`id="${id}"`);
      expect(body).toContain(`data-tour-place={homeStops['${id}']}`);
    }
    for (const id of Object.values(roomStops)) expect(Object.keys(homeStops)).toContain(id);
  });
});
