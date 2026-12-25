import * as THREE from 'three';
import { opening, type Model, type Target } from '../turn';
import { balisong, jugglingBalls, jumpRope } from './floor-tricks';
import {
  catchingKendama,
  flippingCards,
  flyingDart,
  solvingCube,
  spinningPen,
  walkingYoyo,
  wavingLight,
  type Trick
} from './tricks';

const { smootherstep } = THREE.MathUtils;
const beat = (1 - opening) / 4;
type Turn = {
  trick: Trick;
  shown?: Model;
  corner: number;
  lasts: number;
  rests: number;
  loop?: [number, number];
};
type Player = Turn & { share: number; waits: number };
const wideShot = [1, 2];
const skipping = 2;

export const cornerAt = (act: number) =>
  act < opening ? undefined : Math.min(3, Math.floor((act - opening) / beat));

export const roomActs = (room: THREE.Object3D) => {
  let players: Player[] = [];
  let lights: ReturnType<typeof wavingLight>[] | undefined;
  let hush = 0;
  const find = (name: string) => room.getObjectByName(name);
  const build = () => {
    const extras = new THREE.Group();
    extras.name = 'Toys for the acts';
    const darts = [1, 2, 3].map((n) => find(`Dart ${n}`));
    const [cards, cube, pen, yoyo, string, kendama, rope] = [
      'Skill toy card spread',
      'Rubik',
      'Skill toy penspinning pen',
      'Skill toy yoyo',
      'Skill toy yoyo string',
      'Kendama',
      'Jump rope'
    ].map(find);
    if (darts.some((dart) => !dart)) return extras;
    if (!cards || !cube || !pen || !yoyo || !string || !kendama || !rope) return extras;
    room.updateMatrixWorld(true);
    const red = (rope.getObjectByProperty('isMesh', true) as THREE.Mesh).material as THREE.Material;
    const juggled = jugglingBalls(room);
    const skipped = jumpRope(room, red);
    const comb = balisong((pen as THREE.Mesh).material as THREE.Material);
    rope.visible = false;
    extras.add(juggled.third, skipped.group, comb.group);
    const thrown = darts.map((dart, i) => flyingDart(dart!, i));
    const throwing: Trick = (share) => {
      const there = smootherstep(share, 0, 0.42) - smootherstep(share, 0.82, 1);
      thrown.forEach((fly) => fly(there));
    };
    const turns: Turn[] = [
      { trick: throwing, shown: 'heroBoard', corner: -1, lasts: 6, rests: 1.4 },
      { trick: juggled.trick, corner: 0, lasts: 6.4, rests: 1.2, loop: [0.36, 0.72] },
      { trick: skipped.trick, corner: 0, lasts: 4.6, rests: 1.4, loop: [0.46, 0.716] },
      { trick: flippingCards(cards), shown: 'heroCards', corner: 1, lasts: 3.4, rests: 1.1 },
      { trick: solvingCube(cube), shown: 'heroRubiks', corner: 1, lasts: 5.2, rests: 0.8 },
      { trick: spinningPen(pen), shown: 'heroPen', corner: 2, lasts: 2.6, rests: 0.7 },
      {
        trick: walkingYoyo(yoyo, string as THREE.Mesh),
        shown: 'heroYoyo',
        corner: 2,
        lasts: 3.2,
        rests: 0.6
      },
      { trick: catchingKendama(kendama), shown: 'heroKendama', corner: 3, lasts: 2.8, rests: 0.7 },
      { trick: comb.trick, corner: 3, lasts: 3.8, rests: 0.8 }
    ];
    players = turns.map((turn, i) => ({ ...turn, share: 0, waits: 0.25 * (i % 4) }));
    return extras;
  };
  const rest = () => {
    players.forEach((player) => {
      if (player.share) player.trick((player.share = 0));
      player.waits = 0;
    });
    if (hush) lights?.forEach((wave) => wave(0, 0));
    hush = 0;
  };
  const play = (player: Player, on: boolean, delta: number) => {
    const { trick, lasts, rests, loop } = player;
    if (!player.share) {
      if (!on) return false;
      player.waits -= delta;
      if (player.waits > 0) return false;
    }
    let share = player.share + delta / lasts;
    if (on && loop && share >= loop[1]) share -= loop[1] - loop[0];
    if (share >= 1) {
      share = 0;
      player.waits = rests;
    }
    player.share = share;
    trick(share);
    return true;
  };
  return {
    get hush() {
      return hush;
    },
    build,
    rest,
    update(
      scene: string | undefined,
      { act, model }: Target,
      seconds: number,
      delta: number,
      reduced: boolean
    ) {
      if (reduced) {
        rest();
        return false;
      }
      const corner = act === undefined ? undefined : cornerAt(act);
      let moving = false;
      players.forEach((player, i) => {
        const near = corner === undefined ? wideShot.includes(i) : player.corner === corner;
        const on =
          player.shown === model ||
          (scene === 'hobbies' && near) ||
          (model === 'heroHome' && i === skipping);
        if (play(player, on, delta)) moving = true;
      });
      const dark =
        scene === 'events' && act !== undefined
          ? smootherstep(act, 0.14, 0.4) * (1 - 0.55 * smootherstep(act, 0.93, 1))
          : 0;
      const before = hush;
      const step = 1 - Math.exp(-5 * delta);
      hush = Math.abs(dark - hush) < 0.003 ? dark : hush + (dark - hush) * step;
      if (before !== hush) moving = true;
      if (hush || before) {
        lights ??= Array.from({ length: 12 }, (_, i) =>
          find(`Penlight row2 ${String(i + 1).padStart(2, '0')}`)
        )
          .filter((light) => !!light)
          .map(wavingLight);
        lights.forEach((wave) => wave(hush, seconds));
        moving = true;
      }
      return moving;
    }
  };
};
export type RoomActs = ReturnType<typeof roomActs>;
