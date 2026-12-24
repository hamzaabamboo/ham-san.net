import * as THREE from 'three';
import { createFraming } from './framing';
import { kennelOf } from './kennel';
import type { Vec, Quat } from './plush-body';
import { createPops } from './pops';
import { button, chord, coarse, say, toggle } from './stage';
import { playBrush, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const stand = new THREE.Vector3(1.12, 1.06, -0.42);
const palm = 0.032;
const press = 0.009;
const reachAhead = 0.9;
const rising = 0.85;
const nearest = 0.55;
const farthest = 1.25;
const restless = 0.45;
const strokeForPat = 0.16;
const strokeKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

type Touch = { point: THREE.Vector3; index: number; depth: number };

export const dog = (context: PlayContext): PlaySession => {
  const { camera, room, stats, controls, later } = context;
  const copy = context.copy.dog;
  const kennel = kennelOf(room);
  if (!kennel) throw new Error('The dog is not ready');
  const { body, coat } = kennel;
  const framing = createFraming(context, {
    center: stand.clone().add(new THREE.Vector3(0, 0.055, 0)),
    direction: new THREE.Vector3(0.05, -0.14, -1),
    width: 0.42,
    height: 0.42,
    distance: reachAhead,
    aperture: 1.1
  });
  const pops = createPops(context);
  const raycaster = new THREE.Raycaster();
  const touchy = coarse();
  const { damp, clamp } = THREE.MathUtils;

  const turn = new THREE.Quaternion();
  const spin = new THREE.Vector2();
  const added = new THREE.Quaternion();
  const across = new THREE.Vector3();
  const upright = new THREE.Vector3(0, 1, 0);
  const pointer = new THREE.Vector2();
  const eye = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const goalEye = new THREE.Vector3();
  const start = new THREE.Vector3();
  const startTurn = new THREE.Quaternion();
  const facing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.12);
  const keys = new Set<string>();
  let held = true;
  let raised = 0;
  let zoom = 1;
  let closer = 1;
  let follow = 0;
  let pointed = false;
  let idle = Infinity;
  let turning: THREE.Vector2 | undefined;
  let grabbed: number | undefined;
  let stroking = false;
  let palmAt: THREE.Vector3 | undefined;
  let stroked = 0;
  let pats = 0;
  let squeezing = false;
  let grip = 0;
  let patting = 0;
  let thud = 0;
  let over = false;
  let shade = 0;

  const hitAt = (ndc: THREE.Vector2): Touch | undefined => {
    raycaster.setFromCamera(ndc, camera);
    const { origin, direction } = raycaster.ray;
    let best: Touch | undefined;
    for (let i = 0; i < body.count; i++) {
      across.fromArray(body.at, i * 3).sub(origin);
      const along = across.dot(direction);
      const wide = body.radii[i] * 1.5;
      const aside = across.lengthSq() - along * along;
      if (along < 0 || aside > wide * wide) continue;
      const depth = along - Math.sqrt(wide * wide - aside);
      if (best && best.depth < depth) continue;
      best = { depth, index: i, point: origin.clone().addScaledVector(direction, depth) };
    }
    return best;
  };

  const render = () => {
    say(stats, copy.pats.replace('{n}', String(pats)));
    choice.textContent = held ? copy.drop : copy.lift;
    patter.disabled = !held;
  };
  const love = () => {
    pats += 1;
    const top = new THREE.Vector3(...body.middle).add(new THREE.Vector3(0, 0.17, 0));
    if (pats % 5 === 0) {
      pops.pop('♥', top, true);
      playTone(660, 0.16, 0.05, 0, 880);
    }
    render();
  };
  const lift = () => {
    held = true;
    raised = 0;
    grabbed = undefined;
    body.release();
    start.fromArray(body.middle);
    startTurn.fromArray(body.turns, 0);
    turn.copy(startTurn);
    playTone(300, 0.12, 0.05, 0, 420);
    kennel.wake();
    render();
  };
  const drop = () => {
    held = false;
    turning = undefined;
    patting = 0;
    body.hold();
    kennel.wake();
    playTone(420, 0.16, 0.04, 0, 210);
    render();
  };
  const squeeze = (on: boolean) => {
    if (squeezing === on) return;
    squeezing = on;
    squeezer.setAttribute('aria-pressed', String(on));
    kennel.wake();
    if (on) playTone(1150, 0.17, 0.07, 0, 1720);
    else playTone(1500, 0.14, 0.05, 0, 900);
  };

  const squeezer = toggle(copy.squeeze, false, () => {});
  const squish = (on: boolean) => (event: Event) => {
    event.preventDefault();
    squeeze(on);
  };
  squeezer.addEventListener('pointerdown', squish(true));
  for (const end of ['pointerup', 'pointerleave', 'pointercancel', 'blur'])
    squeezer.addEventListener(end, squish(false));
  squeezer.addEventListener('click', (event) => {
    if (event.detail) return squeezer.setAttribute('aria-pressed', 'false');
    squeeze(true);
    window.setTimeout(() => squeeze(false), 420);
  });
  const pet = () => {
    if (held) patting ||= 1;
  };
  const patter = button(copy.pet, pet);
  const choice = button(copy.drop, () => (held ? drop() : lift()));
  controls.append(patter, squeezer, choice);

  const onWheel = (event: WheelEvent) => {
    if (event.target instanceof HTMLCanvasElement)
      zoom = clamp(zoom * Math.exp(event.deltaY * 0.0012), nearest, farthest);
  };
  window.addEventListener('wheel', onWheel, { passive: true });
  const letKeysGo = () => {
    keys.clear();
    squeeze(false);
  };
  window.addEventListener('blur', letKeysGo);

  const turnBy = (x: number, y: number) => {
    turn.premultiply(added.setFromAxisAngle(upright, x));
    turn.premultiply(added.setFromAxisAngle(framing.right, y));
  };
  const palmFor = (touch: Touch) =>
    touch.point.clone().addScaledVector(raycaster.ray.direction, press - palm);

  const stroke = (dt: number) => {
    let spot: THREE.Vector3 | undefined;
    if (patting > 0) {
      const sweep = Math.sin((1 - patting) * Math.PI * 4);
      const face = new THREE.Vector3(...body.middle).add(new THREE.Vector3(sweep * 0.05, 0.13, 0));
      const seen = face.project(camera);
      const touch = hitAt(new THREE.Vector2(seen.x, seen.y));
      patting = Math.max(0, patting - dt / 1.5);
      if (touch) spot = palmFor(touch);
    } else {
      const wants = held && pointed && !turning && (touchy ? stroking : idle < restless);
      const touch = wants ? hitAt(pointer) : undefined;
      if (touch) spot = palmFor(touch);
    }
    if (!spot) {
      palmAt = undefined;
      body.hand();
      return;
    }
    const last = palmAt ?? spot;
    const next = palmAt ? last.clone().lerp(spot, 1 - Math.exp(-26 * dt)) : spot;
    const way = next.clone().sub(last);
    const length = way.length();
    body.hand({ at: next.toArray() as Vec, radius: palm, moved: way.toArray() as Vec });
    palmAt = next;
    if (length < 1e-4) return;
    const down = -way.y / length;
    const contact = next.clone().addScaledVector(raycaster.ray.direction, palm);
    coat.ruffle(contact.toArray() as Vec, 0.019, Math.abs(down) < 0.25 ? 0.6 : Math.sign(down));
    if (!body.touched) return;
    stroked += length;
    if (stroked < strokeForPat) return;
    stroked = 0;
    playBrush(0.16, 0.035);
    love();
  };

  const holdUp = (dt: number) => {
    raised = Math.min(1, raised + dt / rising);
    const eased = THREE.MathUtils.smootherstep(raised, 0, 1);
    if (raised < 1 && !turning) turn.slerpQuaternions(startTurn, facing, eased);
    else if (!turning) {
      const pace = Math.exp(-2.1 * dt);
      const key = (name: string) => Number(keys.has(name));
      spin.x += (key('ArrowRight') - key('ArrowLeft')) * 9 * dt;
      spin.y += (key('ArrowDown') - key('ArrowUp')) * 9 * dt;
      turnBy(spin.x * dt, spin.y * dt);
      spin.multiplyScalar(pace);
    }
    const spot = start.clone().lerp(stand, eased);
    spot.y += Math.sin(Math.PI * eased) * 0.1;
    body.hold({
      at: spot.toArray() as Vec,
      turn: turn.toArray() as Quat,
      pull: THREE.MathUtils.lerp(0.18, 0.5, eased)
    });
    stroke(dt);
    body.step(dt, 3.4 * eased);
    coat.drape();
  };
  const letFall = (dt: number) => {
    body.hand();
    if (grabbed !== undefined) {
      raycaster.setFromCamera(pointer, camera);
      const { origin, direction } = raycaster.ray;
      const { forward } = framing;
      const reach = follow / Math.max(0.2, direction.dot(forward));
      const to = origin.clone().addScaledVector(direction, reach);
      to.y = Math.max(0.03, to.y);
      body.drag(to.toArray() as Vec);
      kennel.wake();
    }
    if (kennel.asleep && !squeezing) return;
    kennel.fall(dt);
    thud -= dt;
    if (body.impact > 0.9 && thud < 0) {
      const loud = Math.min(1, body.impact / 4);
      playTone(150, 0.13, 0.16 * loud, 0, 62);
      playBrush(0.12, 0.05 * loud);
      thud = 0.12;
    }
  };

  const seat = framing.pose;
  eye.copy(seat.position);
  aim.copy(seat.lookAt);
  let mine: (() => boolean) | undefined;
  const take = () => {
    mine = kennel.claim();
    start.fromArray(body.middle);
    startTurn.fromArray(body.turns, 0);
    turn.copy(startTurn);
  };
  render();

  return {
    intro: touchy ? copy.touchIntro : copy.intro,
    get cursor() {
      if (turning || grabbed !== undefined) return 'grabbing';
      return over ? 'grab' : 'default';
    },
    get casts() {
      return !held && !kennel.asleep;
    },
    get pose() {
      const { fov, aperture } = framing.pose;
      return { position: eye, lookAt: aim, fov, aperture: held ? aperture : 0.35, dim: shade };
    },
    update(dt) {
      if (!mine) take();
      framing.tick(dt);
      idle += dt;
      grip = damp(grip, Number(squeezing), 16, dt);
      body.squeeze(grip);
      closer = damp(closer, zoom, 9, dt);
      if (held) holdUp(dt);
      else letFall(dt);
      coat.smooth(dt);
      const { position, lookAt } = framing.pose;
      if (held) {
        goalEye.copy(lookAt).addScaledVector(framing.forward, -reachAhead * closer);
        const ease = 1 - Math.exp(-6 * dt);
        eye.lerp(goalEye, ease);
        aim.lerp(lookAt, ease);
      } else if (grabbed === undefined) {
        const [x, y, z] = body.middle;
        const offset = position.clone().sub(lookAt).multiplyScalar(closer);
        goalEye.set(x + offset.x * 0.6, Math.max(0.72, y + 0.62), z + 0.78 * closer);
        goalEye.x = clamp(goalEye.x, -0.5, 2.6);
        goalEye.z = clamp(goalEye.z, -0.9, 1.4);
        const ease = 1 - Math.exp(-2.6 * dt);
        eye.lerp(goalEye, ease);
        const side = lookAt.clone().sub(framing.subject.center);
        aim.lerp(new THREE.Vector3(x, y, z).add(side), 1 - Math.exp(-7 * dt));
      }
      shade = damp(shade, held ? 0.72 * raised : 0, 4, dt);
    },
    pointerDown(ndc) {
      pointer.copy(ndc);
      pointed = true;
      idle = 0;
      const touch = hitAt(ndc);
      if (!held) {
        if (!touch) return;
        grabbed = touch.index;
        follow = raycaster.ray.direction.dot(framing.forward) * touch.depth;
        body.grip(touch.index, 0.05, touch.point.toArray() as Vec);
        kennel.wake();
        playBrush(0.1, 0.03);
        return;
      }
      stroking = touchy && Boolean(touch);
      if (!stroking) turning = ndc.clone();
      spin.set(0, 0);
    },
    pointerMove(ndc) {
      pointed = true;
      idle = 0;
      if (turning) {
        const x = (ndc.x - turning.x) * camera.aspect * 2.3;
        const y = (turning.y - ndc.y) * 2.3;
        turnBy(x, y);
        spin.lerp(new THREE.Vector2(x * 60, y * 60), 0.35);
        turning.copy(ndc);
      }
      pointer.copy(ndc);
      over = Boolean(hitAt(ndc));
    },
    pointerUp() {
      turning = undefined;
      stroking = false;
      if (grabbed === undefined) return;
      grabbed = undefined;
      body.release();
    },
    keyDown(event) {
      if (chord(event)) return false;
      if (event.code === 'Space') squeeze(true);
      else if (event.code === 'Enter') {
        if (!event.repeat) (held ? drop : lift)();
      } else if (event.key.toLowerCase() === 'p') pet();
      else if (event.key === '+' || event.key === '=') zoom = Math.max(nearest, zoom / 1.1);
      else if (event.key === '-') zoom = Math.min(farthest, zoom * 1.1);
      else if (strokeKeys.includes(event.key)) keys.add(event.key);
      else return false;
      return true;
    },
    keyUp(event) {
      if (event.code === 'Space') squeeze(false);
      return keys.delete(event.key);
    },
    probe: () => ({
      held,
      pats,
      grabbed,
      turn: turn.toArray(),
      middle: body.middle,
      seen: new THREE.Vector3(...body.middle).project(camera).toArray(),
      pace: body.pace,
      asleep: kennel.asleep
    }),
    dispose() {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', letKeysGo);
      framing.dispose();
      pops.dispose();
      body.hand();
      body.release();
      body.squeeze(0);
      if (!mine) return;
      const ours = mine;
      const step = held ? kennel.goHome() : undefined;
      later((delta) => {
        if (!ours()) return false;
        coat.smooth(delta);
        const busy = step ? step(delta) : (kennel.fall(delta), !kennel.asleep);
        if (!busy) kennel.rest();
        return busy;
      });
    }
  };
};
