import type { Box, Model, Target } from './studio/turn';
import type { homePage } from './room-pages';

export type Flow = 'turns' | 'menu' | 'hero';
type HomePage = ReturnType<typeof homePage>;

const flows: Flow[] = ['turns', 'menu', 'hero'];
const kept = 'room-flow';

export const keptFlow = () => {
  const asked = new URLSearchParams(location.search).get('flow');
  if (asked) sessionStorage.setItem(kept, asked);
  return sessionStorage.getItem(kept);
};

export const flowOf = (root: HTMLElement): Flow | undefined => {
  if (!import.meta.env.PUBLIC_ROOM_FREE_VIEW) return undefined;
  const asked = new URLSearchParams(location.search).get('flow');
  if (asked) sessionStorage.setItem(kept, asked);
  const flow = flows.find((name) => name === sessionStorage.getItem(kept));
  document
    .querySelectorAll<HTMLElement>('[data-flow]')
    .forEach((link) => link.toggleAttribute('aria-current', link.dataset.flow === (flow ?? 'now')));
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

const heroes: Record<string, Chapter> = {
  'home-title': { model: 'front' },
  'home-practice': { model: 'heroHobbies', scene: 'hobbies' },
  'home-notes': { model: 'heroNotes', scene: 'notes' },
  'home-crowd': { model: 'heroEvents', scene: 'events' },
  'home-photos': { model: 'heroPhotos', scene: 'photos' },
  'home-builds': { model: 'heroProjects', scene: 'projects' },
  'home-now': { model: 'heroNow', scene: 'projects' },
  'home-outro': { model: 'front' }
};
const heroOrder = Object.keys(heroes);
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
  const side = Math.max(width, tall * 1.5);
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
    button.addEventListener('click', () => tell('room-touch', item.dataset.roomThing), { signal });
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
  const dots =
    flow === 'hero'
      ? chapters.map(({ section }, i) => {
          const dot = document.createElement('button');
          const name = section.querySelector('h1, h2')?.textContent?.trim() ?? '';
          dot.type = 'button';
          dot.title = name;
          dot.setAttribute('aria-label', name);
          dot.addEventListener('click', () =>
            window.scrollTo({ top: i * stride(), behavior: 'instant' })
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

  const stride = () =>
    Math.max(1, content.offsetHeight - window.innerHeight) / (chapters.length - 1);
  const find = () => {
    if (flow === 'hero') return chapters[Math.round(window.scrollY / stride())] ?? chapters[0];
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
    const gone = Math.min(1, window.scrollY / (window.innerHeight * 0.5));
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
      const chapter = chapters.find(({ id }) => `#${id}` === location.hash);
      chapter?.section.scrollIntoView({ behavior: 'instant', block: 'start' });
    },
    get lifted() {
      return 0;
    },
    get wordsShown() {
      return window.scrollY < window.innerHeight / 2;
    },
    target: (): Target => {
      const plan = flow === 'turns' ? turns : heroes;
      const { model, scene } = flow === 'menu' ? turns['home-title'] : plan[current.id];
      const start = model === 'front';
      return {
        page: `home ${model}`,
        box: start ? front : aside,
        model,
        scene,
        fixed: true,
        look: flow === 'menu' ? look : undefined
      };
    }
  };
};
