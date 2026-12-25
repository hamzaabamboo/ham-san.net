import * as THREE from 'three';
import { opening } from '../turn';
import { balisong, jugglingBalls, jumpRope } from './floor-tricks';
import {
  catchingKendama,
  during,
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

export const roomActs = (room: THREE.Object3D) => {
  let toys: Trick[] | undefined;
  let lights: ReturnType<typeof wavingLight>[] | undefined;
  let played = 0;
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
    const acts: [Trick, number, number, number][] = [
      [juggled.trick, 0, 0.2, 1],
      [skipped.trick, 0, 0.26, 1],
      [flippingCards(cards), 1, 0.3, 0.86],
      [solvingCube(cube), 1, 0.4, 1],
      [spinningPen(pen), 2, 0.3, 0.86],
      [walkingYoyo(yoyo, string as THREE.Mesh), 2, 0.42, 1],
      [catchingKendama(kendama), 3, 0.28, 0.9],
      [comb.trick, 3, 0.4, 1]
    ];
    toys = [
      ...darts.map((dart, i) => {
        const fly = flyingDart(dart!, i);
        return (act: number) => fly(during(act, 0.01, opening));
      }),
      ...acts.map(([trick, at, from, to]) => (act: number) => {
        const start = opening + beat * at;
        trick(during(act, start + beat * from, start + beat * to));
      })
    ];
    return extras;
  };
  const play = (act: number) => {
    if (act === played) return false;
    played = act;
    toys?.forEach((move) => move(act));
    return true;
  };
  return {
    get hush() {
      return hush;
    },
    build,
    rest() {
      play(0);
      if (hush) lights?.forEach((wave) => wave(0, 0));
      hush = 0;
    },
    update(
      scene: string | undefined,
      act: number,
      seconds: number,
      delta: number,
      reduced: boolean
    ) {
      let moving = play(scene === 'hobbies' && !reduced ? act : 0);
      const dark =
        scene === 'events' && !reduced
          ? smootherstep(act, 0.14, 0.4) * (1 - 0.55 * smootherstep(act, 0.93, 1))
          : 0;
      const before = hush;
      const step = reduced ? 1 : 1 - Math.exp(-5 * delta);
      hush = Math.abs(dark - hush) < 0.003 ? dark : hush + (dark - hush) * step;
      if (before !== hush) moving = true;
      if ((hush || before) && !reduced) {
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
