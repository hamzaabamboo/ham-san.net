import * as THREE from 'three';
import type { Compile } from './fit-out';
import { pause } from './parts';
import { last, stopOf, turntable, type Target } from './turn';
import { ground } from './things/ground';
import { hobbyLabels, type HobbyLabels } from './things/hobby-labels';
import { hands } from './things/hold';
import { laptopScreen, type LaptopScreen } from './things/laptop-screen';
import { noteShelf, type NoteShelf } from './things/note-shelf';
import { clamp, lightLevel, readyFaces, type Card } from './things/paper';
import { albumTurns, leafing, photoAlbum, type PhotoAlbum } from './things/photo-album';
import { projectScreen, type ProjectScreen } from './things/project-screen';
import { showLights, type ShowLights } from './things/show-lights';
import { letters, pageNames } from './things/letters';
import { places } from './things/letter-spots';
import { roomActs } from './things/acts';
import { party } from './things/party';
import { ticketBox, type TicketBox } from './things/ticket-box';
import { windowSky } from './things/window-sky';
import { windowView } from './things/window-view';
import type { SpinSite } from './spin-types';
import type { RoomFeed, RoomPart } from '../room-feed';

type Hit = { cursor: boolean; over?: number; thumb?: number; press?: () => void };

const linger = 2.6;
const latestEvery = 30;
const shadeEvery = 0.03;
const middle = new THREE.Vector3(0.75, 0.9, 0);
export const spin = (site: SpinSite) => {
  const { root, world, camera, canvas, locale, words, mobile, signal, enabled, go, redraw } = site;
  const { scene, room } = world;
  const table = turntable();
  const hand = hands(scene, camera);
  const title = letters(...pageNames(site.names), site.redraw);
  const acts = roomActs(room);
  const guests = party(room, title);
  const browse = leafing();
  const street = windowView(() => world.night, site.redraw);
  const sky = windowSky();
  const floor = ground();
  room.add(title.root, street.mesh, sky.mesh, floor);
  let clock = 0;
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let screen: ProjectScreen | undefined;
  let photos: PhotoAlbum | undefined;
  let tickets: TicketBox | undefined;
  let lights: ShowLights | undefined;
  let shelf: NoteShelf | undefined;
  let laptop: LaptopScreen | undefined;
  let labels: HobbyLabels | undefined;
  let latest: RoomFeed['latest'] | undefined;
  let sinceLatest = 0;
  let mouse = false;
  let riffled = false;
  let over = -1;
  let chosen = false;
  let slugs: string[] = [];
  let watching = false;
  let sources: RoomFeed | undefined;
  let waited = 0;
  let resting = false;
  let cornered = false;
  let sinceShade = 0;
  let skyOn = false;

  const lift = (card: Card) => {
    if (signal.aborted) return;
    [heldAt, heldIn] = [act, here];
    hand.lift(card);
    redraw();
  };
  const page = (path: string) => () => go(`/${locale}/${path}`, false);

  const missing = (path: 'projects' | 'notes' | 'photos' | 'events'): Hit | undefined =>
    sources?.[path === 'notes' ? 'shelf' : path].settled
      ? { cursor: true, press: page(path) }
      : undefined;
  const leaf = (by: number) => {
    chosen = true;
    screen?.turn(by);
  };

  let home = true;
  let anywhere = false;
  let here: Target['model'];
  let playing = false;
  let act = 0;
  let step = 0;
  let heldAt = 0;
  let heldIn: Target['model'];
  let theme: keyof typeof stopOf | undefined;
  const find = (): Hit | undefined => {
    if (!home && !anywhere) return;
    ray.setFromCamera(pointer, camera);
    if (here === 'heroHome') {
      const glyph = title.under(ray);
      return glyph && { cursor: true, press: () => title.press(glyph) };
    }
    const path = here && places[here];
    if (!home && path && ray.intersectObject(title.root, true).length)
      return { cursor: true, press: page(path) };
    if (!home && !(playing && theme)) return;
    const { open } = hand;
    if (open)
      return hand.touches(ray)
        ? { cursor: true, press: () => go(open.href, open.away) }
        : { cursor: false, press: hand.drop };
    const stop = home ? Math.round(table.place) : stopOf[theme!];
    const spot = !home && theme === 'projects' ? laptop?.find(ray) : undefined;
    if (spot) return { cursor: true, press: () => go(spot.href, spot.away) };
    if (stop === stopOf.projects) {
      if (!screen) return missing('projects');
      const shown = screen;
      const found = shown.find(ray);
      if (!found) return;
      const { thumb, turn, sign } = found;
      if (thumb >= 0) return { cursor: true, thumb };
      if (turn) return { cursor: true, press: () => leaf(turn) };
      return { cursor: true, press: sign ? page('projects') : () => go(shown.href(), false) };
    }
    if (stop === stopOf.now) {
      const spot = laptop?.find(ray);
      return spot && { cursor: true, press: () => go(spot.href, spot.away) };
    }
    if (stop >= stopOf.photos && stop < stopOf.notes) {
      if (!photos) return missing('photos');
      const album = photos;
      const hit = album.find(ray);
      if (!hit) return;
      return {
        cursor: true,
        press: hit.sign ? page('hobbies/photography') : () => lift(album.take(hit, redraw))
      };
    }
    if (stop === stopOf.notes) {
      if (!shelf) return missing('notes');
      if (shelf.onSign(ray)) return { cursor: true, press: page('notes') };
      const n = shelf.find(ray);
      return n < 0 ? undefined : { cursor: true, over: n, press: () => lift(shelf!.take(n)) };
    }
    if (stop >= stopOf.events && stop < stopOf.hobbies) {
      if (!tickets) return missing('events');
      if (tickets.onSign(ray)) return { cursor: true, press: page('events') };
      const touched = tickets.at(ray);
      if (touched < 0) return;
      const at = tickets.facing(touched);
      const year = tickets.yearAt(at);
      return {
        cursor: true,
        press: year ? page(`events?year=${year}`) : () => lift(tickets!.take(at))
      };
    }
    if (stop >= stopOf.hobbies && stop < last && labels?.onSign(ray))
      return { cursor: true, press: page('hobbies') };
  };

  const aim = (event: PointerEvent | MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (event.clientX - box.left)) / box.width - 1,
      1 - (2 * (event.clientY - box.top)) / box.height
    );
  };
  const touchable = () => {
    const stop = Math.round(table.place);
    return anywhere || (home && (stop % last === 0 || stop >= stopOf.hobbies));
  };
  const choose = (thumb: number) => {
    chosen = true;
    screen?.show(thumb);
  };
  const consider = (event: PointerEvent) => {
    const hit = find();
    over = hit?.over ?? -1;
    watching = Boolean(hit) && Math.round(table.place) === stopOf.projects;
    if (hit?.thumb !== undefined) choose(hit.thumb);
    const free = touchable() && !hand.open;
    canvas.style.cursor = hit?.cursor || (free && site.touch(event, false)) ? 'pointer' : '';
  };
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!enabled() || event.pointerType !== 'mouse') return;
      aim(event);
      mouse = true;
      consider(event);
      ray.setFromCamera(pointer, camera);
      guests.cheer(ray.ray);
      redraw();
    },
    { signal }
  );
  canvas.addEventListener('pointerleave', () => (mouse = watching = false), { signal });
  canvas.addEventListener(
    'click',
    (event) => {
      if (!enabled()) return;
      aim(event);
      const hit = find();
      if (hit?.thumb !== undefined) choose(hit.thumb);
      else if (hit?.press) hit.press();
      else if (touchable()) {
        site.touch(event as PointerEvent, true);
        ray.setFromCamera(pointer, camera);
        guests.cheer(ray.ray, 1);
      }
      redraw();
    },
    { signal }
  );
  window.addEventListener(
    'keydown',
    ({ key }) => {
      if (key !== 'Escape' || !enabled()) return;
      hand.drop();
      redraw();
    },
    { signal }
  );

  root.addEventListener('room-entering', acts.rest, { signal });

  const ask = (event: Event) => {
    const { slug } = (event as CustomEvent<{ slug: string }>).detail;
    const index = slugs.indexOf(slug);
    if (index < 0 || !screen) return;
    chosen = true;
    screen.show(index);
  };
  document.addEventListener('room-project', ask, { signal });

  const build = async (feed: RoomFeed, ready: Compile) => {
    sources = feed;
    await readyFaces();
    let queue: Promise<unknown> = Promise.resolve();
    const inTurn = <T>(part: RoomPart<T>, make: (value: T) => Promise<unknown>) =>
      part.attach((value) => {
        if (!value || signal.aborted) return;
        queue = queue
          .then(() => (signal.aborted ? undefined : make(value)))
          .catch((error: unknown) => {
            if (!signal.aborted) console.error('Part of the room did not load', error);
          });
        return queue;
      });
    const place = async (group: THREE.Object3D, home: THREE.Object3D) => {
      await ready(group, scene);
      if (signal.aborted) return;
      home.add(group);
      redraw();
    };
    cornered = Boolean(document.querySelector('[data-room-corners]'));
    const named = hobbyLabels(locale, words.allHobbies, mobile, cornered);
    await place(named.group, room);
    labels = named;
    if (cornered) await place(acts.build(), room);
    await Promise.all([
      inTurn(feed.projects, async (projects) => {
        if (!projects.length) return;
        slugs = projects.map(({ slug }) => slug);
        screen = projectScreen(projects, words.projects, locale, mobile, signal, redraw);
        const wanted = document.querySelector<HTMLElement>('[data-room-project]')?.dataset;
        if (wanted?.roomProject) choose(Math.max(0, slugs.indexOf(wanted.roomProject)));
        const old = room.getObjectByName('Monitor picture');
        await place(screen.mesh, room);
        if (old) old.visible = false;
        await pause();
      }),
      inTurn(feed.now, async (now) => {
        const made = laptopScreen(now, locale, mobile, signal, redraw);
        const lid = room.getObjectByName('Laptop lid');
        if (!lid || made.empty) return;
        await place(made.mesh, lid);
        laptop = made;
        latest = feed.latest;
      }),
      inTurn(feed.shelf, async ({ notes, jobs }) => {
        if (!notes.length) return;
        const { shelf: label, openNote: note, openJob: job, present } = words;
        const made = await noteShelf(
          notes,
          jobs,
          { shelf: label, note, job, present },
          locale,
          room
        );
        await place(made.group, room);
        if (signal.aborted) return;
        made.fit();
        shelf = made;
        site.shade();
      }),
      inTurn(feed.photos, async (pictures) => {
        if (!pictures.length) return;
        const { photos: caption, photoTag: tag, allPhotos: all, onX } = words;
        const made = photoAlbum(
          pictures,
          { photos: caption, tag, all, onX },
          mobile,
          signal,
          redraw
        );
        made.stand(camera.aspect > 1.05);
        await place(made.group, room);
        if (signal.aborted) return;
        photos = made;
        site.shade();
      }),
      inTurn(feed.events, async (events) => {
        if (!events.tickets.length) return;
        const { venues, next, favourite, openTicket: open } = words;
        const shows = words.shows.replace('{year}', events.tickets.at(-1)!.date.slice(0, 4));
        const made = await ticketBox(
          events,
          { shows, venues, next, favourite, open },
          world.palette,
          mobile
        );
        await place(made.group, room);
        if (signal.aborted) return;
        tickets = made;
        const board = showLights(events);
        board.group.visible = false;
        await place(board.group, room);
        lights = board;
        site.shade();
      })
    ]);
    redraw();
    if (cornered) await title.prepare((group) => ready(group, scene));
  };

  const pointed = (place: number) => {
    const near = place > stopOf.events - 0.4 && place < stopOf.hobbies - 0.4;
    if (!tickets || !mouse || !near || !enabled()) return -1;
    ray.setFromCamera(pointer, camera);
    return tickets.at(ray);
  };

  return {
    table,
    build,
    get hush() {
      return acts.hush;
    },
    get resting() {
      return resting && table.steady;
    },
    showSky() {
      sky.show(skyOn, world.night, clock, camera.position.z > -1.92);
    },
    update(delta: number, target: Target, reduced: boolean, outside: boolean, busy: boolean) {
      const scene = target.scene ?? target.model;
      playing = target.act !== undefined;
      act = target.act ?? 0;
      theme = scene && scene in stopOf ? (scene as keyof typeof stopOf) : undefined;
      home = !target.model;
      anywhere = Boolean(target.fixed || target.live);
      here = target.model;
      const goal = target.stop ?? 0;
      lightLevel.value = world.night ? 0.86 : 0.78;
      const { place } = table;
      const heading = table.leaping ? goal : place;
      const album = heading - stopOf.photos;
      const pagesTurned = home
        ? album < 0.3
          ? 0
          : Math.min(albumTurns, 1 + Math.floor((album - 0.3) / (1.65 / (albumTurns - 1))))
        : scene === 'photos'
          ? playing
            ? browse(delta, Math.ceil(clamp((act - 0.18) / 0.76, 0, 1) * (albumTurns - 1)))
            : 3
          : 0;
      const filed = home
        ? clamp((heading - stopOf.events - 0.14) / 0.74, 0, 1)
        : Number(scene === 'events');
      const albumAway = home && !table.leaping && Math.abs(album - 1.2) > 2.8;
      const moved = home
        ? Math.abs(goal - place) > 0.12
        : !playing || here !== heldIn || Math.abs(act - heldAt) > 0.05;
      if (hand.open && (moved || !outside)) hand.drop();
      if (!outside || heading > 0.3 || scene === 'projects')
        void screen?.load(outside && (home || (playing && scene === 'projects')));
      const soon = playing && scene === 'events' && act > 0.35;
      if ((home && Math.abs(album - 1) < 2.6) || scene === 'photos' || soon) photos?.ask();
      if (soon || (playing && scene === 'photos')) screen?.ahead();
      let moving = false;
      const turned =
        playing && scene === 'projects' ? Math.floor(clamp((act - 0.2) * 10, 0, 7.9)) : 0;
      if (turned !== step && !table.leaping) {
        if (playing && scene === 'projects') {
          screen?.turn(turned - step);
          screen?.prepare();
        }
        waited = 0;
        step = turned;
      }
      const front = here === 'heroHome';
      const party = {
        wild: outside ? cornered && front : !busy,
        letters: outside && front && title.grounded,
        grooving: !reduced && !world.arriving && (cornered || !outside),
        view: table.yaw,
        eye: outside ? undefined : camera.position,
        busy
      };
      let lively = guests.update(party, delta, mouse ? pointer.x : 0);
      if (outside && acts.update(scene, target, clock, delta, reduced)) lively = true;
      if (
        outside &&
        (home || anywhere) &&
        screen &&
        !reduced &&
        !chosen &&
        !watching &&
        (home ? Math.abs(place - stopOf.projects) < 0.5 : scene === 'projects')
      ) {
        waited += delta;
        if (waited > linger) {
          waited = 0;
          screen.turn(1);
          screen.prepare();
        }
      }
      photos?.stand(camera.aspect > 1.05);
      if (photos?.update(outside && !albumAway ? pagesTurned : 0, delta, reduced || albumAway)) {
        moving = true;
        site.shade();
      }
      if (tickets?.update(outside ? filed : 0, outside ? pointed(place) : -1, delta, reduced)) {
        moving = riffled = true;
      } else if (riffled) {
        riffled = false;
        site.shade();
      }
      clock += delta;
      const away = outside || camera.position.distanceTo(middle) > 3.6;
      const model = away && Boolean(target.model?.startsWith('hero'));
      street.show(model && outside && table.reach < 8.6);
      skyOn = model && !street.mesh.visible;
      if (labels) labels.group.visible = !outside || Math.cos(table.yaw) > -0.3;
      title.stand(camera.aspect < 1.05, act);
      const arrived = !table.travelling && table.page === target.page;
      const settled = reduced || arrived || playing;
      const named = outside && settled ? target.model : undefined;
      if (title.update(named, delta, reduced, Boolean(target.fixed), away)) lively = true;
      floor.visible = title.grounded;
      const showing = outside && target.scene === 'events';
      if (lights) {
        lights.group.visible = showing;
        ray.setFromCamera(pointer, camera);
        const month = showing && mouse ? lights.under(ray) : -1;
        const years = playing ? clamp((act - 0.16) / 0.76, 0, 1) : undefined;
        if (lights.update(showing, month, delta, reduced, years)) moving = true;
      }
      const atLaptop =
        !outside ||
        (home
          ? Math.abs(place - stopOf.now) < (mobile ? 1.1 : 0.45)
          : scene === 'projects' && (!playing || act > 0.25));
      if (laptop?.update(atLaptop, atLaptop || (anywhere && !playing), delta, reduced))
        moving = true;
      if (atLaptop && latest) {
        sinceLatest += delta;
        if (sinceLatest > latestEvery) {
          sinceLatest = 0;
          void latest().then((now) => now && laptop?.refresh(now));
        }
      }
      const rippling = outside && cornered && scene === 'notes' && !reduced;
      const reading = rippling ? clamp((clock % 8) / 2.8, 0, 1) : 0;
      const open = home ? clamp((place - stopOf.notes + 0.6) / 0.9, 0, 1) : reading;
      if (shelf?.update(open, outside ? over : -1, delta, reduced, rippling ? 0.17 : undefined)) {
        moving = true;
        site.shade();
      }
      if (hand.update(delta, table.lean, reduced)) {
        moving = true;
        site.shade();
      }
      sinceShade += delta;
      if (lively && sinceShade > shadeEvery) {
        sinceShade = 0;
        site.shade();
      }
      moving ||= lively;
      resting = !moving;
      if (moving) redraw();
    },
    dispose: hand.dispose
  };
};
export type Spin = ReturnType<typeof spin>;
