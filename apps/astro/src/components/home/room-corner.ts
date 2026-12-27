import { boxOf, pageOf } from './room-pages';
import { keptFlow } from './room-flows';
import type { Box, Model, Target } from './studio/turn';

const corners: Record<string, { model: Model; scene?: Model }> = {
  projects: { model: 'heroProjects', scene: 'projects' },
  notes: { model: 'heroNotes', scene: 'notes' },
  hobbies: { model: 'heroHobbies', scene: 'hobbies' },
  events: { model: 'heroEvents', scene: 'events' },
  photos: { model: 'heroPhotos', scene: 'photos' },
  about: { model: 'heroAbout' },
  contact: { model: 'heroContact', scene: 'projects' },
  tags: { model: 'heroTags' }
};

const scenes: Record<string, { model: Model; scene?: Model }> = {
  screen: { model: 'heroScreen', scene: 'projects' },
  notebook: { model: 'heroPage' },
  camera: { model: 'heroCamera' },
  typing: { model: 'heroTyping', scene: 'projects' },
  music: { model: 'heroMusic' },
  darts: { model: 'heroBoard' },
  rubiks: { model: 'heroRubiks' },
  penspinning: { model: 'heroPen' },
  kendama: { model: 'heroKendama' },
  cardistry: { model: 'heroCards' },
  yoyo: { model: 'heroYoyo' },
  posture: { model: 'heroRoller' },
  shogi: { model: 'heroShogi' },
  books: { model: 'heroBooks' },
  desk: { model: 'heroNow', scene: 'projects' }
};

export const wantsCorners = (root: HTMLElement) => {
  const flow = keptFlow();
  const on = Boolean(flow) && flow !== 'now' && !root.hasAttribute('data-room-still');
  root.toggleAttribute('data-room-corners', on);
  document.documentElement.toggleAttribute('data-corners', on);
  return on;
};

export const openWindow = (root: HTMLElement, sides?: number[]) => {
  const [top, right, bottom, left] = sides ?? [0, 0, 0, 0];
  root.style.setProperty('--window', `inset(${top}px ${right}px ${bottom}px ${left}px)`);
};

export const cornerPage = (root: HTMLElement, dock: HTMLElement, signal: AbortSignal) => {
  const page = pageOf(location.pathname);
  const { roomDock, roomScene, roomProject } = dock.dataset;
  const { model, scene } = corners[roomDock ?? ''] ?? scenes[roomScene ?? ''] ?? corners.about;
  if (roomProject) {
    root.dataset.roomProject = roomProject;
    document.dispatchEvent(new CustomEvent('room-project', { detail: { slug: roomProject } }));
  } else delete root.dataset.roomProject;
  let box: Box = { x: 0, y: 0, side: 1 };
  const phone = window.matchMedia(
    '(max-width: 720px), (pointer: coarse) and (max-height: 520px) and (max-width: 60rem)'
  );
  const portrait = window.matchMedia('(aspect-ratio < 21/20)');
  const measure = () => {
    const { x: left, y, side: width } = boxOf(dock);
    const height = dock.offsetHeight;
    const about = roomDock === 'about' && phone.matches;
    const close = about && portrait.matches;
    const side = close
      ? Math.min(width * 1.5, height * 2.15)
      : Math.min(Math.max(width, height * 1.5), height * 2.5);
    const center = close ? 0.6 : about ? 0.42 : 0.5;
    box = { x: left + (width - side) / 2, y: y + height * center - side * 0.4, side };
    openWindow(root, [
      y,
      Math.max(0, document.documentElement.clientWidth - left - width),
      Math.max(0, window.innerHeight - y - height),
      left
    ]);
  };
  const sizes = new ResizeObserver(measure);
  sizes.observe(dock);
  sizes.observe(document.documentElement);
  signal.addEventListener('abort', () => sizes.disconnect());
  window.addEventListener('scrollend', measure, { signal });
  document.addEventListener('astro:page-load', measure, { signal });
  measure();
  return { target: (): Target => ({ page, box, model, scene, live: true }) };
};
