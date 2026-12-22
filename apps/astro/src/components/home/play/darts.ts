import * as THREE from 'three';
import {
  dartScore,
  launchVelocity,
  newLeg,
  nextTurn,
  swayAt,
  swayRadius,
  throwDart,
  turnOver,
  type Bed
} from './darts-rules';
import { createDots } from './dots';
import { createFraming } from './framing';
import { createPops } from './pops';
import { button, calm, chord, coarse, findNode, requireNode, say, toggle, token } from './stage';
import { playNotes, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const board = new THREE.Vector3(0.795, 1.54, -1.7425);
const boardEdge = 0.2236;
const gravity = 5;
const flightTime = 0.3;
const tail = new THREE.Vector3(0, 1, 0);
const arcDots = 18;
let helping = true;

type Flight = {
  dart: THREE.Object3D;
  from: THREE.Vector3;
  velocity: THREE.Vector3;
  time: number;
  target: THREE.Vector3;
  falling: boolean;
};

export const darts = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy.darts;
  const touch = coarse();
  const template = requireNode(room, 'Dart 1');
  const scale = template.getWorldScale(new THREE.Vector3());
  const parked = ['Dart 4', 'Dart 5', 'Dart 6']
    .map((name) => findNode(room, name))
    .filter((node) => node !== undefined);
  parked.forEach((node) => (node.visible = false));
  const makeDart = () => {
    const dart = template.clone(true);
    dart.scale.copy(scale);
    dart.traverse((part) => (part.castShadow = false));
    scene.add(dart);
    return dart;
  };
  const framing = createFraming(context, {
    center: board,
    direction: new THREE.Vector3(0, 0, -1),
    width: 0.53,
    height: 0.6,
    distance: 1.75
  });
  const pops = createPops(context);
  const amber = token(stats, '--atelier-accent');
  const helper = new THREE.Group();
  const overlay = (opacity: number) =>
    new THREE.MeshBasicMaterial({
      color: amber,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false
    });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 1, 48), overlay(0.95));
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0024, 20), overlay(1));
  const arc = createDots(arcDots, 0.0032, amber, 0.4);
  ring.renderOrder = dot.renderOrder = 20;
  helper.add(ring, dot, arc.mesh);
  helper.visible = false;
  scene.add(helper);
  const lamp = () => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0));
    mesh.position.copy(board);
    mesh.position.z += 0.0008;
    mesh.renderOrder = 10;
    mesh.visible = false;
    let lit: Bed | undefined;
    scene.add(mesh);
    return {
      mesh,
      show(bed: Bed | undefined, opacity: number) {
        mesh.visible = Boolean(bed) && opacity > 0.01;
        mesh.material.opacity = opacity;
        if (!bed || (lit?.from === bed.from && lit.inner === bed.inner)) return;
        lit = bed;
        mesh.geometry.dispose();
        mesh.geometry = new THREE.RingGeometry(
          bed.inner,
          bed.outer,
          bed.to - bed.from > 1 ? 48 : 10,
          1,
          bed.from,
          bed.to - bed.from
        );
      }
    };
  };
  const aimed = lamp();
  const struck = lamp();
  const label = pops.tag('room-game-target');

  const raycaster = new THREE.Raycaster();
  const face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -board.z);
  const aim = new THREE.Vector2(0.03, 0.02);
  const keys = new Set<string>();
  const wobbles = new Map<THREE.Object3D, { rest: THREE.Quaternion; time: number }>();
  let grip: { point: THREE.Vector2; aim: THREE.Vector2 } | null = null;
  let hand: THREE.Object3D | null = makeDart();
  let flight: Flight | null = null;
  let stuck: THREE.Object3D[] = [];
  let leg = newLeg();
  let holding = false;
  let held = 0;
  let clock = 0;
  let glow = 0;
  let rest = 0;
  let collect = 0;
  let struckBed: Bed | undefined;

  const render = () => {
    const message = leg.outcome ? ` · ${copy[leg.outcome]}` : '';
    const thrown = leg.darts.length ? ` · ${leg.darts.join(' ')}` : '';
    say(
      stats,
      `${copy.remaining} ${leg.remaining} · ${copy.round} ${leg.round}${thrown}${message}`
    );
  };
  const boardPoint = (ndc: THREE.Vector2) => {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.ray.intersectPlane(face, new THREE.Vector3());
    return hit ? new THREE.Vector2(hit.x - board.x, hit.y - board.y) : null;
  };
  const landing = () => {
    const [x, y] = swayAt(clock, swayRadius(holding ? Math.max(held, 0.001) : 0));
    return new THREE.Vector3(board.x + aim.x + x, board.y + aim.y + y, board.z);
  };
  const orient = (dart: THREE.Object3D, direction: THREE.Vector3) =>
    dart.quaternion.setFromUnitVectors(tail, direction.clone().normalize().negate());
  const launch = (from: THREE.Vector3, to: THREE.Vector3) =>
    new THREE.Vector3(...launchVelocity(from.toArray(), to.toArray(), flightTime, gravity));
  const along = (from: THREE.Vector3, velocity: THREE.Vector3, time: number) =>
    from
      .clone()
      .addScaledVector(velocity, time)
      .add(new THREE.Vector3(0, -0.5 * gravity * time * time, 0));
  const clearDarts = () => {
    stuck.forEach((dart) => dart.removeFromParent());
    stuck = [];
    wobbles.clear();
  };
  const newGame = () => {
    clearDarts();
    flight?.dart.removeFromParent();
    flight = null;
    collect = 0;
    leg = newLeg();
    hand ??= makeDart();
    render();
  };
  const hold = () => {
    if (holding || !hand || flight || collect > 0) return;
    holding = true;
    held = 0;
  };
  const release = () => {
    if (!holding) return;
    const target = landing();
    holding = false;
    if (!hand) return;
    const from = hand.position.clone();
    flight = { dart: hand, from, velocity: launch(from, target), time: 0, target, falling: false };
    hand = null;
    playTone(520, 0.16, 0.04, 0, 180);
  };
  const score = (point: THREE.Vector3) => {
    const hit = dartScore(point.x - board.x, point.y - board.y);
    leg = throwDart(leg, hit, copy.miss);
    struckBed = hit.bed;
    glow = hit.points ? 1 : 0;
    rest = 0.7;
    const above = point.clone().add(new THREE.Vector3(0.055, 0.035, 0));
    const text =
      hit.points && hit.label !== String(hit.points) ? `${hit.label} · ${hit.points}` : hit.label;
    pops.pop(text || copy.miss, above);
    playTone(130, 0.09, 0.14, 0, 70);
    if (hit.points > 20) playNotes([660, 880 + hit.points * 4], 0.07, 0.05);
    else if (hit.points) playTone(440 + hit.points * 8, 0.08, 0.05, 0.03);
    if (leg.outcome === 'win') {
      playNotes([523, 659, 784, 1047, 1319]);
      pops.pop(copy.win, board.clone().add(new THREE.Vector3(0, 0.12, 0)), true);
    } else if (leg.outcome === 'bust') {
      playTone(220, 0.35, 0.07, 0.08, 90);
      pops.pop(copy.bust, board.clone(), true);
    } else if (leg.darts.length === 3)
      pops.pop(String(leg.scored), board.clone().add(new THREE.Vector3(0, 0.12, 0)), true);
    if (turnOver(leg)) collect = 1.5;
    else hand = makeDart();
    render();
  };
  const fly = (dt: number) => {
    if (!flight) return;
    const { dart, from, velocity, target } = flight;
    flight.time += dt;
    if (!flight.falling) {
      const time = Math.min(flight.time, flightTime);
      const direction = velocity.clone().add(new THREE.Vector3(0, -gravity * time, 0));
      dart.position.copy(along(from, velocity, time));
      orient(dart, direction);
      if (flight.time < flightTime) return;
      if (Math.hypot(target.x - board.x, target.y - board.y) <= boardEdge) {
        dart.position.copy(target).addScaledVector(direction.normalize(), 0.012);
        wobbles.set(dart, { rest: dart.quaternion.clone(), time: 0 });
        stuck.push(dart);
        flight = null;
        score(target);
        return;
      }
      playTone(900, 0.05, 0.06, 0, 500);
      flight = {
        ...flight,
        falling: true,
        time: 0,
        from: dart.position.clone(),
        velocity: new THREE.Vector3(direction.x * 0.06, 0.3, 0.75)
      };
      return;
    }
    dart.position.copy(along(from, velocity, flight.time));
    dart.rotateX(dt * 11);
    if (dart.position.y > 0.02) return;
    dart.position.y = 0.02;
    orient(dart, new THREE.Vector3(1, 0, 0.4));
    stuck.push(dart);
    flight = null;
    playTone(300, 0.05, 0.05, 0, 160);
    score(target);
  };
  const poseHand = (dt: number) => {
    if (!hand) return;
    const place = framing.place(touch ? 0.7 : 0.66, touch ? 0.86 : 0.78, 0.62);
    const pull = holding ? Math.min(0.07, held * 0.16) : 0;
    const direction = launch(place, landing()).normalize();
    place.addScaledVector(direction, -pull);
    hand.position.lerp(place, hand.position.lengthSq() ? Math.min(1, dt * 18) : 1);
    orient(hand, direction);
  };
  const guide = () => {
    const target = landing();
    const on = helping && Boolean(hand) && collect <= 0 && (holding || rest <= 0);
    helper.visible = on;
    const hit = dartScore(target.x - board.x, target.y - board.y);
    aimed.show(on ? hit.bed : undefined, 0.3);
    if (!on || !hand) {
      label.hide();
      return;
    }
    const radius = 0.0075 + swayRadius(holding ? held : 0) * 1.15;
    ring.position.copy(target).setZ(board.z + 0.004);
    ring.scale.setScalar(radius);
    dot.position.copy(ring.position);
    label.show(
      hit.label || copy.miss,
      target.clone().add(new THREE.Vector3(radius + 0.012, radius, 0))
    );
    const velocity = launch(hand.position, target);
    for (let i = 0; i < arcDots; i++) {
      const t = (i + 1.5) / (arcDots + 1);
      arc.set(i, along(hand.position, velocity, t * flightTime), 0.45 + 0.75 * t);
    }
  };

  const helperButton = toggle(copy.helper, helping, (on) => {
    helping = on;
  });
  controls.append(helperButton, button(copy.newGame, newGame));
  render();
  poseHand(0);
  return {
    get pose() {
      return framing.pose;
    },
    get cursor() {
      return helping ? 'none' : 'crosshair';
    },
    intro: touch ? copy.touchIntro : copy.intro,
    update: (dt) => {
      framing.tick(dt);
      clock += dt * (calm(stats) ? 0.5 : 1);
      if (holding) held += dt;
      const pace = 0.16 * dt;
      aim.x += (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * pace;
      aim.y += (Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))) * pace;
      aim.clampLength(0, 0.29);
      if (collect > 0) {
        collect -= dt;
        if (collect <= 0) {
          clearDarts();
          leg = nextTurn(leg);
          hand ??= makeDart();
          render();
        }
      }
      poseHand(dt);
      fly(dt);
      wobbles.forEach((wobble, dart) => {
        wobble.time += dt;
        const swing = calm(stats)
          ? 0
          : 0.09 * Math.exp(-9 * wobble.time) * Math.sin(wobble.time * 70);
        dart.quaternion
          .copy(wobble.rest)
          .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), swing));
        if (wobble.time > 0.6) wobbles.delete(dart);
      });
      rest = Math.max(0, rest - dt);
      glow = Math.max(0, glow - dt / 1.5);
      struck.show(struckBed, Math.min(1, glow * 2) * 0.85);
      guide();
    },
    pointerDown: (ndc) => {
      const point = boardPoint(ndc);
      if (point && touch) grip = { point, aim: aim.clone() };
      else if (point) aim.copy(point);
      hold();
    },
    pointerMove: (ndc) => {
      const point = boardPoint(ndc);
      if (!point) return;
      if (!touch) aim.copy(point);
      else if (grip) aim.copy(grip.aim).add(point.sub(grip.point).multiplyScalar(0.8));
      aim.clampLength(0, 0.29);
    },
    pointerUp: () => {
      grip = null;
      release();
    },
    keyDown: (event) => {
      if (chord(event)) return false;
      if (event.key.startsWith('Arrow')) {
        keys.add(event.key);
        return true;
      }
      if (event.key.toLowerCase() === 'h') {
        if (!event.repeat) helperButton.click();
        return true;
      }
      if (event.key !== ' ') return false;
      if (!event.repeat) hold();
      return true;
    },
    keyUp: (event) => {
      keys.delete(event.key);
      if (event.key !== ' ') return false;
      release();
      return true;
    },
    probe: () => ({ leg, landing: landing().toArray(), held, flying: Boolean(flight), collect }),
    dispose: () => {
      framing.dispose();
      pops.dispose();
      clearDarts();
      hand?.removeFromParent();
      flight?.dart.removeFromParent();
      helper.removeFromParent();
      for (const { mesh } of [aimed, struck]) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      arc.dispose();
      for (const part of [ring, dot]) {
        part.geometry.dispose();
        part.material.dispose();
      }
      parked.forEach((node) => (node.visible = true));
    }
  };
};
