import * as THREE from 'three';
import type { Bindings } from './bindings';
import type { Point } from './parts';
import { shot, type Shot } from './shots';
import type { bindWalk } from './walk';
import { beside, type Spot } from './ways';
import type { World } from './world';

const eye: Point = [-0.6, 1.17, -0.78];
const screen: Point = [-1.66, 0.99, -0.84];
const follow = 8;
const shadeEvery = 0.04;
const nearlyThere = 0.002;

export const bindSeats = (
  { root, help, lieDownButton, standButton, copy }: Bindings,
  { room, navigation }: World,
  walk: ReturnType<typeof bindWalk>,
  shade: () => void,
  redraw: () => void
) => {
  let lying: Shot | undefined;
  let sitting = false;
  let chair: THREE.Object3D | undefined;
  let home = 0;
  let shaded = 0;
  let settled = true;
  const coarse = window.matchMedia('(pointer: coarse)');
  const words = () => {
    if (lying) return coarse.matches ? copy.mobileResting : copy.resting;
    return coarse.matches ? copy.mobileSeated : copy.seated;
  };
  let usual: string | null = null;
  const show = () => {
    const down = Boolean(lying) || sitting;
    if (down) usual ??= help.textContent;
    if (down || usual !== null) help.textContent = down ? words() : usual;
    if (!down) usual = null;
    root.toggleAttribute('data-room-resting', Boolean(lying));
    root.toggleAttribute('data-room-seated', sitting);
    lieDownButton.setAttribute('aria-pressed', String(Boolean(lying)));
    standButton.hidden = !down;
  };
  const leave = (toward?: Spot) => {
    if (sitting) {
      sitting = false;
      const solid = navigation.colliders.find(({ id }) => id === 'chair')!;
      walk.standAt(beside(navigation.bounds, walk.solids(), solid, toward ?? walk.ahead(0.8)));
    }
    lying = undefined;
    show();
  };
  return {
    get lying() {
      return lying;
    },
    get sitting() {
      return sitting;
    },
    sit() {
      walk.halt();
      walk.visit(eye, screen);
      sitting = true;
      settled = false;
      show();
    },
    lieDown() {
      leave();
      walk.release();
      lying = shot([1.895, 0.49, 0.527], [-1.56, 1.07, -0.91], 64, 0.045, 0.16, 0);
      show();
    },
    leave,
    tuckIn() {
      settled = false;
    },
    tick(delta: number, still: boolean) {
      if (settled && !sitting) return;
      if (!chair) {
        chair = room.getObjectByName('Item chair');
        if (!chair) return;
        home = shaded = chair.rotation.y;
      }
      if (!sitting && root.hasAttribute('data-room-entered')) return;
      const goal = sitting ? walk.yaw + Math.PI : home;
      const gap = THREE.MathUtils.euclideanModulo(goal - chair.rotation.y + Math.PI, 2 * Math.PI);
      const left = gap - Math.PI;
      settled = Math.abs(left) < nearlyThere;
      if (left === 0) return;
      chair.rotation.y += settled || still ? left : left * (1 - Math.exp(-follow * delta));
      if (settled || Math.abs(chair.rotation.y - shaded) > shadeEvery) {
        shaded = chair.rotation.y;
        shade();
      }
      redraw();
    }
  };
};

export type Seats = ReturnType<typeof bindSeats>;
