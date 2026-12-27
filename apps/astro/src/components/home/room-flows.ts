import type { Box, Model, Target } from './studio/turn';
import type { homePage } from './room-pages';
import { roomPath, type Stop } from './room-path';

export type Flow = 'turns' | 'menu' | 'hero';
type HomePage = ReturnType<typeof homePage>;

const flows: Flow[] = ['turns', 'menu', 'hero'];
const kept = 'room-flow';

export const keptFlow = () => {
  if (!import.meta.env.PUBLIC_ROOM_FREE_VIEW) return 'hero';
  const asked = new URLSearchParams(location.search).get('flow');
  if (asked) sessionStorage.setItem(kept, asked);
  return sessionStorage.getItem(kept) ?? 'hero';
};

export const flowOf = (root: HTMLElement): Flow | undefined => {
  const wanted = keptFlow();
  const flow = flows.find((name) => name === wanted);
  document.documentElement.dataset.flow = wanted;
  if (flow) root.dataset.homeFlow = flow;
  else delete root.dataset.homeFlow;
  return flow;
};

type Chapter = { model: Model; scene?: Model };
const turns: Record<string, Chapter> = {
  'home-title': { model: 'front' },
  'home-builds': { model: 'desk', scene: 'projects' },
  'home-now': { model: 'desk', scene: 'projects' },
  'home-photos': { model: 'door', scene: 'photos' },
  'home-notes': { model: 'shelf', scene: 'notes' },
  'home-work': { model: 'shelf', scene: 'notes' },
  'home-crowd': { model: 'wall', scene: 'events' },
  'home-practice': { model: 'back', scene: 'hobbies' },
  'home-outro': { model: 'back' }
};

const heroes: Record<string, Stop> = {
  'home-title': { model: 'heroHome', close: ['closeHome'], stretch: 0.75, lasts: 1 },
  'home-practice': {
    model: 'heroHobbies',
    scene: 'hobbies',
    close: ['closeFloor', 'closeCards', 'closePen', 'closeKendama'],
    stretch: 3.8,
    lasts: 9
  },
  'home-notes': {
    model: 'heroNotes',
    scene: 'notes',
    close: ['closeNotes'],
    stretch: 1.3,
    lasts: 2.2
  },
  'home-crowd': {
    model: 'heroEvents',
    scene: 'events',
    close: ['closeEvents'],
    stretch: 1.7,
    lasts: 3
  },
  'home-photos': {
    model: 'heroPhotos',
    scene: 'photos',
    close: ['closePhotos'],
    stretch: 1.6,
    lasts: 3.4,
    arrives: 1.2
  },
  'home-builds': {
    model: 'heroProjects',
    scene: 'projects',
    close: ['closeProjects'],
    stretch: 1.6,
    lasts: 3.2,
    arrives: 1.4
  },
  'home-outro': {
    model: 'heroHome',
    close: ['closeHome'],
    stretch: 0.6,
    lasts: 1,
    arrives: 1.2,
    leaving: true
  }
};
const heroOrder = Object.keys(heroes);
const sharing: Record<string, string> = { 'home-now': 'home-builds', 'home-work': 'home-notes' };
const links: Record<number, string> = {
  1: 'home-builds',
  3: 'home-photos',
  6: 'home-notes',
  7: 'home-crowd',
  9: 'home-practice'
};

const portrait = () => window.innerWidth / window.innerHeight < 1.05;
const beside = (): Box => {
  const [width, height] = [window.innerWidth, window.innerHeight];
  if (portrait()) {
    const side = Math.min(width * 1.02, height * 0.47);
    return { x: width / 2 - side * 0.5, y: height * 0.27 - side * 0.4, side };
  }
  const side = Math.min(width * 0.58, height * 1.12);
  return { x: width * 0.72 - side * 0.5, y: height * 0.53 - side * 0.4, side };
};

const wholeScreen = (): Box => {
  const [width, height] = [window.innerWidth, window.innerHeight];
  const bar = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4;
  const tall = height * 0.7;
  const side = Math.min(Math.max(width, tall * 1.5), tall * 2.5);
  return { x: (width - side) / 2, y: bar + tall / 2 - side * 0.4, side };
};

const leans: Record<string, [number, number]> = {
  projects: [20, -3],
  notes: [-13, -4],
  hobbies: [-7, 3],
  events: [-17, -1],
  photos: [12, 6]
};

const flowMenu = (
  root: HTMLElement,
  content: HTMLElement,
  signal: AbortSignal,
  lean: (id: string) => void
) => {
  const menu = document.createElement('nav');
  menu.className = 'flow-menu';
  const names = Array.from(
    root.querySelectorAll<HTMLAnchorElement>('[data-room-destination]')
  ).filter(({ dataset }) => leans[dataset.roomDestination ?? '']);
  names.forEach((name) => {
    const link = document.createElement('a');
    const id = name.dataset.roomDestination!;
    link.href = name.href;
    link.textContent = name.textContent!.trim();
    link.dataset.flowName = id;
    const point = (on: boolean) => () => {
      lean(on ? id : '');
      root.dispatchEvent(new CustomEvent('room-look', { detail: on ? id : '' }));
    };
    link.addEventListener('pointerenter', point(true));
    link.addEventListener('pointerleave', point(false));
    link.addEventListener('focus', point(true));
    link.addEventListener('blur', point(false));
    menu.append(link);
  });
  content.querySelector('.home-front')?.append(menu);
  root.addEventListener(
    'room-over',
    (event) => {
      const id = (event as CustomEvent<string>).detail;
      menu.querySelectorAll<HTMLElement>('a').forEach((link) => {
        link.toggleAttribute('data-over', link.dataset.flowName === id);
      });
    },
    { signal }
  );
  signal.addEventListener('abort', () => menu.remove());
};

const livingWords = (root: HTMLElement, content: HTMLElement, signal: AbortSignal) => {
  const tell = (name: string, detail: unknown, from: EventTarget = root) =>
    from.dispatchEvent(new CustomEvent(name, { detail }));
  content.querySelectorAll<HTMLElement>('[data-room-thing]').forEach((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.textContent!.trim();
    item.replaceChildren(button);
    button.addEventListener(
      'click',
      () => tell('room-touch', { id: item.dataset.roomThing, from: button }),
      { signal }
    );
  });
  const things: [string, string][] = [
    ['.home-notes a', 'notes'],
    ['.home-crowd a', 'penlight'],
    ['.home-gallery a', 'photos'],
    ['.home-now a', 'projects']
  ];
  const under = (event: Event) => {
    const { target } = event;
    if (!(target instanceof Element)) return;
    const project = target.closest<HTMLAnchorElement>('.home-builds .project-card');
    if (project)
      tell('room-project', { slug: project.pathname.split('/').filter(Boolean).pop() }, document);
    const thing =
      target.closest<HTMLElement>('[data-room-thing]')?.dataset.roomThing ??
      things.find(([selector]) => target.closest(selector))?.[1];
    tell('room-look', thing ?? '');
  };
  content.addEventListener('pointerover', under, { signal });
  content.addEventListener('focusin', under, { signal });
};

export const flowPage = (
  flow: Flow,
  root: HTMLElement,
  content: HTMLElement,
  signal: AbortSignal
): HomePage => {
  const picture = content.querySelector<HTMLElement>('[data-front-room]')!;
  const intro = content.querySelector<HTMLElement>('.front-words');
  const track = root.querySelector<HTMLElement>('[data-tour-track]');
  const found = Array.from(content.querySelectorAll<HTMLElement>('section[aria-labelledby]')).map(
    (section) => ({ section, id: section.getAttribute('aria-labelledby')! })
  );
  const chapters =
    flow === 'hero'
      ? heroOrder.flatMap((id) => found.filter((chapter) => chapter.id === id))
      : found;
  if (flow === 'hero') {
    const rank = (id: string) => heroOrder.indexOf(sharing[id] ?? id);
    const arrange = (sections: typeof found) =>
      sections.reduce((last, next) => {
        if (last.section.nextElementSibling !== next.section) last.section.after(next.section);
        return next;
      });
    arrange([...found].sort((a, b) => rank(a.id) - rank(b.id)));
    signal.addEventListener('abort', () => {
      if (content.isConnected) arrange(found);
      content.style.removeProperty('--words-gone');
    });
  }
  const dots =
    flow === 'hero'
      ? chapters.map(({ section }, i) => {
          const dot = document.createElement('button');
          const name = section.querySelector('h1, h2')?.textContent?.trim() ?? '';
          dot.type = 'button';
          dot.title = name;
          dot.setAttribute('aria-label', name);
          dot.addEventListener('click', () => jump(i));
          return dot;
        })
      : [];
  track?.replaceChildren(...dots);
  const actions = content.querySelector<HTMLElement>('.front-actions');
  let lastView = { top: 0, bottom: 1, aspect: 1 };
  let front: Box = { x: 0, y: 0, side: 1 };
  const place = flow === 'hero' ? wholeScreen : beside;
  const controls = track?.parentElement;
  let aside = place();
  let current = chapters[0];
  let look: [number, number] = [0, 0];

  const path = flow === 'hero' ? roomPath(chapters.map(({ id }) => heroes[id])) : undefined;
  let tourHeight = 0;
  let viewWidth = window.innerWidth;
  let progress = 0;
  let footerShare = 0;
  let previousTop = -1;
  let previousSpan = 0;
  const span = (height: number) => Math.max(1, height - window.innerHeight);
  const jump = (at: number) => {
    tourHeight = content.offsetHeight;
    viewWidth = window.innerWidth;
    window.scrollTo({ top: path!.topOf(at) * span(tourHeight), behavior: 'instant' });
    read();
    path!.hop();
  };
  const seen = () => path!.read(performance.now(), root.dataset.roomMotion === 'off');
  let lifted = 0;
  let marked = -1;
  const mark = (at: number, act: number) => {
    const end = at === chapters.length - 1;
    const words = at ? 1 : Math.min(1, act / 0.55);
    const buttons = end ? 1 - Math.max(0, act - 0.4) / 0.6 : words;
    content.style.setProperty('--gone', buttons.toFixed(3));
    content.style.setProperty('--words-gone', words.toFixed(3));
    if (at === marked) return;
    marked = at;
    current = chapters[at];
    dots.forEach((dot, i) => {
      if (i === at) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
  };
  const read = () => {
    if (path) {
      const height = content.offsetHeight;
      const length = span(height);
      const resized = height !== tourHeight || viewWidth !== window.innerWidth;
      if (!resized && previousTop === window.scrollY && previousSpan === length) return;
      previousSpan = length;
      const footer = () => Math.max(1, document.documentElement.scrollHeight - height);
      if (tourHeight && resized) {
        const top = progress * length + (footerShare ? footerShare * footer() : 0);
        window.scrollTo({ top, behavior: 'instant' });
      }
      tourHeight = height;
      viewWidth = window.innerWidth;
      previousTop = window.scrollY;
      progress = Math.min(1, Math.max(0, previousTop / length));
      path.scroll(progress);
      lifted = Math.max(0, Math.round(previousTop - length));
      footerShare = lifted ? Math.min(1, lifted / footer()) : 0;
      document.documentElement.style.setProperty('--lifted', `${lifted}px`);
      root.toggleAttribute('data-front-top', window.scrollY < 40);
      return;
    }
    const line = window.innerHeight * (portrait() ? 0.72 : 0.6);
    current =
      chapters.findLast(({ section }) => section.getBoundingClientRect().top < line) ?? chapters[0];
    const away = current === chapters[0] ? 0 : 1;
    const gone = Math.min(1, window.scrollY / (document.documentElement.clientHeight * 0.5));
    root.toggleAttribute('data-front-top', !away && window.scrollY < 40);
    content.style.setProperty('--gone', String(gone));
    content.style.setProperty('--name-gone', String(gone));
  };
  const aboveFooter = (): Box => {
    const { top, bottom, aspect } = lastView;
    const side = Math.min(front.side, Math.max(84, bottom - lifted - top) / aspect);
    const limit = bottom - side * aspect;
    const risen = root.hasAttribute('data-room-flying') ? lifted : 0;
    return {
      x: front.x + (front.side - side) / 2,
      y: Math.min(limit, (lifted + top + limit) / 2) - risen,
      side
    };
  };
  const measure = () => {
    const { left, top, width } = picture.getBoundingClientRect();
    front = { x: left, y: top, side: width };
    aside = place();
    if (controls && flow === 'hero') {
      const row = controls.offsetWidth > controls.offsetHeight;
      const style = getComputedStyle(controls);
      aside.controls = {
        top: document.getElementById('main-nav')?.offsetHeight ?? 64,
        right: row ? 0 : controls.offsetWidth + (parseFloat(style.right) || 0),
        bottom: row ? controls.offsetHeight + (parseFloat(style.bottom) || 0) : 0
      };
    }
    const compact = getComputedStyle(picture).position === 'relative';
    const stacked = portrait() || (compact && actions && actions.offsetLeft < left + width);
    lastView = {
      top: (aside.controls?.top ?? 64) + 12,
      bottom:
        (stacked && actions
          ? actions.offsetTop
          : window.innerHeight - (aside.controls?.bottom ?? 0)) - 12,
      aspect: portrait() ? 1 : 0.86
    };
    read();
  };
  window.addEventListener('resize', measure, { signal });
  window.addEventListener('scroll', read, { passive: true, signal });
  const sizes = new ResizeObserver(measure);
  sizes.observe(picture);
  if (controls) sizes.observe(controls);
  if (flow === 'hero') {
    if (intro) sizes.observe(intro);
    if (actions) sizes.observe(actions);
  }
  sizes.observe(document.documentElement);
  const inside = new MutationObserver(() => {
    const entered = root.hasAttribute('data-room-entered');
    content.toggleAttribute('data-leaving', entered);
    content.toggleAttribute('data-arriving', !entered);
  });
  inside.observe(root, { attributeFilter: ['data-room-entered'] });
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    inside.disconnect();
    delete root.dataset.homeFlow;
    document.documentElement.style.removeProperty('--lifted');
  });
  if (flow === 'menu')
    flowMenu(root, content, signal, (id) => {
      look = leans[id] ?? [0, 0];
    });
  if (flow === 'turns') livingWords(root, content, signal);
  if (flow === 'hero') {
    const chip = root.querySelector<HTMLElement>('[data-tour-focus]');
    intro?.querySelectorAll<HTMLAnchorElement>('[data-tour-jump]').forEach((link) => {
      const stop = chapters.find(({ id }) => id === link.dataset.tourJump);
      if (!stop) return;
      link.addEventListener(
        'click',
        (event) => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          if (!root.hasAttribute('data-room-revealed')) return;
          const heading = stop.section.querySelector<HTMLElement>('h2[tabindex]');
          if (!heading?.isConnected) return;
          event.preventDefault();
          heading.focus({ preventScroll: true });
        },
        { signal }
      );
    });
    content.addEventListener('focusout', () => chip?.setAttribute('hidden', ''), { signal });
    content.addEventListener(
      'focusin',
      ({ target }) => {
        if (!(target instanceof HTMLElement)) return;
        const id = found.find(({ section }) => section.contains(target))?.id ?? '';
        const at = chapters.findIndex((chapter) => chapter.id === (sharing[id] ?? id));
        if (at < 0) return;
        if (chip && at && target.tabIndex >= 0 && target.matches(':focus-visible')) {
          chip.textContent = target.innerText.trim().replace(/\s*\n\s*/g, ', ');
          chip.hidden = false;
        }
        if (chapters[at] !== current) jump(at);
      },
      { signal }
    );
    signal.addEventListener('abort', () => chip?.setAttribute('hidden', ''));
  }
  measure();
  const visit = (stop: number, instant = false) => {
    const link = found
      .find(({ id }) => id === links[stop])
      ?.section.querySelector<HTMLAnchorElement>('.home-chapter-link');
    if (link) link.click();
    else window.scrollTo({ top: 0, behavior: instant ? 'instant' : 'smooth' });
  };
  return {
    visit,
    seek() {
      const asked = location.hash.slice(1);
      const chapter = chapters.find(
        ({ id }) => id === (flow === 'hero' ? (sharing[asked] ?? asked) : asked)
      );
      if (!chapter) return;
      if (path) jump(chapters.indexOf(chapter));
      else chapter.section.scrollIntoView({ behavior: 'instant', block: 'start' });
    },
    get lifted() {
      return lifted;
    },
    get wordsShown() {
      return window.scrollY < window.innerHeight / 2;
    },
    target: (): Target => {
      if (path) {
        const { hops, leaving, at, ...view } = seen();
        mark(at, view.act);
        const box = view.model === 'heroHome' ? (leaving ? aboveFooter() : front) : aside;
        const from = view.before?.model === 'heroHome' ? front : aside;
        return {
          page: `home ${hops}`,
          box,
          fixed: true,
          ...view,
          before: view.before && { ...view.before, box: from }
        };
      }
      const { model, scene } = flow === 'menu' ? turns['home-title'] : turns[current.id];
      return {
        page: `home ${model}`,
        box: model === 'front' ? front : aside,
        model,
        scene,
        fixed: true,
        look: flow === 'menu' ? look : undefined
      };
    }
  };
};
