import * as THREE from 'three';
import {
  cstimerKeys,
  inverse,
  isSolved,
  isWhole,
  nearestFrame,
  parseMove,
  scrambleMoves,
  turnWithin,
  type Axis,
  type Turn
} from './cube';
import { createTurner, type TurnSource } from './cube-turner';
import { createFraming } from './framing';
import { createPops } from './pops';
import { borrow, button, calm, chord, coarse, say } from './stage';
import { playNotes, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const spacing = 0.019;
const half = spacing * 1.5;
const lift = 0.088;
const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];

type Drag =
  | { kind: 'orbit'; from: THREE.Vector2; yaw: number; pitch: number }
  | { kind: 'face'; point: THREE.Vector3; normal: Axis; side: number }
  | { kind: 'turn'; point: THREE.Vector3; normal: Axis; side: number; along: Axis; sign: number };

export const rubik = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy.rubik;
  const pieces = new Map<string, THREE.Object3D[]>();
  room.traverse((object) => {
    const match = object.name.match(
      /^Rubik[ _](?:cubie|sticker[ _]\w+?)[ _](-?\d)[ _](-?\d)[ _](-?\d)$/
    );
    if (!match || !(object instanceof THREE.Mesh)) return;
    const key = match.slice(1).join();
    pieces.set(key, [...(pieces.get(key) ?? []), object]);
  });
  if (pieces.size !== 26) throw new Error(`Expected 26 cube pieces, found ${pieces.size}`);
  const table = new THREE.Vector3();
  pieces.forEach(([cubie]) => table.add(cubie.getWorldPosition(new THREE.Vector3())));
  table.divideScalar(pieces.size);

  const rig = new THREE.Group();
  rig.position.copy(table);
  scene.add(rig);
  rig.updateMatrixWorld(true);
  const objects = [...pieces.values()].flat();
  const giveBack = borrow(scene, objects);
  const holders = new Map<string, THREE.Group>();
  pieces.forEach((parts, key) => {
    const holder = new THREE.Group();
    holder.position.fromArray(key.split(',').map((value) => Number(value) * spacing));
    rig.add(holder);
    holder.updateWorldMatrix(true, false);
    parts.forEach((part) => holder.attach(part));
    holders.set(key, holder);
  });

  const center = table.clone().add(new THREE.Vector3(0, lift, 0));
  const framing = createFraming(context, {
    center,
    direction: new THREE.Vector3(0.21, -0.17, -0.15),
    width: 0.112,
    height: 0.128,
    distance: 0.36,
    aperture: 0.55
  });
  const pops = createPops(context);
  const raycaster = new THREE.Raycaster();
  const box = new THREE.Box3(
    new THREE.Vector3(-half, -half, -half),
    new THREE.Vector3(half, half, half)
  );
  let yaw = 0;
  let pitch = 0;
  let raised = 0;
  let cheer = 0;
  let drag: Drag | null = null;
  let lastAngle = 0;
  let flick = 0;
  let state: 'idle' | 'mixing' | 'ready' | 'solving' | 'solved' = 'idle';
  let startedAt = 0;
  let moves = 0;
  let mix = '';
  let history: Turn[] = [];
  const times: number[] = [];

  const onTurn = (turn: Turn, source: TurnSource) => {
    playTone(
      source === 'scramble' ? 210 + Math.random() * 60 : 170 + Math.random() * 40,
      0.035,
      0.05
    );
    if (source === 'scramble') return;
    if (source === 'player') history.push(turn);
    if (isWhole(turn)) return;
    if (state === 'ready' && source === 'player') {
      state = 'solving';
      startedAt = performance.now();
    }
    if (state !== 'solving') return;
    moves = Math.max(0, moves + (source === 'undo' ? -1 : 1));
    if (!isSolved(turner.cube)) return;
    state = 'solved';
    const time = (performance.now() - startedAt) / 1000;
    times.push(time);
    cheer = 1;
    playNotes([523, 659, 784, 1047]);
    pops.pop(
      `${copy.solved} ${time.toFixed(2)}`,
      center.clone().addScaledVector(framing.up, 0.05),
      true
    );
  };
  const turner = createTurner(onTurn);

  const pose = () => {
    const spin = calm(stats) ? 0 : cheer * cheer * Math.PI * 2;
    rig.position.copy(table).lerp(center, raised);
    rig.position.y += Math.sin(cheer * Math.PI) * 0.012;
    rig.quaternion
      .setFromAxisAngle(framing.right, pitch * raised)
      .multiply(new THREE.Quaternion().setFromAxisAngle(axes[1], yaw * raised + spin));
    const { active } = turner;
    const partial =
      active && new THREE.Quaternion().setFromAxisAngle(axes[active.axis], active.angle);
    const basis = new THREE.Matrix4();
    turner.cube.forEach(({ home, cell, frame }) => {
      const holder = holders.get(home.join());
      if (!holder) return;
      holder.position.fromArray(cell).multiplyScalar(spacing);
      basis.makeBasis(
        ...(frame.map((image) => new THREE.Vector3(...image)) as [
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3
        ])
      );
      holder.quaternion.setFromRotationMatrix(basis);
      if (!partial || !active.layers.includes(cell[active.axis])) return;
      holder.position.applyQuaternion(partial);
      holder.quaternion.premultiply(partial);
    });
    rig.updateMatrixWorld(true);
  };

  const move = (name: string) => {
    const turn = parseMove(name);
    if (!turn) return;
    const back = rig.quaternion.clone().invert();
    const frame = nearestFrame(axes.map((axis) => axis.clone().applyQuaternion(back).toArray()));
    turner.push(turnWithin(turn, frame), 'player', 0.12);
  };
  const scramble = () => {
    turner.clear();
    turner.finish();
    const fresh = isSolved(turner.cube);
    const sequence = scrambleMoves();
    mix = fresh ? sequence.join(' ') : '';
    history = [];
    moves = 0;
    cheer = 0;
    drag = null;
    state = 'mixing';
    sequence.forEach((name) => turner.push(parseMove(name)!, 'scramble', 0.085));
  };
  const undo = () => {
    const last = history.pop();
    if (last && !turner.scrambling) turner.push(inverse(last), 'undo', 0.1);
  };
  const reset = () => {
    turner.reset();
    history = [];
    moves = 0;
    mix = '';
    state = 'idle';
    drag = null;
    yaw = pitch = 0;
  };

  const render = () => {
    const elapsed =
      state === 'solving'
        ? (performance.now() - startedAt) / 1000
        : state === 'solved'
          ? times[times.length - 1]
          : 0;
    const best = times.length ? Math.min(...times).toFixed(2) : '—';
    const last = times.slice(-5);
    const middle =
      last.reduce((sum, time) => sum + time, 0) - Math.max(...last) - Math.min(...last);
    const ao5 = last.length === 5 ? (middle / 3).toFixed(2) : '—';
    const head = state === 'solved' ? `${copy.solved} · ` : '';
    const tail = mix && state !== 'solved' && !coarse() ? `\n${mix}` : '';
    say(
      stats,
      `${head}${copy.time} ${elapsed.toFixed(2)} · ${copy.moves} ${moves} · ${copy.best} ${best} · ${copy.ao5} ${ao5}${tail}`
    );
  };

  const localRay = (ndc: THREE.Vector2) => {
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.clone().applyMatrix4(rig.matrixWorld.clone().invert());
  };
  const cellAt = (value: number) => THREE.MathUtils.clamp(Math.round(value / spacing), -1, 1);
  const follow = (ndc: THREE.Vector2) => {
    if (!drag || drag.kind === 'orbit') return;
    const { normal, side, point } = drag;
    const plane = new THREE.Plane(axes[normal].clone().multiplyScalar(side), -half);
    const hit = localRay(ndc).intersectPlane(plane, new THREE.Vector3());
    if (!hit) return;
    const delta = hit.sub(point);
    if (drag.kind === 'face') {
      if (delta.length() < spacing * 0.24) return;
      const [a, b] = ([0, 1, 2] as Axis[]).filter((axis) => axis !== normal);
      const along = Math.abs(delta.getComponent(a)) > Math.abs(delta.getComponent(b)) ? a : b;
      const axis = along === a ? b : a;
      const sign = Math.sign(
        axes[axis].clone().cross(axes[normal].clone().multiplyScalar(side)).getComponent(along)
      );
      turner.grab(axis, cellAt(point.getComponent(axis)));
      lastAngle = flick = 0;
      drag = { kind: 'turn', point, normal, side, along, sign };
    }
    turner.drag((drag.sign * delta.getComponent(drag.along)) / half);
  };

  controls.append(
    button(copy.scramble, scramble),
    button(copy.undo, undo),
    button(copy.reset, reset)
  );
  render();
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'grab',
    intro: coarse() ? copy.touchIntro : copy.intro,
    update: (dt) => {
      framing.tick(dt);
      raised = calm(stats) ? 1 : THREE.MathUtils.damp(raised, 1, 9, dt);
      cheer = Math.max(0, cheer - dt / 0.9);
      const angle = turner.active?.held ? turner.active.angle : lastAngle;
      flick = THREE.MathUtils.damp(flick, (angle - lastAngle) / Math.max(dt, 0.004), 18, dt);
      lastAngle = angle;
      turner.advance(dt);
      if (state === 'mixing' && !turner.scrambling) state = 'ready';
      pose();
      render();
    },
    pointerDown: (ndc) => {
      const hit = turner.scrambling ? null : localRay(ndc).intersectBox(box, new THREE.Vector3());
      if (!hit) {
        drag = { kind: 'orbit', from: ndc.clone(), yaw, pitch };
        return;
      }
      const sizes = hit.toArray().map(Math.abs);
      const normal = sizes.indexOf(Math.max(...sizes)) as Axis;
      drag = { kind: 'face', point: hit, normal, side: Math.sign(hit.getComponent(normal)) };
    },
    pointerMove: (ndc) => {
      if (drag?.kind === 'orbit') {
        yaw = drag.yaw + (ndc.x - drag.from.x) * camera.aspect * 2.6;
        pitch = THREE.MathUtils.clamp(drag.pitch - (ndc.y - drag.from.y) * 2.2, -1.25, 1.25);
      } else follow(ndc);
    },
    pointerUp: (ndc) => {
      follow(ndc);
      if (drag?.kind === 'turn') turner.release(flick * 0.07);
      drag = null;
    },
    keyDown: (event) => {
      if (event.key === 'Backspace' || (event.key === 'z' && (event.ctrlKey || event.metaKey))) {
        undo();
        return true;
      }
      if (chord(event)) return false;
      if (event.key === ' ') {
        if (!event.repeat) scramble();
        return true;
      }
      const name = cstimerKeys[event.key.toLowerCase()];
      if (!name) return false;
      if (!event.repeat) move(name);
      return true;
    },
    keyUp: (event) => event.key === ' ',
    probe: () => ({
      state,
      moves,
      busy: turner.busy,
      solved: isSolved(turner.cube),
      cube: turner.cube,
      yaw,
      pitch,
      rig: rig.matrixWorld.toArray(),
      pieces: [...holders.values()].map((holder) =>
        holder.position.clone().divideScalar(spacing).toArray()
      )
    }),
    dispose: () => {
      framing.dispose();
      pops.dispose();
      giveBack();
      rig.removeFromParent();
    }
  };
};
