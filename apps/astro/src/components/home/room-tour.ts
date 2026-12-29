import { navigate } from 'astro:transitions/client';
import { daylightAt, headColour } from '~/utils/corners';
import { scrolledInto } from '~/utils/page-scroll';
import { focusVisible, plainRoom, roomFailure } from './room-access';
import { wantsCorners } from './room-corner';
import { roomFeed, type RoomFeed } from './room-feed';
import { flowOf, flowPage } from './room-flows';
import { homePage, normalPage, pageOf } from './room-pages';
import type { RoomRuntime } from './room-runtime';
import { motionSwitch, slowLink } from './room-settings';
import { fetchFurnishings, fetchShell, readsRoomPictures } from './studio/files';
import type { SpinWords } from './studio/spin-types';
import type { Target } from './studio/turn';

const wordsLeave = 380;
const minExitTime = 260;
const calmFrame = 32;
const calmBy = 500;
const loadDeadline = 30000;

const onceCalm = (signal: AbortSignal, go: () => void, since = 0, last = 0) =>
  requestAnimationFrame((now) => {
    if (signal.aborted) return;
    const calm = last && (now - last < calmFrame || now - since > calmBy);
    if (calm) go();
    else onceCalm(signal, go, since || now, now);
  });

const fitIntroduction = (words: HTMLElement, signal: AbortSignal) => {
  const nav = document.querySelector<HTMLElement>('.shell-nav-home');
  const body = document.body;
  const focusable = () => {
    if (nav) body.style.setProperty('--home-bar', `${nav.offsetHeight}px`);
    if (words.scrollHeight > words.clientHeight && getComputedStyle(words).overflowY === 'auto')
      words.tabIndex = 0;
    else words.removeAttribute('tabindex');
  };
  const sizes = new ResizeObserver(focusable);
  if (nav) sizes.observe(nav, { box: 'border-box' });
  sizes.observe(words);
  for (const paragraph of words.children) sizes.observe(paragraph);
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    body.style.removeProperty('--home-bar');
  });
  focusable();
};

const showsHobby = (page: string) => /\/hobbies(?!\/photography)/.test(page);

const signWords = ({ dataset }: HTMLElement): SpinWords => ({
  projects: dataset.signProjects ?? '',
  photos: dataset.signPhotos ?? '',
  photoTag: dataset.signPhotoTag ?? '',
  allPhotos: dataset.signAllPhotos ?? '',
  shows: dataset.signShows ?? '',
  venues: dataset.signVenues ?? '',
  next: dataset.signNext ?? '',
  favourite: dataset.signFavourite ?? '',
  shelf: dataset.signShelf ?? '',
  allHobbies: dataset.signAllHobbies ?? '',
  present: dataset.signPresent ?? '',
  onX: dataset.signOnX ?? '',
  openNote: dataset.signOpenNote ?? '',
  openJob: dataset.signOpenJob ?? '',
  openTicket: dataset.signOpenTicket ?? ''
});

const placeNames = (root: HTMLElement) =>
  JSON.parse(root.dataset.placeNames ?? '{}') as Record<string, string>;

export const roomTour = (root: HTMLElement, status: HTMLElement) => {
  const life = new AbortController();
  let visitLife = new AbortController();
  const moving = motionSwitch(root, life.signal);
  const failure = roomFailure(root, life.signal);
  let deadline = 0;
  let delayed = false;
  let runtime: RoomRuntime | undefined;
  let feed: RoomFeed | undefined;
  let starting = false;
  let broken = false;
  let idle = 0;
  let visits = 0;
  let traversing = false;
  let waiting = false;
  let enterFrom: HTMLElement | null = null;
  let home: ReturnType<typeof homePage> | undefined;
  let target: () => Target = () => ({ page: '', box: { x: 0, y: 0, side: 1 }, model: 'about' });
  let onPage = '';
  let held = false;
  let leaves = false;
  let slides = false;
  let trip = 0;
  let wordsGoneAt = 0;

  const flying = () => root.hasAttribute('data-room-flying');
  const takeOff = () => {
    if (flying()) return;
    runtime?.carry(root.dataset.roomPage === 'home' ? (home?.lifted ?? 0) : window.scrollY);
    root.dataset.roomFlying = '';
  };
  const seen = (): Target => {
    const next = target();
    if (!next.model || next.fixed || !flying() || held) return next;
    return { ...next, box: { ...next.box, y: next.box.y - window.scrollY } };
  };
  const openPlace = (stop: number) => {
    const places: Record<number, string> = {
      1: 'projects',
      3: 'hobbies/photography',
      6: 'notes',
      7: 'events',
      9: 'hobbies'
    };
    const page = `/${root.dataset.locale}/${places[stop]}`;
    if (page !== pageOf(location.pathname)) return void navigate(page);
    const dock = document.querySelector<HTMLElement>('[data-room-dock]');
    window.scrollTo({ top: (dock?.offsetHeight ?? 0) * 0.92, behavior: 'smooth' });
  };
  root.addEventListener(
    'room-entering',
    (event) => {
      enterFrom = (event as CustomEvent<HTMLElement | null>).detail;
      feed?.visit();
      takeOff();
    },
    { signal: life.signal }
  );
  const enterButtons = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-room-enter]'));
  const showButtons = () =>
    enterButtons().forEach((button) => {
      button.hidden = broken;
      if (waiting) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
    });
  const backgroundDeadline = () => {
    deadline = window.setTimeout(() => {
      if (life.signal.aborted || broken || waiting) return;
      delayed = true;
      arrive(true);
    }, loadDeadline);
  };
  const wait = (on: boolean) => {
    waiting = on;
    window.clearTimeout(deadline);
    status.textContent = on ? (root.dataset.roomLoading ?? '') : '';
    if (on)
      deadline = window.setTimeout(() => {
        failed();
        runtime?.leave();
        runtime?.dispose();
        runtime = undefined;
      }, loadDeadline);
    root.toggleAttribute('data-entry-pending', on);
    showButtons();
  };

  const failed = () => {
    if (broken || life.signal.aborted) return;
    window.clearTimeout(deadline);
    const focused = document.activeElement;
    const button = enterButtons().find((item) => item === focused);
    const inside = root.hasAttribute('data-room-entered');
    const asked = waiting || inside || Boolean(button);
    const opener = button ?? (asked ? enterFrom : null);
    const anchor = opener?.matches('button[data-room-enter]') ? opener : null;
    const next = anchor?.parentElement?.querySelector<HTMLElement>('a[href]') ?? opener;
    broken = true;
    wait(false);
    delete root.dataset.roomFlying;
    delete root.dataset.roomLeaping;
    root.toggleAttribute('data-room-refused', asked);
    arrive(true);
    if (!asked) return;
    const inline = inside || anchor?.closest('.front-actions') ? null : anchor;
    const retry = failure.show(root.dataset.roomError ?? '', inline, next, () => {
      history.replaceState(history.state, '', location.pathname + location.search + '#room');
      location.reload();
    });
    requestAnimationFrame(() => {
      if (!broken || life.signal.aborted || !retry.isConnected) return;
      const current = document.activeElement;
      if (current !== document.body && current !== focused) return;
      const visible = [...document.querySelectorAll<HTMLElement>('main a[href]')].find((link) => {
        if (link.closest('.room-failure, [inert]')) return false;
        const rect = link.getBoundingClientRect();
        return rect.height > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight;
      });
      focusVisible(retry, next, visible, document.querySelector<HTMLElement>('main'));
    });
  };
  const showStills = () => {
    document
      .querySelectorAll<HTMLSourceElement>('.front-opening [data-furnished]')
      .forEach((source) => (source.media = source.dataset.furnished ?? 'all'));
    document
      .querySelectorAll<HTMLTemplateElement>('template[data-still]')
      .forEach((still) => still.replaceWith(still.content.cloneNode(true)));
  };

  const start = async () => {
    if (runtime || starting || broken) return;
    starting = true;
    if (!waiting) {
      status.textContent = root.dataset.roomLoading ?? '';
      backgroundDeadline();
    }
    try {
      const context = document.createElement('canvas').getContext('webgl2', {
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance'
      });
      if (!context) return failed();
      const code = Promise.all([
        import('./room-runtime'),
        import('./studio/indoors'),
        readsRoomPictures()
      ]);
      feed = roomFeed(root.dataset.locale!, life.signal);
      feed.visit(waiting ? undefined : seen());
      fetchShell(daylightAt());
      const [{ initRoom }, , able] = await code;
      if (life.signal.aborted || broken) return;
      if (!able) throw new Error('This browser cannot read AVIF pictures');
      fetchFurnishings(feed.soft, life.signal);
      runtime = initRoom(root, context, {
        target: seen,
        land() {
          if (!held) delete root.dataset.roomFlying;
        },
        visit: (stop) => (home ? home.visit(stop, true) : openPlace(stop)),
        go(href, away) {
          if (away) window.open(href, '_blank', 'noopener,noreferrer');
          else void navigate(href);
        },
        words: signWords(root),
        names: placeNames(root),
        feed,
        reducedMotion: () => !moving(),
        failed,
        restored() {
          failure.clear();
          broken = false;
          delete root.dataset.roomRefused;
          arrive(true);
        },
        ready() {
          delayed = false;
          wait(false);
          if (!broken && root.hasAttribute('data-room-still')) arrive(true);
        }
      });
      if (waiting) runtime.enter(enterFrom);
    } catch (error) {
      if (!broken) console.error('The room could not start', error);
      failed();
    }
  };
  const begin = (after: number) => {
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      if (document.querySelector('dialog[open]')) return begin(1500);
      void start();
    }, after);
  };

  const enter = (from: HTMLElement | null) => {
    if (waiting || broken) return;
    enterFrom = from;
    feed?.visit();
    if (!root.hasAttribute('data-room-tour-ready')) wait(true);
    takeOff();
    if (runtime) runtime.enter(from);
    else void start();
  };
  const cancelEntry = () => {
    if (!waiting) return;
    wait(false);
    if (!delayed) backgroundDeadline();
    runtime?.leave();
    delete root.dataset.roomFlying;
  };
  document.addEventListener(
    'keydown',
    (event) => {
      if (waiting && event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        cancelEntry();
      }
    },
    { signal: life.signal }
  );
  document.addEventListener(
    'focusin',
    (event) => {
      if (waiting && event.target !== enterFrom && !root.contains(event.target as Node))
        cancelEntry();
    },
    { signal: life.signal }
  );
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element) || event.button) return;
      const button = event.target.closest<HTMLElement>('button[data-room-enter]');
      if (button) return enter(button);
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!link || link.target || link.hash || link.origin !== location.origin || modified) return;
      if (root.contains(link)) return;
      const page = pageOf(link.pathname);
      const toRoom = page === `/${root.dataset.locale}/room` && !broken;
      const toStart = root.hasAttribute('data-room-live') && page === pageOf(location.pathname);
      if (!toRoom && !toStart) return;
      event.preventDefault();
      event.stopPropagation();
      const dialog = link.closest('dialog');
      dialog?.close();
      if (toRoom) enter(dialog ? (document.activeElement as HTMLElement) : link);
      else home?.visit(0);
    },
    { capture: true, signal: life.signal }
  );

  const { dataset: pageState, style: pageStyle } = document.documentElement;
  let sheeted = false;
  let sheetAt = 0;
  const stay = () => {
    wordsGoneAt = 0;
    sheeted = false;
    delete pageState.pageNext;
    pageStyle.removeProperty('--next-head');
    delete pageState.pageLeaving;
    pageStyle.removeProperty('--exit-time');
    document.querySelector('.room-tour-content')?.removeAttribute('data-leaving');
  };
  const arrive = (samePage = false) => {
    visitLife.abort();
    visitLife = new AbortController();
    const followed = sheeted;
    stay();
    const content = document.querySelector<HTMLElement>('.room-tour-content');
    const toRoom = location.hash === '#room' && !broken;
    const still = broken || delayed || (!runtime && !toRoom && slowLink());
    root.toggleAttribute('data-room-unavailable', broken);
    root.toggleAttribute('data-room-still', still);
    wantsCorners(root);
    const dock = document.querySelector<HTMLElement>('[data-room-dock]');
    root.dataset.roomPage = content ? 'home' : dock ? 'dock' : 'away';
    root.toggleAttribute('data-room-live', Boolean(content && !still));
    if (content && still) plainRoom(root, content, visitLife.signal);
    const flow = content ? flowOf(root) : undefined;
    const intro = content?.querySelector<HTMLElement>('.front-words');
    if (intro) fitIntroduction(intro, visitLife.signal);
    home = content
      ? flow && root.dataset.roomLive !== undefined
        ? flowPage(flow, root, content, visitLife.signal)
        : homePage(root, content, visitLife.signal)
      : undefined;
    const here = (home ?? normalPage(dock, visitLife.signal)).target;
    onPage = pageOf(location.pathname);
    const fly = () => {
      held = false;
      target = here;
      if (!still && (home || dock)) feed?.visit(here());
    };
    if (held && moving() && !toRoom) onceCalm(visitLife.signal, fly);
    else fly();
    if (slides && !content)
      pageState.pageArriving = traversing ? 'back' : followed ? 'followed' : 'forward';
    else delete pageState.pageArriving;
    if (followed) pageStyle.setProperty('--arrive-from', `${Math.round(sheetAt)}px`);
    slides = false;
    showButtons();
    if (!samePage && visits++ && content) content.dataset.arriving = '';
    if (!traversing) home?.seek();
    traversing = false;
    if (toRoom) {
      history.replaceState(history.state, '', location.pathname + location.search);
      enter(document.querySelector<HTMLElement>('button[data-room-enter]'));
      return;
    }
    const desk = window.matchMedia('(pointer: fine) and (min-width: 1000px)').matches;
    const wanted = content || (dock && desk);
    if (runtime && !broken) return;
    if (still || !wanted) return showStills();
    begin(0);
  };
  window.addEventListener('pageshow', ({ persisted }) => persisted && arrive(), {
    signal: life.signal
  });

  return {
    arrive,
    head(to: URL, back: boolean, signal: AbortSignal, started: number) {
      const mine = ++trip;
      traversing = back;
      const page = pageOf(to.pathname);
      leaves = page !== onPage;
      if (!leaves) return stay();
      signal.addEventListener('abort', () => setTimeout(() => mine === trip && stay()));
      const plain = Boolean(runtime) && !broken && !(showsHobby(page) && showsHobby(onPage));
      const words = moving() && (home ? home.wordsShown : plain);
      slides = plain && moving();
      const now = performance.now();
      if (!wordsGoneAt) {
        if (home) document.querySelector('.room-tour-content')?.setAttribute('data-leaving', '');
        if (words && plain) {
          pageStyle.setProperty('--left-at', `${scrolledInto()}px`);
          pageState.pageLeaving = back ? 'back' : 'forward';
          sheeted = !back && page !== `/${root.dataset.locale}`;
          if (sheeted) {
            pageState.pageNext = '';
            pageStyle.setProperty('--next-head', headColour(to.pathname, daylightAt()));
          }
        }
        if (words) {
          const duration = Math.max(minExitTime, started + wordsLeave - now);
          pageStyle.setProperty('--exit-time', `${duration}ms`);
          wordsGoneAt = now + duration;
        }
      }
      const left = new Promise<void>((done) => setTimeout(done, wordsGoneAt - now));
      return { left, plain };
    },
    depart() {
      if (sheeted)
        sheetAt = new DOMMatrix(getComputedStyle(document.body, '::after').transform).m42;
      window.clearTimeout(idle);
      failure.clear();
      delete root.dataset.roomRefused;
      if (waiting) cancelEntry();
      else runtime?.leave();
      if (!runtime || broken || !leaves) return;
      takeOff();
      const from = seen();
      held = true;
      target = () => from;
    },
    dispose() {
      window.clearTimeout(idle);
      window.clearTimeout(deadline);
      visitLife.abort();
      life.abort();
      runtime?.dispose();
    }
  };
};
