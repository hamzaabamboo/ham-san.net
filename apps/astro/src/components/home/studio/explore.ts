import * as THREE from 'three';
import { isPlayable, startPlay, type PlayId, type PlaySession } from '../room-play';
import { targetDefinitions, type Bindings, type TargetId } from './bindings';
import { bindContent } from './content';
import { bindTargets } from './targets';
import { bindWalk } from './walk';
import { entrance, shot, mixShot, type Shot } from './shots';
import type { World } from './world';
import type { Switches } from './switches';

export const explore = (
  ui: Bindings,
  world: World,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  switches: Switches,
  tour: boolean,
  redraw: () => void
) => {
  const {
    root,
    exitButton,
    entry,
    lightControl,
    lieDownButton,
    closetButton,
    signal,
    reticle,
    hint,
    playControls,
    playHud,
    playStats,
    playTitle,
    playIntro,
    playExit,
    playPage,
    copy,
    panel
  } = ui;
  const canvas = renderer.domElement;
  let entered = false;
  let resting = false;
  let reading = false;
  let active: Shot = entrance();
  let fixed: Shot | undefined;
  let source: HTMLElement | null = null;
  let play: { id: PlayId; session: PlaySession; active: boolean } | null = null;
  let transition: { from: Shot; started: number; duration: number; complete?: () => void } | null =
    null;
  const enabled = () => entered && !reading && !resting && !play && !transition;
  const content = bindContent(ui, () => {
    reading = false;
    fixed = undefined;
    delete root.dataset.roomExamine;
    if (entered) move(420);
  });
  const targets = bindTargets(
    ui,
    world,
    camera,
    renderer,
    switches,
    content,
    select,
    enabled,
    redraw
  );
  const walk = bindWalk(
    ui,
    world,
    canvas,
    targets,
    {
      enabled,
      select,
      play: () => (play?.active ? play.session : undefined),
      escape: () => {
        if (play) stopPlay();
        else if (resting) rest();
        else if (reading || panel.open) content.closePanel();
        else walk.release();
      }
    },
    redraw
  );

  let inertElements: HTMLElement[] = [];
  const setPageInert = (inert: boolean) => {
    inertElements.forEach((element) => element.removeAttribute('inert'));
    inertElements = [];
    if (!inert) return;
    const content = root.querySelector<HTMLElement>('.room-tour-content');
    if (content) inertElements.push(content);
    let current: HTMLElement = root;
    while (current.parentElement && current !== document.body) {
      Array.from(current.parentElement.children).forEach((sibling) => {
        if (sibling !== current && sibling instanceof HTMLElement && !sibling.hasAttribute('inert'))
          inertElements.push(sibling);
      });
      current = current.parentElement;
    }
    inertElements.forEach((element) => element.setAttribute('inert', ''));
  };

  const move = (duration: number, complete?: () => void) => {
    transition = { from: active, started: performance.now(), duration, complete };
    targets.setHint();
    redraw();
  };

  const clearPlay = () => {
    if (!play) return;
    play.session.dispose();
    play = null;
    playHud.hidden = true;
    playControls.replaceChildren();
    world.keyboard.held.clear();
    delete root.dataset.roomPlay;
    canvas.style.cursor = 'grab';
  };
  const stopPlay = () => {
    clearPlay();
    fixed = undefined;
    move(420, () => canvas.focus({ preventScroll: true }));
  };
  const start = (id: PlayId) => {
    const { scene, room } = world;
    playControls.replaceChildren();
    playStats.textContent = '';
    playTitle.textContent = content.labelFor(id);
    let session: PlaySession;
    try {
      session = startPlay(id, {
        scene,
        camera,
        room,
        stats: playStats,
        controls: playControls,
        copy: copy.play
      });
    } catch (error) {
      console.error('Room interaction failed', id, error);
      playControls.replaceChildren();
      playStats.textContent = '';
      hint.textContent = copy.playFailed;
      hint.hidden = false;
      return;
    }
    playIntro.textContent = session.intro;
    play = { id, session, active: false };
    root.dataset.roomPlay = id;
    playHud.hidden = false;
    canvas.style.cursor = 'none';
    fixed = shot(session.pose.position.toArray(), session.pose.lookAt.toArray(), 62, 0, 0, 0);
    move(520, () => {
      if (play?.session === session) play.active = true;
    });
  };
  const inspect = (id: TargetId) => {
    reading = true;
    root.dataset.roomExamine = id;
    const target = world.navigation.targets[id];
    if (target) {
      const eye = target.camera ?? walk.view.eye.toArray();
      fixed = shot(eye, target.position, 55, 0, 0.48, -0.267);
    }
    move(490, () => void content.loadContent(id));
  };
  const rest = () => {
    if (!resting && !enabled()) return;
    walk.release();
    resting = !resting;
    lieDownButton.setAttribute('aria-pressed', String(resting));
    if (!resting) {
      delete root.dataset.roomResting;
      fixed = undefined;
      move(440);
      return;
    }
    root.dataset.roomResting = 'true';
    fixed = shot([1.895, 0.49, 0.527], [-1.56, 1.07, -0.91], 64, 0.045, 0.16, 0);
    move(620, () => {
      hint.textContent = window.matchMedia('(pointer: coarse)').matches
        ? copy.mobileResting
        : copy.resting;
      hint.hidden = false;
    });
  };

  function select(id: TargetId) {
    if (!enabled()) return;
    walk.release();
    if (id === 'light') switches.light();
    else if (id === 'closet') switches.toggleCloset();
    else if (id === 'fan') switches.toggleFan();
    else if (id === 'nesoberi') targets.patPlush();
    else if (isPlayable(id)) start(id);
    else inspect(id);
    redraw();
  }

  const enter = (from: HTMLElement | null) => {
    if (entered) return;
    entered = true;
    source = from;
    walk.reset();
    content.preload();
    root.dataset.roomEntered = '';
    delete root.dataset.entryPending;
    entry.hidden = true;
    exitButton.hidden = reticle.hidden = lightControl.hidden = false;
    lieDownButton.hidden = closetButton.hidden = false;
    closetButton.setAttribute('aria-pressed', String(switches.closet));
    if (tour) setPageInert(true);
    canvas.tabIndex = 0;
    canvas.removeAttribute('aria-hidden');
    canvas.style.cursor = 'grab';
    canvas.focus({ preventScroll: true });
    walk.lock();
    move(tour ? 950 : 0);
  };
  const exit = () => {
    if (!entered) return;
    entered = false;
    walk.release();
    clearPlay();
    if (reading || panel.open) content.closePanel();
    resting = reading = false;
    fixed = undefined;
    delete root.dataset.roomEntered;
    delete root.dataset.roomResting;
    delete root.dataset.roomExamine;
    entry.hidden = false;
    lieDownButton.setAttribute('aria-pressed', 'false');
    exitButton.hidden = reticle.hidden = lightControl.hidden = hint.hidden = true;
    closetButton.hidden = lieDownButton.hidden = true;
    canvas.tabIndex = -1;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.blur();
    setPageInert(false);
    move(730);
    requestAnimationFrame(() => (source ?? ui.enterButton).focus({ preventScroll: true }));
  };
  root.querySelectorAll<HTMLAnchorElement>('[data-room-destination]').forEach((link) => {
    link.addEventListener(
      'click',
      (event) => {
        const id = link.dataset.roomDestination as TargetId;
        if (!entered || !targetDefinitions.some((item) => item.id === id)) return;
        event.preventDefault();
        select(id);
      },
      { signal }
    );
  });
  playExit.addEventListener('click', stopPlay, { signal });
  playPage.addEventListener(
    'click',
    () => {
      if (!play) return;
      const id = play.id;
      clearPlay();
      inspect(id);
    },
    { signal }
  );
  lieDownButton.addEventListener('click', rest, { signal });
  exitButton.addEventListener('click', exit, { signal });
  signal.addEventListener('abort', () => {
    clearPlay();
    setPageInert(false);
  });

  return {
    enter,
    prepare: targets.prepare,
    get entered() {
      return entered;
    },
    get moving() {
      return Boolean(play || transition);
    },
    updateLabels: targets.updateTargetLabels,
    pose(now: number, delta: number, base: Shot, reduced: boolean) {
      walk.tick(now, delta);
      targets.tick(delta);
      if (play?.active) play.session.update(delta);
      const to = entered ? (fixed ?? walk.view) : base;
      if (transition) {
        const t =
          reduced || !transition.duration
            ? 1
            : THREE.MathUtils.smoothstep(now - transition.started, 0, transition.duration);
        active = mixShot(transition.from, to, t);
        if (t === 1) {
          const done = transition.complete;
          transition = null;
          done?.();
        }
      } else active = to;
      return active;
    }
  };
};
