import * as THREE from 'three';
import { isPlayable, startPlay, type PlayId, type PlaySession } from '../room-play';
import { targetDefinitions, type Bindings, type TargetId } from './bindings';
import { roomDog } from './room-dog';
import { roomDirectory } from './directory';
import { wakeSound } from '../play/tone';
import { bindContent } from './content';
import { bindTargets, tourTouch } from './targets';
import { bindWalk } from './walk';
import { pageInert } from './page-inert';
import { bindSeats } from './seats';
import { effort, entrance, shot, mixShot, type Shot } from './shots';
import type { Spot } from './ways';
import type { World } from './world';
import type { Switches } from './switches';
import { ownSwipes } from '~/utils/own-swipes';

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
  redraw: () => void,
  furnished: () => Promise<void>
) => {
  const {
    root,
    exitButton,
    entry,
    lightControl,
    lieDownButton,
    standButton,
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
  let visit = new AbortController();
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
  const free = () => entered && !reading && !seats.lying && !play && !dog.waiting;
  const enabled = () => free() && !transition;
  const content = bindContent(ui, () => {
    reading = false;
    fixed = undefined;
    delete root.dataset.roomExamine;
    if (entered) move(directory.restore);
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
        if (dog.waiting) cancelDog();
        else if (play) stopPlay();
        else if (reading || panel.open) content.closePanel();
        else if (seats.lying || seats.sitting) getUp();
        else exit();
      },
      seated: () => seats.sitting,
      rise: (toward) => getUp(toward)
    },
    redraw
  );

  const seats = bindSeats(
    ui,
    world,
    walk,
    () => {
      renderer.shadowMap.needsUpdate = true;
    },
    redraw
  );
  const setPageInert = pageInert(root);
  const dog = roomDog(world, targets, signal, furnished, () => {
    renderer.shadowMap.needsUpdate = true;
    redraw();
  });
  const directory = roomDirectory(
    ui,
    targets.nameOf,
    () => {
      walk.release();
      if (dog.waiting) cancelDog();
    },
    choose
  );

  const place = () => (entered ? (fixed ?? seats.lying ?? walk.view) : undefined);
  const move = (complete?: () => void, brisk = Boolean(fixed)) => {
    const to = place();
    const work = to ? effort(active, to) : Infinity;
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
    move(directory.restore);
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
      directory.failed(id);
      return;
    }
    lendMonitor(id === 'typing');
    playPage.hidden = !targetDefinitions.find((item) => item.id === id)?.path;
    playIntro.textContent = session.intro;
    play = { id, session, active: session.eager ?? false };
    root.dataset.roomPlay = id;
    playHud.hidden = false;
    playHud.scrollTop = 0;
    playTitle.focus({ preventScroll: true });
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
    move();
    void content.loadContent(id, page);
  };
  const getUp = (toward?: Spot) => {
    if (dog.waiting) cancelDog();
    seats.leave(toward);
    fixed = undefined;
    move(toward ? undefined : directory.restore);
  };
  const rest = () => {
    if (seats.lying) return getUp();
    if (!enabled()) return;
    directory.remember(lieDownButton);
    seats.lieDown();
    fixed = undefined;
    move(undefined, true);
  };
  const sit = () => {
    if (seats.sitting) return getUp();
    seats.sit();
    standButton.focus({ preventScroll: true });
    fixed = undefined;
    move(undefined, true);
  };

  const seen = new THREE.Vector3();
  const useCloset = () => {
    if (dog.waiting) cancelDog();
    switches.toggleCloset();
    const { camera: eye, position } = world.navigation.targets.closet;
    if (!switches.closet || !eye || play || reading) return;
    const { x, y, z } = seen.set(...position).project(camera);
    if (enabled() && Math.abs(x) < 0.7 && Math.abs(y) < 0.9 && z < 1) return;
    const words = hint.textContent;
    seats.leave();
    walk.release();
    walk.visit(eye, position);
    move(() => {
      hint.textContent = words;
      hint.hidden = false;
    });
  };

  const cancelDog = () => {
    dog.cancel();
    fixed = undefined;
    move(directory.restore);
  };
  const fetchDog = (): void =>
    dog.fetch(
      () => {
        fixed = besideDog;
        move();
      },
      () => start('dog'),
      () => {
        fixed = undefined;
        move();
        directory.failed('dog');
      }
    );

  function choose(id: TargetId, from: HTMLButtonElement) {
    if (!entered || reading) return;
    dog.cancel();
    walk.release();
    clearPlay();
    fixed = undefined;
    if (seats.lying || (seats.sitting && id !== 'chair')) seats.leave();
    if (
      id === 'nesoberi' ||
      id === 'fan' ||
      id === 'closet' ||
      id === 'light' ||
      id === 'balcony'
    ) {
      const { camera: eye, position } = world.navigation.targets[id];
      if (eye) walk.visit(eye, position);
      if (id === 'nesoberi') {
        directory.remember(from);
        move(() => {
          if (!targets.poke(world.room.getObjectByName('Taiko plush') ?? null))
            directory.failed(id);
        });
        return;
      }
      move();
    }
    select(id, from);
  }

  function select(id: TargetId, from: HTMLElement | null = null) {
    if (dog.waiting) cancelDog();
    if (!free()) return;
    directory.remember(from);
    if (id === 'chair') return sit();
    walk.release();
    if (id === 'light') switches.light();
    else if (id === 'closet') switches.toggleCloset();
    else if (id === 'balcony') {
      if (!walk.inDoorway()) switches.toggleBalcony();
    } else if (id === 'fan') switches.toggleFan();
    else if (id === 'nesoberi') targets.poke();
    else if (id === 'dog') fetchDog();
    else if (isPlayable(id)) start(id);
    else inspect(id);
    redraw();
  }

  const enter = (from: HTMLElement | null, then?: TargetId) => {
    if (entered) return;
    root.dispatchEvent(new CustomEvent('room-entering', { detail: from }));
    wakeSound();
    entered = true;
    visit = new AbortController();
    ownSwipes(canvas, visit.signal);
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
    dog.soon(dogComes);
    if (then) select(then);
    if (!transition) move();
  };
  const touch = tourTouch(root, targets, switches, tour, enter, dog.soon, redraw);
  const exit = () => {
    if (!entered) return;
    entered = false;
    visit.abort();
    dog.leave();
    if (switches.balcony) switches.toggleBalcony();
    walk.release();
    clearPlay();
    if (reading || panel.open) content.closePanel();
    seats.leave();
    seats.tuckIn();
    fixed = undefined;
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
    directory.leave(source);
  };
  root.querySelectorAll<HTMLAnchorElement>('[data-room-destination]').forEach((link) => {
    link.addEventListener(
      'click',
      (event) => {
        const id = link.dataset.roomDestination as TargetId;
        if (!entered || !targetDefinitions.some((item) => item.id === id)) return;
        event.preventDefault();
        if (play || reading) return;
        if (seats.lying) seats.leave();
        if (id === 'photos') {
          dog.cancel();
          directory.remember(link);
          inspect(id);
        } else select(id, link);
      },
      { signal }
    );
  });
  root.addEventListener(
    'room-look',
    (event) => targets.glow(((event as CustomEvent<string>).detail || undefined) as TargetId),
    { signal }
  );
  root.addEventListener(
    'room-touch',
    (event) => {
      const { id, from } = (event as CustomEvent<{ id: TargetId; from: HTMLElement }>).detail;
      enter(from, id);
    },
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
  standButton.addEventListener('click', () => getUp(), { signal });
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
    get playing() {
      return Boolean(play || seats.lying);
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
      seats.tick(delta, reduced);
      finish(delta);
      if (play?.active) {
        play.session.update(delta);
        fixed = playShot(play.session);
        canvas.style.cursor = play.session.cursor ?? 'none';
        if (play.session.casts) renderer.shadowMap.needsUpdate = true;
      }
      const to = place() ?? base;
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
