import type { Box, Model, Target } from './studio/turn';
import type { homePage } from './room-pages';

export type Flow = 'turns' | 'menu' | 'hero';
type HomePage = ReturnType<typeof homePage>;

const flows: Flow[] = ['turns', 'menu', 'hero'];
const kept = 'room-flow';

export const keptFlow = () => {
  const asked = new URLSearchParams(location.search).get('flow');
  if (asked) sessionStorage.setItem(kept, asked);
  return sessionStorage.getItem(kept) ?? 'hero';
};

export const flowOf = (root: HTMLElement): Flow | undefined => {
  if (!import.meta.env.PUBLIC_ROOM_FREE_VIEW) return undefined;
  const wanted = keptFlow();
  const flow = flows.find((name) => name === wanted);
  document
    .querySelectorAll<HTMLElement>('[data-flow]')
    .forEach((link) => link.toggleAttribute('aria-current', link.dataset.flow === (flow ?? 'now')));
  if (flow) root.dataset.homeFlow = flow;
  else delete root.dataset.homeFlow;
  return flow;
};

type Chapter = { model: Model; scene?: Model; close?: Model };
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

const heroes: Record<string, Chapter> = {
  'home-title': { model: 'heroHome', close: 'closeHome' },
  'home-practice': { model: 'heroHobbies', scene: 'hobbies', close: 'closeHobbies' },
  'home-notes': { model: 'heroNotes', scene: 'notes', close: 'closeNotes' },
  'home-crowd': { model: 'heroEvents', scene: 'events', close: 'closeEvents' },
  'home-photos': { model: 'heroPhotos', scene: 'photos', close: 'closePhotos' },
  'home-builds': { model: 'heroProjects', scene: 'projects', close: 'closeProjects' },
  'home-outro': { model: 'heroHome', close: 'closeHome' }
};
const stretch: Record<string, number> = { 'home-title': 0.75, 'home-outro': 0.55 };
const usualStretch = 1.35;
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
    const inOrder = [...found].sort((a, b) => rank(a.id) - rank(b.id));
    inOrder.reduce((last, next) => {
      last.section.after(next.section);
      return next;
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
          dot.addEventListener('click', () =>
            window.scrollTo({ top: topOf(i), behavior: 'instant' })
          );
          return dot;
        })
      : [];
  track?.replaceChildren(...dots);
  let front: Box = { x: 0, y: 0, side: 1 };
  const place = flow === 'hero' ? wholeScreen : beside;
  let aside = place();
  let current = chapters[0];
  let look: [number, number] = [0, 0];

  const parts = chapters.map(({ id }) => stretch[id] ?? usualStretch);
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((sum, part) => sum + part, 0));
  const whole = starts.at(-1)! + parts.at(-1)!;
  const span = () => Math.max(1, content.offsetHeight - window.innerHeight);
  const along = () => (Math.min(span(), Math.max(0, window.scrollY)) / span()) * whole;
  const topOf = (at: number) => {
    if (!at) return 0;
    return at === parts.length - 1 ? span() : ((starts[at] + 0.02) / whole) * span();
  };
  let act = 0;
  const find = () => {
    if (flow === 'hero') {
      const reached = along();
      const at = Math.max(
        0,
        starts.findLastIndex((start) => start <= reached)
      );
      const share = Math.min(1, (reached - starts[at]) / parts[at]);
      act = at === parts.length - 1 ? 1 - share : share;
      return chapters[at];
    }
    const line = window.innerHeight * (portrait() ? 0.72 : 0.6);
    return (
      chapters.findLast(({ section }) => section.getBoundingClientRect().top < line) ?? chapters[0]
    );
  };
  const read = () => {
    current = find();
    dots.forEach((dot, i) => {
      if (chapters[i] === current) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    const away = current === chapters[0] ? 0 : 1;
    const end = document.documentElement;
    const left = flow === 'hero' ? span() - window.scrollY : Infinity;
    const near = Math.min(window.scrollY, Math.max(0, left));
    const gone = Math.min(1, near / (end.clientHeight * 0.5));
    root.toggleAttribute('data-front-top', !away && window.scrollY < 40);
    content.style.setProperty('--gone', String(gone));
    content.style.setProperty('--name-gone', String(gone));
  };
  const measure = () => {
    const { left, top, width } = picture.getBoundingClientRect();
    front = { x: left, y: top, side: width };
    aside = place();
    read();
  };
  window.addEventListener('scroll', read, { passive: true, signal });
  const sizes = new ResizeObserver(measure);
  sizes.observe(picture);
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
  });
  if (flow === 'menu')
    flowMenu(root, content, signal, (id) => {
      look = leans[id] ?? [0, 0];
    });
  if (flow === 'turns') livingWords(root, content, signal);
  if (flow === 'hero') {
    const chip = root.querySelector<HTMLElement>('[data-tour-focus]');
    content.addEventListener('focusout', () => chip?.setAttribute('hidden', ''), { signal });
    content.addEventListener(
      'focusin',
      ({ target }) => {
        if (!(target instanceof HTMLElement)) return;
        const id = found.find(({ section }) => section.contains(target))?.id ?? '';
        const at = chapters.findIndex((chapter) => chapter.id === (sharing[id] ?? id));
        if (at < 0) return;
        if (chip && at && target.matches(':focus-visible')) {
          chip.textContent = target.innerText.trim().replace(/\s*\n\s*/g, ', ');
          chip.hidden = false;
        }
        if (chapters[at] !== current) window.scrollTo({ top: topOf(at), behavior: 'instant' });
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
      if (flow === 'hero')
        window.scrollTo({ top: topOf(chapters.indexOf(chapter)), behavior: 'instant' });
      else chapter.section.scrollIntoView({ behavior: 'instant', block: 'start' });
    },
    get lifted() {
      return 0;
    },
    get wordsShown() {
      return window.scrollY < window.innerHeight / 2;
    },
    target: (): Target => {
      const plan = flow === 'turns' ? turns : heroes;
      const { model, scene, close } = flow === 'menu' ? turns['home-title'] : plan[current.id];
      const start = model === 'front' || model === 'heroHome';
      return {
        page: `home ${model}`,
        box: start ? front : aside,
        model,
        scene,
        fixed: true,
        ...(close && { act, close }),
        look: flow === 'menu' ? look : undefined
      };
    }
  };
};
