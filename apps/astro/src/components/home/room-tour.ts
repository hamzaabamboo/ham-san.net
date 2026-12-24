import { navigate } from 'astro:transitions/client';
import { scrolledInto } from '~/utils/page-scroll';
import { expected, homePage, normalPage, pageOf } from './room-pages';
import type { RoomRuntime } from './room-runtime';
import { motionSwitch, slowLink } from './room-settings';
import { fetchEarly, readsRoomPictures } from './studio/files';
import type { RoomFeed, SpinWords } from './studio/spin';
import type { Target } from './studio/turn';

const wordsLeave = 380;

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

export const roomTour = (root: HTMLElement, status: HTMLElement) => {
  const life = new AbortController();
  let visitLife = new AbortController();
  const moving = motionSwitch(root, life.signal);
  let runtime: RoomRuntime | undefined;
  let starting = false;
  let broken = false;
  let idle = 0;
  let visits = 0;
  let traversing = false;
  let waiting = false;
  let enterFrom: HTMLElement | null = null;
  let home: ReturnType<typeof homePage> | undefined;
  let target: () => Target = () => ({ page: '', box: { x: 0, y: 0, side: 1 }, model: 'about' });
  let arrivedOn = '';

  const flying = () => root.hasAttribute('data-room-flying');
  const takeOff = () => {
    if (flying()) return;
    if (root.dataset.roomPage !== 'home') runtime?.carry(window.scrollY);
    root.dataset.roomFlying = '';
  };
  const enterButtons = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-room-enter]'));
  const showButtons = () =>
    enterButtons().forEach((button) => {
      button.hidden = broken;
      button.disabled = waiting;
    });
  const wait = (on: boolean) => {
    waiting = on;
    root.toggleAttribute('data-entry-pending', on);
    showButtons();
  };

  const failed = () => {
    if (broken) return;
    const asked = waiting || root.hasAttribute('data-room-entered');
    broken = true;
    wait(false);
    delete root.dataset.roomLive;
    root.toggleAttribute('data-room-refused', asked);
    showStills();
    status.textContent = root.dataset.roomError ?? '';
  };
  const showStills = () =>
    document
      .querySelectorAll<HTMLTemplateElement>('template[data-still]')
      .forEach((still) => still.replaceWith(still.content.cloneNode(true)));
  const goLive = () => {
    if (root.dataset.roomPage === 'home') root.dataset.roomLive = '';
  };
  const load = (name: Exclude<keyof RoomFeed, 'latest'>, tries = 3): Promise<any> =>
    fetch(`/${root.dataset.locale}/room-things/${name}.json`, { signal: life.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${name} answered ${response.status}`);
        return response.json();
      })
      .catch(async () => {
        if (life.signal.aborted || tries <= 1) return undefined;
        await new Promise((resolve) => setTimeout(resolve, 2500));
        return load(name, tries - 1);
      });

  const start = async () => {
    if (runtime || starting || broken) return;
    starting = true;
    status.textContent = root.dataset.roomLoading ?? '';
    const code = Promise.all([import('./room-runtime'), import('./studio/indoors')]);
    code.catch(() => undefined);
    fetchEarly();
    const able = readsRoomPictures();
    const feed: RoomFeed = {
      projects: load('projects'),
      shelf: load('shelf'),
      photos: load('photos'),
      events: load('events'),
      now: load('now'),
      latest: () => load('now', 1)
    };
    try {
      const [{ initRoom }] = await code;
      if (!(await able)) throw new Error('This browser cannot read AVIF pictures');
      if (life.signal.aborted) return;
      runtime = initRoom(root, false, {
        target() {
          const next = target();
          if (!next.model || !flying() || arrivedOn !== next.page) return next;
          return { ...next, box: { ...next.box, y: next.box.y - window.scrollY } };
        },
        land() {
          if (arrivedOn === target().page) delete root.dataset.roomFlying;
        },
        visit: (stop) => home?.visit(stop),
        go(href, away) {
          if (away) window.open(href, '_blank', 'noopener,noreferrer');
          else void navigate(href);
        },
        words: signWords(root),
        feed,
        reducedMotion: () => !moving(),
        failed,
        restored() {
          broken = false;
          delete root.dataset.roomRefused;
          goLive();
          showButtons();
        },
        ready() {
          status.textContent = '';
          goLive();
          wait(false);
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
    enterFrom = from;
    if (!root.hasAttribute('data-room-tour-ready')) wait(true);
    takeOff();
    if (runtime) runtime.enter(from);
    else void start();
  };
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element) || event.button) return;
      const button = event.target.closest<HTMLElement>('button[data-room-enter]');
      if (button) return enter(button);
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!link || link.target || link.hash || link.origin !== location.origin || modified) return;
      if (!root.hasAttribute('data-room-tour-ready') || root.contains(link)) return;
      const page = pageOf(link.pathname);
      const toRoom = page === `/${root.dataset.locale}/room`;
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
  const arrive = () => {
    visitLife.abort();
    visitLife = new AbortController();
    delete pageState.pageLeaving;
    const content = document.querySelector<HTMLElement>('.room-tour-content');
    content?.removeAttribute('data-leaving');
    const dock = document.querySelector<HTMLElement>('[data-room-dock]');
    const slow = slowLink();
    root.dataset.roomPage = content ? 'home' : dock ? 'dock' : 'away';
    if (content && !broken && (!slow || runtime)) root.dataset.roomLive = '';
    home = content ? homePage(root, content, visitLife.signal) : undefined;
    target = (home ?? normalPage(dock, visitLife.signal)).target;
    arrivedOn = target().page;
    showButtons();
    if (visits++ && content) content.dataset.arriving = '';
    if (!traversing) home?.seek();
    traversing = false;
    const desk = window.matchMedia('(pointer: fine) and (min-width: 1000px)').matches;
    const wanted = content || (dock && desk);
    if (runtime && !broken) return;
    if (broken || slow || !wanted) return showStills();
    begin(0);
  };
  window.addEventListener('pageshow', ({ persisted }) => persisted && arrive(), {
    signal: life.signal
  });

  return {
    arrive,
    head(to: URL, back: boolean) {
      traversing = back;
      delete pageState.pageLeaving;
      const next = expected(root, to);
      if (!next) return;
      const toHome = next.page === 'home';
      const words = moving() && (toHome ? !home && runtime : home?.wordsShown);
      if (words && toHome) {
        pageStyle.setProperty('--left-at', `${scrolledInto()}px`);
        pageState.pageLeaving = back ? 'back' : 'forward';
      }
      if (next.page !== 'home')
        document.querySelector('.room-tour-content')?.setAttribute('data-leaving', '');
      if (runtime && next.page !== arrivedOn) {
        takeOff();
        arrivedOn = '';
        target = () => next;
      }
      return words ? new Promise((resolve) => setTimeout(resolve, wordsLeave)) : undefined;
    },
    depart() {
      window.clearTimeout(idle);
      if (waiting) wait(false);
      delete root.dataset.roomRefused;
      runtime?.leave();
    },
    dispose() {
      window.clearTimeout(idle);
      visitLife.abort();
      life.abort();
      runtime?.dispose();
    }
  };
};
