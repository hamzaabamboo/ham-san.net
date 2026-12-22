import * as THREE from 'three';
import { createFraming } from './framing';
import { createGlove } from './glove';
import {
  catchWindow,
  createJuggling,
  fumbleTime,
  levelTime,
  type Ball,
  type JugglingEvent,
  type Side
} from './juggling-rhythm';
import { createPops } from './pops';
import { createRing, type Ring } from './ring';
import { borrow, button, calm, chord, coarse, requireNode, say, token } from './stage';
import { playNotes, playTone } from './tone';
import type { PlayContext, PlaySession } from './types';

const origin = new THREE.Vector3(2.08, 1.36, -0.85);
const radius = 0.033;
const handY = -0.2;
const floorY = -0.255;
const heights: Record<number, number> = { 3: 0.44, 4: 0.48, 5: 0.52 };
const tune = [0, 4, 7, 12, 7, 4, 2, 5, 9, 14, 9, 5, -1, 2, 7, 11, 7, 2, 0, 7, 4, 12, 16, 12];
const shells = [0x2f9e5b, 0x8a4bb8, 0xe8772e];
const sign = (side: Side) => (side ? 1 : -1);

type Look = {
  object: THREE.Object3D;
  at: THREE.Vector2;
  velocity: THREE.Vector2;
  squash: number;
  size: number;
  spin: number;
  ring: Ring;
};

const recolour = (source: THREE.Mesh, colour: number) => {
  const clone = source.clone();
  clone.geometry = source.geometry.clone();
  const { color } = clone.geometry.attributes;
  const base = new THREE.Color(0xf0b92e);
  const shell = new THREE.Color(colour);
  for (let i = 0; i < color.count; i++)
    if (Math.abs(color.getY(i) - base.g) > 0.02) color.setXYZ(i, shell.r, shell.g, shell.b);
  return clone;
};

export const juggling = (context: PlayContext): PlaySession => {
  const { scene, room, stats, controls } = context;
  const copy = context.copy.juggling;
  room.updateMatrixWorld(true);
  const originals = [0, 1].map((index) => requireNode(room, `Juggling ball ${index}`));
  const giveBack = borrow(scene, originals);
  const extras = shells.map((colour) => {
    const clone = recolour(originals[0] as THREE.Mesh, colour);
    clone.castShadow = false;
    clone.visible = false;
    scene.add(clone);
    return clone;
  });
  const framing = createFraming(context, {
    center: origin.clone().add(new THREE.Vector3(0, 0.055, 0)),
    direction: new THREE.Vector3(0, -0.13, -1),
    width: 0.54,
    height: 0.76,
    distance: 0.95,
    aperture: 0.38
  });
  const pops = createPops(context);
  const amber = token(stats, '--atelier-accent');
  const gloves = ([0, 1] as Side[]).map((side) => {
    const glove = createGlove(side);
    glove.rotation.x = -0.5;
    scene.add(glove);
    return { glove, at: new THREE.Vector2(sign(side) * 0.13, handY), grab: 0, shake: 0 };
  });
  const looks: Look[] = [...originals, ...extras].map((object, id) => {
    const ring = createRing(1, 0.05, amber);
    ring.fade(0);
    scene.add(ring.group);
    return {
      object,
      at: new THREE.Vector2((id % 2 ? 1 : -1) * 0.13, handY),
      velocity: new THREE.Vector2(),
      squash: 0,
      size: id < 3 ? 1 : 0,
      spin: 0,
      ring
    };
  });
  const hint = pops.tag('room-game-hint');
  const game = createJuggling();
  let excuse = Math.floor(Math.random() * copy.oops.length);

  const throwX = (side: Side) => sign(side) * (game.count === 4 ? 0.075 : 0.088);
  const catchX = (side: Side) => sign(side) * (game.count === 4 ? 0.2 : 0.178);
  const slot = (id: number) => {
    const side = (id % 2) as Side;
    const place = Math.floor(id / 2);
    return new THREE.Vector2(
      sign(side) * (0.148 - place * 0.056),
      handY + (place === 1 ? 0.012 : place === 2 ? 0.034 : 0)
    );
  };
  const arc = (ball: Ball, time: number) => {
    const u = (time - ball.leftAt) / (ball.landsAt - ball.leftAt);
    return new THREE.Vector2(
      THREE.MathUtils.lerp(throwX(ball.from), catchX(ball.side), u),
      handY + 4 * heights[game.count] * u * (1 - u)
    );
  };
  const carried = (ball: Ball) => {
    const start = Math.max(ball.landsAt, ball.caughtAt);
    const u = THREE.MathUtils.clamp((game.time - start) / (ball.throwAt - start), 0, 1);
    const from = arc(ball, start);
    const to = new THREE.Vector2(throwX(ball.side), handY);
    return from
      .lerp(to, u * u * (3 - 2 * u))
      .add(new THREE.Vector2(0, -0.032 * Math.sin(u * Math.PI)));
  };
  const world = (at: THREE.Vector2, z = 0) => origin.clone().add(new THREE.Vector3(at.x, at.y, z));

  const render = () => {
    const goal = game.goal ? ` · ${game.run}/${game.goal}` : '';
    const text =
      game.phase === 'ready'
        ? `${copy.start} · ${copy.best} ${game.best}`
        : `${copy.streak} ${game.streak} · ${copy.best} ${game.best} · ${copy.balls} ${game.count}${goal}`;
    say(stats, text);
  };
  const react = (event: JugglingEvent) => {
    if (event.kind === 'throw') {
      gloves[event.side].grab = 1;
      playTone(150, 0.05, 0.03, 0, 230);
    } else if (event.kind === 'level') {
      playNotes([523, 659, 784, 1047], 0.09);
      pops.pop(copy.more, world(new THREE.Vector2(0, 0.16)), true);
    } else if (event.kind === 'drop') {
      const still = calm(stats);
      looks.forEach((look, id) => {
        const push = id === event.ball ? 0 : (Math.random() - 0.5) * 0.5;
        look.velocity.set(push, still ? 0 : id === event.ball ? -0.5 : 0.25 + Math.random() * 0.4);
      });
      playTone(620, 0.34, 0.08, 0, 110);
      excuse = (excuse + 1) % copy.oops.length;
      pops.pop(copy.oops[excuse], world(new THREE.Vector2(0, 0.05)), true);
      gloves.forEach((hand) => (hand.shake = 1));
    }
  };
  const press = (side?: Side) => {
    if (game.start()) {
      playTone(392, 0.12, 0.05);
      return;
    }
    const { result, ball } = game.press(side);
    if (!ball || result === 'idle') return;
    const hand = gloves[ball.side];
    hand.grab = 1;
    if (result === 'early') {
      hand.shake = 0.6;
      playTone(180, 0.05, 0.04, 0, 140);
      return;
    }
    const note = 262 * 2 ** (tune[(game.catches - 1) % tune.length] / 12);
    playTone(note, 0.24, 0.09);
    if (result === 'perfect') {
      playTone(note * 2, 0.18, 0.035);
      pops.pop(copy.perfect, world(new THREE.Vector2(catchX(ball.side), handY + 0.09)));
    }
    if (game.streak % 10 === 0)
      pops.pop(`×${game.streak}`, world(new THREE.Vector2(0, 0.12)), true);
    looks[ball.id].squash = 1;
    render();
  };

  const tumble = (look: Look, id: number, dt: number) => {
    const left = fumbleTime - game.since;
    if (left < 0.3) {
      look.at.lerp(slot(id), 1 - Math.exp(-20 * dt));
      return;
    }
    look.velocity.y -= 5.2 * dt;
    look.at.addScaledVector(look.velocity, dt);
    look.spin += dt * 9;
    if (look.at.y > floorY || look.velocity.y > 0) return;
    look.at.y = floorY;
    look.velocity.y *= -0.62;
    look.squash = 1;
    playTone(200 + Math.random() * 160, 0.07, 0.05, 0, 120);
  };
  const draw = (dt: number) => {
    const { balls, phase, time } = game;
    const due = game.due();
    if (dt > 0 && phase === 'ready') hint.show(copy.start, world(new THREE.Vector2(0, 0.02)));
    else hint.hide();
    looks.forEach((look, id) => {
      const ball = balls[id];
      const joining = phase === 'level' && id === balls.length;
      const kept = Boolean(ball) && !(phase === 'fumble' && id >= game.count && game.since > 0.45);
      look.size = THREE.MathUtils.damp(look.size, kept || joining ? 1 : 0, 14, dt);
      if (joining) {
        const u = Math.min(1, game.since / (levelTime * 0.8));
        const to = slot(id);
        look.at.set(to.x + (1 - u) * 0.3, to.y + Math.sin(u * Math.PI) * 0.3);
      } else if (ball && (ball.state === 'held' || phase === 'level'))
        look.at.lerp(slot(id), 1 - Math.exp(-16 * dt));
      else if (ball?.state === 'flight') look.at.copy(arc(ball, time));
      else if (ball?.state === 'carried') look.at.copy(carried(ball));
      else if (ball?.state === 'loose') tumble(look, id, dt);
      if (ball?.state === 'flight' && phase === 'play') look.spin += dt * 5;
      look.squash = Math.max(0, look.squash - dt / 0.22);
      const flat = calm(stats) ? 0 : 0.2 * look.squash;
      look.object.visible = look.size > 0.02;
      look.object.position.copy(world(look.at));
      look.object.rotation.set(look.spin, look.spin * 0.35, 0);
      look.object.scale.setScalar(look.size);
      if (flat > 0.01) {
        look.object.rotation.set(0, 0, 0);
        look.object.scale.set(1 + flat * 0.6, 1 - flat, 1 + flat * 0.6).multiplyScalar(look.size);
      }

      const left = ball ? ball.landsAt - time : Infinity;
      const lead = game.beat * 1.7;
      const active =
        phase === 'play' && ball?.state === 'flight' && ball.caughtAt < 0 && left < lead;
      if (!active) return look.ring.fade(0);
      const open = Math.abs(left) <= catchWindow(game.beat);
      const near = 1 - Math.max(0, left) / lead;
      look.ring.group.position.copy(world(new THREE.Vector2(catchX(ball.side), handY), 0.012));
      look.ring.group.scale.setScalar(radius * 1.25 + (1 - near) * 0.085);
      look.ring.fade(open ? 1 : (ball === due ? 0.95 : 0.4) * near);
    });
    gloves.forEach((hand, index) => {
      const side = index as Side;
      const held = balls.find((ball) => ball.state === 'carried' && ball.side === side);
      const next = balls
        .filter((ball) => ball.state === 'flight' && ball.side === side)
        .sort((a, b) => a.landsAt - b.landsAt)[0];
      const rest = new THREE.Vector2(sign(side) * 0.13, handY);
      const goal =
        phase !== 'play'
          ? rest
          : held
            ? looks[held.id].at
            : next
              ? new THREE.Vector2(catchX(side), handY)
              : rest;
      hand.at.lerp(goal, 1 - Math.exp(-(held ? 60 : 16) * dt));
      hand.grab = Math.max(0, hand.grab - dt / 0.2);
      hand.shake = Math.max(0, hand.shake - dt / 0.5);
      const wave = calm(stats) ? 0 : Math.sin(hand.shake * 38) * hand.shake * 0.35;
      hand.glove.position.copy(world(hand.at, -0.026)).add(new THREE.Vector3(0, -0.024, 0));
      hand.glove.rotation.set(-0.42 + hand.grab * 0.3, 0, wave);
      hand.glove.scale.setScalar(1.12);
    });
  };

  controls.append(
    button(copy.reset, () => {
      game.reset();
      render();
    })
  );
  render();
  draw(0);
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'pointer',
    intro: coarse() ? copy.touchIntro : copy.intro,
    update: (dt) => {
      framing.tick(dt);
      game.advance(dt).forEach(react);
      draw(dt);
      render();
    },
    pointerDown: () => press(),
    pointerMove: () => {},
    pointerUp: () => {},
    keyDown: (event) => {
      if (chord(event)) return false;
      const key = event.key.toLowerCase();
      const side = { f: 0, arrowleft: 0, j: 1, arrowright: 1 }[key] as Side | undefined;
      if (side === undefined && key !== ' ') return false;
      if (!event.repeat) press(side);
      return true;
    },
    keyUp: (event) => event.key === ' ',
    probe: () => {
      const due = game.due();
      return {
        phase: game.phase,
        since: game.since,
        count: game.count,
        streak: game.streak,
        due: due && { side: due.side, left: due.landsAt - game.time, key: due.id + due.beat * 10 }
      };
    },
    dispose: () => {
      framing.dispose();
      pops.dispose();
      extras.forEach((extra) => {
        extra.removeFromParent();
        extra.geometry.dispose();
      });
      looks.forEach(({ ring }) => ring.dispose());
      gloves.forEach(({ glove }) => {
        glove.removeFromParent();
        glove.geometry.dispose();
        glove.material.dispose();
      });
      giveBack();
    }
  };
};
