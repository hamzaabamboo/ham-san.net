import * as THREE from 'three';
import { isPlayable, startPlay, type PlayId, type PlaySession } from '../room-play';
import { targetDefinitions, type Bindings, type TargetId } from './bindings';
import { kennelOf, openKennel } from '../play/kennel';
import { bindContent } from './content';
import { bindTargets } from './targets';
import { bindWalk } from './walk';
import { stopOf } from './turn';
import { effort, entrance, shot, mixShot, type Shot } from './shots';
import type { World } from './world';
import type { Switches } from './switches';

const dogComes = 2600;
const flight = 1500;
const besideDog = shot([1.07, 1.2, 0.48], [1.12, 1.1, -0.42], 34, 0, 0.4, 0);

export const explore = (
  ui: Bindings,
  world: World,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  switches: Switches,
  tour: ((stop: number) => void) | undefined,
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
  const playShot = ({ pose }: PlaySession) => ({
    ...shot(
      pose.position.toArray(),
      pose.lookAt.toArray(),
      pose.fov ?? 62,
      0,
      pose.aperture ?? 0,
      0
    ),
    dim: pose.dim
  });
  const unfinished = new Set<(delta: number) => boolean>();
  const finish = (delta: number) => {
    if (!unfinished.size) return;
    for (const step of unfinished) if (!step(delta)) unfinished.delete(step);
    renderer.shadowMap.needsUpdate = true;
    redraw();
  };
  let transition: {
    from: Shot;
    started: number;
    duration: number;
    brisk: boolean;
    complete?: () => void;
  } | null = null;
  const free = () => entered && !reading && !resting && !play;
  const enabled = () => free() && !transition;
  const content = bindContent(ui, () => {
    reading = false;
    fixed = undefined;
    delete root.dataset.roomExamine;
    if (entered) move();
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
    free,
    redraw
  );
  const walk = bindWalk(
    ui,
    world,
    canvas,
    targets,
    {
      enabled,
      free,
      select,
      play: () => (play?.active ? play.session : undefined),
      escape: () => {
        if (play) stopPlay();
        else if (resting) rest();
        else if (reading || panel.open) content.closePanel();
        else exit();
      }
    },
    redraw
  );

  let inertElements: HTMLElement[] = [];
  const setPageInert = (inert: boolean) => {
    inertElements.forEach((element) => element.removeAttribute('inert'));
    inertElements = [];
    if (!inert) return;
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

  const move = (complete?: () => void) => {
    const to = entered ? (fixed ?? walk.view) : undefined;
    const work = to ? effort(active, to) : Infinity;
    const brisk = Boolean(fixed);
    const flying = Boolean(tour && (!to || active.frame)) && !brisk;
    const duration = flying
      ? flight
      : brisk
        ? THREE.MathUtils.clamp(260 + work * 90, 320, 760)
        : THREE.MathUtils.clamp(280 + work * 200, 360, 1200);
    transition = { from: active, started: performance.now(), duration, brisk, complete };
    targets.setHint();
    redraw();
  };

  const lendMonitor = (toGame: boolean) => {
    const projects = world.room.getObjectByName('Project screen');
    const picture = world.room.getObjectByName('Monitor picture');
    if (!projects || !picture) return;
    projects.visible = !toGame;
    picture.visible = toGame;
  };
  const clearPlay = () => {
    if (!play) return;
    lendMonitor(false);
    play.session.dispose();
    renderer.shadowMap.needsUpdate = true;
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
    move(() => canvas.focus({ preventScroll: true }));
  };
  const start = (id: PlayId) => {
    const { scene, room } = world;
    playControls.replaceChildren();
    playStats.textContent = '';
    playTitle.textContent = targets.nameOf(id);
    let session: PlaySession;
    try {
      session = startPlay(id, {
        scene,
        camera,
        room,
        stats: playStats,
        controls: playControls,
        copy: copy.play,
        later: (step) => unfinished.add(step)
      });
    } catch (error) {
      console.error('Room interaction failed', id, error);
      playControls.replaceChildren();
      playStats.textContent = '';
      hint.textContent = copy.playFailed;
      hint.hidden = false;
      return;
    }
    lendMonitor(id === 'typing');
    playPage.hidden = !targetDefinitions.find((item) => item.id === id)?.path;
    playIntro.textContent = session.intro;
    play = { id, session, active: session.eager ?? false };
    root.dataset.roomPlay = id;
    playHud.hidden = false;
    canvas.style.cursor = 'none';
    fixed = playShot(session);
    renderer.shadowMap.needsUpdate = true;
    move(() => {
      if (play?.session === session) play.active = true;
    });
  };
  const inspect = (id: TargetId, page?: string) => {
    reading = true;
    root.dataset.roomExamine = id;
    const target = world.navigation.targets[id];
    if (target) {
      const eye = target.camera ?? walk.view.eye.toArray();
      fixed = shot(eye, target.position, 55, 0, 0.48, -0.267);
    }
    move(() => void content.loadContent(id, page));
  };
  const standUp = () => {
    resting = false;
    fixed = undefined;
    lieDownButton.setAttribute('aria-pressed', 'false');
    delete root.dataset.roomResting;
  };
  const rest = () => {
    if (resting) {
      standUp();
      move();
      return;
    }
    if (!enabled()) return;
    walk.release();
    resting = true;
    lieDownButton.setAttribute('aria-pressed', 'true');
    root.dataset.roomResting = 'true';
    fixed = shot([1.895, 0.49, 0.527], [-1.56, 1.07, -0.91], 64, 0.045, 0.16, 0);
    move(() => {
      hint.textContent = window.matchMedia('(pointer: coarse)').matches
        ? copy.mobileResting
        : copy.resting;
      hint.hidden = false;
    });
  };

  const seen = new THREE.Vector3();
  const useCloset = () => {
    switches.toggleCloset();
    const { camera: eye, position } = world.navigation.targets.closet;
    if (!switches.closet || !eye || play || reading) return;
    const { x, y, z } = seen.set(...position).project(camera);
    if (enabled() && Math.abs(x) < 0.7 && Math.abs(y) < 0.9 && z < 1) return;
    const words = hint.textContent;
    if (resting) standUp();
    walk.release();
    walk.visit(eye, position);
    move(() => {
      hint.textContent = words;
      hint.hidden = false;
    });
  };

  const wakeDog = () =>
    openKennel(world.room).then((kennel) => {
      targets.replace('dog', kennel.coat.mesh);
      kennel.onMove(([x, y, z]) => {
        world.navigation.targets.dog.position = [x, y + 0.2, z];
      });
      renderer.shadowMap.needsUpdate = true;
      redraw();
      return kennel;
    });
  let visit = 0;
  const fetchDog = async () => {
    if (kennelOf(world.room)) return start('dog');
    const during = visit;
    fixed = besideDog;
    move();
    const giveUp = () => {
      if (fixed !== besideDog) return;
      fixed = undefined;
      move();
    };
    try {
      await wakeDog();
    } catch (error) {
      console.error('The dog did not load', error);
      if (signal.aborted) return;
      giveUp();
      if (!free()) return;
      hint.textContent = copy.playFailed;
      hint.hidden = false;
      return;
    }
    if (signal.aborted || during !== visit || !free() || fixed !== besideDog) return;
    start('dog');
  };

  function select(id: TargetId) {
    if (!free()) return;
    walk.release();
    if (id === 'light') switches.light();
    else if (id === 'closet') switches.toggleCloset();
    else if (id === 'balcony') {
      if (!walk.inDoorway()) switches.toggleBalcony();
    } else if (id === 'fan') switches.toggleFan();
    else if (id === 'nesoberi') targets.poke();
    else if (id === 'dog') void fetchDog();
    else if (isPlayable(id)) start(id);
    else inspect(id);
    redraw();
  }

  const enter = (from: HTMLElement | null, then?: TargetId) => {
    if (entered) return;
    entered = true;
    visit += 1;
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
    if (!then) walk.lock();
    window.setTimeout(() => {
      if (entered && !signal.aborted) void wakeDog().catch(() => undefined);
    }, dogComes);
    if (then) select(then);
    if (!transition) move();
  };
  const stops: Partial<Record<TargetId, number>> = {
    projects: stopOf.projects,
    photos: stopOf.photos,
    notes: stopOf.notes,
    events: stopOf.events,
    penlight: stopOf.events,
    hobbies: stopOf.hobbies
  };
  const touch = (event: PointerEvent, press: boolean) => {
    const id = targets.targetFromPointer(event);
    const poked = targets.pokable;
    if (!id && !poked) return false;
    if (root.dataset.homeFlow === 'menu') {
      root.dispatchEvent(new CustomEvent('room-over', { detail: id ?? '' }));
      targets.glow(id);
    }
    if (id === 'dog') void wakeDog().catch(() => undefined);
    if (!press) return true;
    const stop = id && stops[id];
    if (id === 'light') switches.light();
    else if (id === 'fan') switches.toggleFan();
    else if (!id || id === 'nesoberi') targets.poke();
    else if (stop) tour?.(stop);
    else enter(null, id);
    redraw();
    return true;
  };
  const exit = () => {
    if (!entered) return;
    entered = false;
    if (switches.balcony) switches.toggleBalcony();
    walk.release();
    clearPlay();
    if (reading || panel.open) content.closePanel();
    standUp();
    reading = false;
    delete root.dataset.roomEntered;
    delete root.dataset.roomExamine;
    entry.hidden = false;
    exitButton.hidden = reticle.hidden = lightControl.hidden = hint.hidden = true;
    closetButton.hidden = lieDownButton.hidden = true;
    canvas.tabIndex = -1;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.blur();
    setPageInert(false);
    move();
    requestAnimationFrame(() => source?.focus({ preventScroll: true }));
  };
  root.querySelectorAll<HTMLAnchorElement>('[data-room-destination]').forEach((link) => {
    link.addEventListener(
      'click',
      (event) => {
        const id = link.dataset.roomDestination as TargetId;
        if (!entered || !targetDefinitions.some((item) => item.id === id)) return;
        event.preventDefault();
        if (play || reading) return;
        if (resting) standUp();
        if (id === 'photos') inspect(id);
        else select(id);
      },
      { signal }
    );
  });
  playHud.addEventListener(
    'click',
    ({ detail }) => {
      if (detail && play && document.activeElement instanceof HTMLButtonElement)
        canvas.focus({ preventScroll: true });
    },
    { signal }
  );
  root.addEventListener(
    'room-look',
    (event) => targets.glow(((event as CustomEvent<string>).detail || undefined) as TargetId),
    { signal }
  );
  root.addEventListener(
    'room-touch',
    (event) => enter(null, (event as CustomEvent<TargetId>).detail),
    { signal }
  );
  playExit.addEventListener('click', stopPlay, { signal });
  playPage.addEventListener(
    'click',
    () => {
      if (!play) return;
      const { id, session } = play;
      const { page } = session;
      clearPlay();
      inspect(id, page);
    },
    { signal }
  );
  lieDownButton.addEventListener('click', rest, { signal });
  closetButton.addEventListener('click', useCloset, { signal });
  exitButton.addEventListener('click', exit, { signal });
  signal.addEventListener('abort', () => {
    clearPlay();
    setPageInert(false);
  });

  return {
    enter,
    exit,
    touch,
    carry(share: number) {
      if (active.frame)
        active = { ...active, frame: { ...active.frame, y: active.frame.y + share } };
    },
    prepare: targets.prepare,
    get entered() {
      return entered;
    },
    get moving() {
      return Boolean(play || transition);
    },
    get settling() {
      return unfinished.size > 0;
    },
    updateLabels: targets.updateTargetLabels,
    drawn: () => play?.session.drawn?.(canvas),
    pose(now: number, delta: number, base: Shot, reduced: boolean) {
      walk.tick(now, delta);
      targets.tick(delta);
      finish(delta);
      if (play?.active) {
        play.session.update(delta);
        fixed = playShot(play.session);
        canvas.style.cursor = play.session.cursor ?? 'none';
        if (play.session.casts) renderer.shadowMap.needsUpdate = true;
      }
      const to = entered ? (fixed ?? walk.view) : base;
      if (transition) {
        const passed = reduced ? 1 : (now - transition.started) / transition.duration;
        const t = transition.brisk
          ? 1 - (1 - Math.min(1, passed)) ** 3
          : THREE.MathUtils.smootherstep(passed, 0, 1);
        active = mixShot(transition.from, to, t);
        if (passed >= 1) {
          const done = transition.complete;
          transition = null;
          done?.();
        }
      } else active = to;
      return active;
    }
  };
};

export type Explore = ReturnType<typeof explore>;
