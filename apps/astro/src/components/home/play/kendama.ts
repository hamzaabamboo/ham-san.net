import * as THREE from 'three';
import { createDots } from './dots';
import { createFraming } from './framing';
import {
  aimed,
  ballRadius,
  canPull,
  landingX,
  newKendama,
  pull,
  ropeLength,
  seats,
  stepKendama,
  tricks,
  type KendamaEvent,
  type Trick
} from './kendama-physics';
import { createPops } from './pops';
import { createRing } from './ring';
import { createRope } from './rope';
import { borrow, button, calm, chord, coarse, requireNode, say, token } from './stage';
import { playNotes, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const origin = new THREE.Vector3(2.08, 1.4, -0.85);
const hole = new THREE.Vector3(-0.35, 0.62, 0.55).normalize();
const lean = 0.24;
const turns: Record<Trick, number> = {
  big: 0,
  small: Math.PI,
  base: Math.PI / 2,
  spike: -Math.PI / 2
};
const nearestTurn = (from: number, to: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

export const kendama = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy.kendama;
  const touch = coarse();
  room.updateMatrixWorld(true);
  const ken = requireNode(room, 'Kendama ken');
  const ball = requireNode(room, 'Kendama tama');
  const cord = requireNode(room, 'Kendama string');
  if (!(cord instanceof THREE.Mesh)) throw new Error('Kendama string mesh is missing');
  const giveBack = borrow(scene, [ken, ball]);
  cord.visible = false;
  const framing = createFraming(context, {
    center: origin.clone().add(new THREE.Vector3(0, -0.04, 0)),
    direction: new THREE.Vector3(0, -0.17, -1),
    width: 0.52,
    height: 0.76,
    distance: 0.95,
    aperture: 0.38
  });
  const pops = createPops(context);
  const rope = createRope(cord.material as THREE.Material, ropeLength, 0.0011);
  scene.add(rope.mesh);
  const amber = token(stats, '--atelier-accent');
  const glow = (opacity: number) =>
    new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity, depthWrite: false });
  const spot = createRing(ballRadius, 0.0019, amber);
  spot.group.rotation.x = Math.PI / 2;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(ballRadius * 0.95, 40).rotateX(-Math.PI / 2),
    glow(0.16)
  );
  const trail = createDots(10, 0.003, amber, 0.95);
  const marker = new THREE.Group();
  marker.add(spot.group, disc, trail.mesh);
  scene.add(marker);

  const game = newKendama();
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -origin.z);
  const keys = new Set<string>();
  const kenQuaternion = new THREE.Quaternion();
  const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), lean);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const holeDown = new THREE.Quaternion().setFromUnitVectors(hole, new THREE.Vector3(0, -1, 0));
  let turn = turns.big;
  let ballLean = 0;
  let front = 0.07;
  let jerk = 1;
  let bump = 1;
  let grip: { at: THREE.Vector2; hand: THREE.Vector2; moved: boolean } | null = null;
  let trace: { x: number; y: number; time: number }[] = [];
  let started = false;
  const hint = pops.tag('room-game-hint');

  const chips = tricks.map((trick) =>
    button(copy[trick], () => {
      game.trick = trick;
      render();
    })
  );
  const render = () => {
    const next = `${copy.next} ${copy[game.trick]}`;
    say(stats, `${copy.streak} ${game.streak} · ${copy.best} ${game.best} · ${next}`);
    chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(tricks[i] === game.trick)));
  };
  const toss = (strength: number) => {
    if (!pull(game, strength)) return;
    jerk = 0;
    trace = [];
    playTone(240, 0.16, 0.05, 0, 520);
    playTone(1400, 0.02, 0.02, 0.05);
    render();
  };
  const ballWorld = () => origin.clone().add(new THREE.Vector3(game.ball.x, game.ball.y, 0));
  const react = (event: KendamaEvent) => {
    if (event.kind === 'land') {
      bump = 0;
      const lift = 2 ** (Math.min(12, event.streak - 1) / 12);
      playTone(event.trick === 'spike' ? 1250 : 860, 0.06, 0.13, 0, 520);
      playTone(320, 0.11, 0.1, 0.012, 210);
      playNotes(event.full ? [523, 659, 784, 1047] : [523 * lift, 784 * lift], 0.07, 0.045);
      const text = event.full
        ? copy.full
        : event.streak > 1
          ? `${copy[event.trick]} ×${event.streak}`
          : `${copy[event.trick]}!`;
      pops.pop(text, ballWorld().add(new THREE.Vector3(0, 0.055, 0)), event.full);
    } else if (event.kind === 'miss') {
      playTone(event.near ? 420 : 190, 0.09, 0.08, 0, 130);
      pops.pop(event.near ? copy.close : copy.miss, ballWorld());
    }
    render();
  };
  const point = (ndc: THREE.Vector2) => {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.ray.intersectPlane(plane, new THREE.Vector3());
    return hit ? new THREE.Vector2(hit.x - origin.x, hit.y - origin.y) : null;
  };
  const steer = (x: number, y: number) => {
    game.goal.x = THREE.MathUtils.clamp(x, -0.21, 0.21);
    game.goal.y = THREE.MathUtils.clamp(y * 0.35, -0.045, 0.045);
  };
  const feel = (at: THREE.Vector2) => {
    const now = performance.now();
    trace = [...trace.filter((mark) => now - mark.time < 130), { x: at.x, y: at.y, time: now }];
    const first = trace[0];
    const rise = at.y - first.y;
    const seconds = Math.max(0.016, (now - first.time) / 1000);
    if (rise < 0.045 || rise < Math.abs(at.x - first.x) * 0.8 || rise / seconds < 0.5) return;
    if (!canPull(game)) return;
    if (grip) grip.moved = true;
    toss((rise / seconds - 0.5) / 1.6);
  };

  const draw = (dt: number) => {
    const still = calm(stats);
    const flying = game.phase === 'flight';
    const aim = game.phase === 'seated' ? game.seat : game.trick;
    turn = THREE.MathUtils.damp(turn, nearestTurn(turn, turns[aim]), flying ? 13 : 11, dt);
    jerk = Math.min(1, jerk + dt / 0.24);
    bump = Math.min(1, bump + dt / 0.5);
    const tug = still ? 0 : Math.sin(jerk * Math.PI) * 0.035;
    const dip = still ? 0 : -0.02 * Math.exp(-6 * bump) * Math.sin(bump * 13);
    const rock = still ? 0 : 0.075 * Math.exp(-5 * bump) * Math.sin(bump * 21);
    kenQuaternion.setFromAxisAngle(zAxis, turn + rock * (bump < 1 ? 1 : 0));
    ken.quaternion.copy(tilt).multiply(kenQuaternion);
    ken.position.set(origin.x + game.hand.x, origin.y + game.hand.y + tug + dip, origin.z);
    const seated = new THREE.Vector3(0, seats[aim], 0).applyQuaternion(tilt);
    const passing =
      game.phase === 'missed' ||
      game.phase === 'hang' ||
      (flying && game.ball.vy > 0 && game.ball.y < game.hand.y + seats[aim]);
    front = THREE.MathUtils.damp(front, passing ? 0.066 : seated.z, passing ? 16 : 12, dt);
    if (game.phase === 'seated') {
      front = seated.z;
      const press = still ? 0 : 0.004 * Math.exp(-7 * bump) * Math.cos(bump * 24);
      ball.position
        .set(0, seats[aim] + press, 0)
        .applyAxisAngle(zAxis, rock * (bump < 1 ? 1 : 0))
        .applyQuaternion(tilt)
        .add(ken.position);
    } else ball.position.set(origin.x + game.ball.x, origin.y + game.ball.y, origin.z + front);
    const hanging = game.phase === 'hang' || game.phase === 'missed';
    const away = hanging
      ? Math.atan2(game.ball.x - game.hand.x, Math.max(0.05, game.hand.y - game.ball.y))
      : flying
        ? -game.ball.vx * 0.5
        : 0;
    ballLean = THREE.MathUtils.damp(ballLean, away, 9, dt);
    ball.quaternion
      .setFromAxisAngle(zAxis, ballLean)
      .multiply(game.phase === 'seated' ? tilt : new THREE.Quaternion())
      .multiply(holeDown);
    const top = hole
      .clone()
      .applyQuaternion(ball.quaternion)
      .multiplyScalar(-0.0296)
      .add(ball.position);
    const anchor = new THREE.Vector3(-0.004, 0, 0.013)
      .applyQuaternion(ken.quaternion)
      .add(ken.position);
    if (!started) {
      started = true;
      rope.reset(anchor, top);
    }
    rope.settle(Math.min(dt, 0.04), anchor, top, ball.position, ballRadius + 0.0014);
    rope.draw();
    if (dt > 0 && game.tries === 0 && game.phase === 'hang')
      hint.show(copy.pull, ken.position.clone().add(new THREE.Vector3(0, 0.12, 0)));
    else hint.hide();
    marker.visible = flying;
    if (!flying) return;
    const x = origin.x + THREE.MathUtils.clamp(landingX(game), -0.24, 0.24);
    const y = origin.y + game.hand.y + seats[aim] - ballRadius;
    const ready = aimed(game);
    spot.group.position.set(x, y, origin.z + seated.z);
    disc.position.copy(spot.group.position);
    spot.group.scale.setScalar(ready ? 1.2 : 1);
    spot.fade(1);
    disc.material.opacity = ready ? 0.75 : 0.2;
    for (let i = 0; i < 10; i++)
      trail.set(i, ball.position.clone().lerp(spot.group.position, (i + 1.5) / 11));
  };

  controls.append(...chips);
  render();
  draw(0);
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'none',
    intro: touch ? copy.touchIntro : copy.intro,
    update: (dt) => {
      framing.tick(dt);
      const side = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      if (side) steer(game.goal.x + side * 0.42 * dt, game.goal.y / 0.35);
      if (dt > 0) stepKendama(game, dt).forEach(react);
      draw(dt);
    },
    pointerDown: (ndc) => {
      const at = point(ndc);
      if (!at) return;
      grip = { at, hand: new THREE.Vector2(game.goal.x, game.goal.y / 0.35), moved: false };
      if (!touch) steer(at.x, at.y);
      trace = [{ x: at.x, y: at.y, time: performance.now() }];
    },
    pointerMove: (ndc) => {
      const at = point(ndc);
      if (!at) return;
      if (!touch) steer(at.x, at.y);
      else if (grip) {
        const delta = at.clone().sub(grip.at);
        if (delta.length() > 0.02) grip.moved = true;
        steer(grip.hand.x + delta.x * 1.15, grip.hand.y + delta.y);
      } else return;
      feel(at);
    },
    pointerUp: (ndc) => {
      const at = point(ndc);
      if (at && grip) feel(at);
      if (grip && !grip.moved) toss(0.55);
      grip = null;
    },
    keyDown: (event) => {
      if (chord(event)) return false;
      if (event.key === ' ' || event.key === 'ArrowUp') {
        if (!event.repeat) toss(0.55);
        return true;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        keys.add(event.key);
        return true;
      }
      const chosen = tricks[Number(event.key) - 1];
      if (!chosen) return false;
      game.trick = chosen;
      render();
      return true;
    },
    keyUp: (event) => {
      keys.delete(event.key);
      return event.key === ' ' || event.key.startsWith('Arrow');
    },
    probe: () => ({
      ...game,
      landing: landingX(game),
      aimed: aimed(game),
      origin: origin.toArray()
    }),
    dispose: () => {
      framing.dispose();
      pops.dispose();
      rope.mesh.removeFromParent();
      rope.dispose();
      marker.removeFromParent();
      trail.dispose();
      spot.dispose();
      disc.geometry.dispose();
      disc.material.dispose();
      cord.visible = true;
      giveBack();
    }
  };
};
