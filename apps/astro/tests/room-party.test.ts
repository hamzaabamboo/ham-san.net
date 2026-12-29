import { describe, expect, test } from 'bun:test';
import * as THREE from 'three';
import { atRest, member } from '../src/components/home/studio/things/crew';
import { hopping } from '../src/components/home/studio/things/hops';
import { cornerAt } from '../src/components/home/studio/things/acts';

const spot = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const plush = () => {
  const holder = new THREE.Group();
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)));
  holder.position.set(1, 0.4, -1);
  holder.scale.setScalar(0.25);
  holder.updateMatrix();
  return holder;
};
const boxOf = (object: THREE.Object3D) => new THREE.Box3().setFromObject(object);

describe('a plushie out of its place', () => {
  test('lands on every spot in turn and ends where it was told', () => {
    const landed: number[] = [];
    const home = spot(0, 0.4, 0);
    const stops = [spot(1, 0, 0), spot(1, 0.8, 1), home];
    const trip = hopping(
      home,
      0,
      stops.map((to, i) => ({ to, high: 0.2, landed: () => landed.push(i) }))
    );
    const lowest = { y: Infinity };
    for (let beat = 0; beat <= trip.long + 0.01; beat += 0.02) {
      const { at } = trip.pose(beat, 0);
      lowest.y = Math.min(lowest.y, at.y);
    }
    expect(landed).toEqual([0, 1]);
    expect(lowest.y).toBeGreaterThanOrEqual(-1e-6);
    expect(trip.pose(trip.long, 0).at.distanceTo(home)).toBeLessThan(1e-6);
  });

  test('keeps facing the viewer between bounces and turns back the short way', () => {
    const home = spot(0, 0, 0);
    const bag = spot(1, 0.4, 0);
    const trip = hopping(home, 0, [
      { to: bag, high: 0.2 },
      { to: bag, high: 0.5 },
      { to: bag, high: 0.5 },
      { to: home, high: 0.2 }
    ]);
    const view = Math.PI - 0.1;
    expect(trip.pose(1.9, view).yaw).toBeCloseTo(view);
    expect(trip.pose(2, view).yaw).toBeCloseTo(view);
    expect(trip.pose(2.9, -view).yaw).toBeCloseTo(Math.PI + 0.1);
    expect(trip.pose(3, -view).yaw).toBeCloseTo(Math.PI + 0.1);
    expect(trip.pose(4, -view).yaw).toBeCloseTo(1.5 * Math.PI);
  });

  test('stands at the given spot and goes back exactly', () => {
    const holder = plush();
    const before = boxOf(holder);
    const guest = member(holder);
    guest.place({ at: spot(-2, 0, 0.5), yaw: 0 });
    const away = boxOf(holder);
    expect(away.min.y).toBeCloseTo(0, 5);
    expect(away.getCenter(spot(0, 0, 0)).x).toBeCloseTo(-2, 5);
    expect(atRest(holder, () => boxOf(holder)).equals(before)).toBe(true);
    guest.rest();
    expect(boxOf(holder).equals(before)).toBe(true);
  });
});

test('each close look at the hobbies has its own toys', () => {
  expect([0, 0.2, 0.45, 0.6, 0.99].map(cornerAt)).toEqual([undefined, 0, 1, 2, 3]);
});
