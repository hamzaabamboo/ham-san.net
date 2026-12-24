import { homeStops, roomModelNames, type RoomModelName } from '~/utils/corners';
import type { Box, Target } from './studio/turn';

const lastStop = homeStops['home-outro'];
const farAway = 2.2;

export const pageOf = (path: string) => path.replace(/\/+$/, '');

const boxOf = (element: HTMLElement, fixed = false): Box => {
  const { left, top, width } = element.getBoundingClientRect();
  const [x, y] = fixed ? [0, 0] : [window.scrollX, window.scrollY];
  return { x: left + x, y: top + y, side: width };
};

const offstage = (): Box => {
  const side = Math.max(240, window.innerWidth * 0.34);
  return { x: window.innerWidth - side, y: -side * 1.2, side };
};

export const expected = (root: HTMLElement, to: URL): Target | undefined => {
  const page = pageOf(to.pathname);
  const [, , section, inner] = page.split('/');
  if (!section) {
    const front = root.querySelector<HTMLElement>('[data-front-probe]');
    const stop = Object.entries(homeStops).find(([id]) => `#${id}` === to.hash)?.[1] ?? 0;
    return front ? { page: 'home', box: boxOf(front), stop } : undefined;
  }
  const dock = root.querySelector<HTMLElement>('[data-dock-probe]');
  const model = roomModelNames.find((name) => name === section);
  const docked = !inner || section === 'tags';
  if (dock && model && docked) return { page, box: boxOf(dock), model };
  return { page, box: offstage(), model: 'about' };
};

export const normalPage = (dock: HTMLElement | null, signal: AbortSignal) => {
  const page = pageOf(location.pathname);
  let box: Box;
  const measure = () => {
    box = dock ? boxOf(dock) : offstage();
  };
  const sizes = new ResizeObserver(measure);
  sizes.observe(dock ?? document.documentElement);
  window.addEventListener('resize', measure, { signal });
  signal.addEventListener('abort', () => sizes.disconnect());
  measure();
  const model = (dock?.dataset.roomDock ?? 'about') as RoomModelName;
  return { target: (): Target => ({ page, box, model }) };
};

export const homePage = (root: HTMLElement, content: HTMLElement, signal: AbortSignal) => {
  const picture = content.querySelector<HTMLElement>('[data-front-room]')!;
  const track = root.querySelector<HTMLElement>('[data-tour-track]');
  const chip = root.querySelector<HTMLElement>('[data-tour-focus]');
  const chapters = Array.from(content.querySelectorAll<HTMLElement>('[data-tour-place]')).map(
    (section) => ({
      section,
      place: Number(section.dataset.tourPlace),
      label: section.querySelector('h1, h2')?.textContent?.trim() ?? ''
    })
  );
  const live = () => root.hasAttribute('data-room-live');
  const length = () => Math.max(1, content.offsetHeight - window.innerHeight);
  const goal = () =>
    live() ? Math.min(lastStop, Math.max(0, (window.scrollY / length()) * lastStop)) : 0;
  const topOf = (stop: number) => (stop / lastStop) * length();
  const visit = (stop: number, instant = false) => {
    const calm = root.dataset.roomMotion === 'off' || Math.abs(stop - goal()) > farAway;
    window.scrollTo({ top: topOf(stop), behavior: instant || calm ? 'instant' : 'smooth' });
  };

  const jumps = chapters
    .filter(({ place }, i) => chapters.findIndex((other) => other.place === place) === i)
    .map(({ place, label }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => visit(place));
      return { button, place };
    });
  track?.replaceChildren(...jumps.map(({ button }) => button));

  let box: Box = { x: 0, y: 0, side: 1 };
  let kept = 0;
  let tall = 0;
  const read = () => {
    const at = goal();
    const edge = Math.min(at, lastStop - at);
    kept = at;
    root.toggleAttribute('data-front-top', live() && edge < 0.5);
    root.toggleAttribute(
      'data-room-awaited',
      live() && at > 0.15 && !root.hasAttribute('data-room-revealed')
    );
    content.style.setProperty('--gone', String(Math.min(1, edge / 0.3)));
    content.style.setProperty('--name-gone', String(Math.min(1, Math.max(0, edge - 0.1) / 0.45)));
    const current = jumps.findLast(({ place }) => at >= place - 0.5) ?? jumps[0];
    jumps.forEach((jump) => {
      if (jump === current) jump.button.setAttribute('aria-current', 'step');
      else jump.button.removeAttribute('aria-current');
    });
  };
  const measure = () => {
    box = boxOf(picture, live());
    const height = content.offsetHeight;
    if (tall && height !== tall && live())
      window.scrollTo({ top: topOf(kept), behavior: 'instant' });
    tall = height;
    read();
  };
  window.addEventListener('scroll', read, { passive: true, signal });
  const sizes = new ResizeObserver(measure);
  sizes.observe(picture);
  sizes.observe(content);
  const states = new MutationObserver((changes) => {
    if (changes.some(({ attributeName }) => attributeName === 'data-room-entered')) {
      const inside = root.hasAttribute('data-room-entered');
      content.toggleAttribute('data-leaving', inside);
      content.toggleAttribute('data-arriving', !inside);
    }
    measure();
  });
  states.observe(root, {
    attributeFilter: ['data-room-live', 'data-room-revealed', 'data-room-entered']
  });
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    states.disconnect();
    chip?.setAttribute('hidden', '');
    root.removeAttribute('data-room-awaited');
  });

  content.addEventListener('focusout', () => chip?.setAttribute('hidden', ''), { signal });
  content.addEventListener(
    'focusin',
    ({ target }) => {
      if (!live() || !(target instanceof HTMLElement)) return;
      const chapter = chapters.find(({ section }) => section.contains(target));
      if (!chapter) return;
      if (chip && chapter.place && target.matches(':focus-visible')) {
        chip.textContent = target.innerText.trim().replace(/\s*\n\s*/g, ', ');
        chip.hidden = false;
      }
      if (Math.abs(chapter.place - goal()) > 0.5) visit(chapter.place);
    },
    { signal }
  );
  measure();
  return {
    visit,
    seek() {
      const chapter = chapters.find(
        ({ section }) => `#${section.getAttribute('aria-labelledby')}` === location.hash
      );
      if (chapter && live()) visit(chapter.place, true);
    },
    get wordsShown() {
      if (!live()) return window.scrollY < window.innerHeight / 2;
      return Math.min(kept, lastStop - kept) < 0.3;
    },
    target: (): Target => ({ page: 'home', box, stop: goal() })
  };
};
