import { boxOf, pageOf } from './room-pages';
import type { Box, Model, Target } from './studio/turn';

const kept = 'room-pages';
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

export const wantsCorners = (root: HTMLElement) => {
  if (!import.meta.env.PUBLIC_ROOM_FREE_VIEW) return false;
  const asked = new URLSearchParams(location.search).get('pages');
  if (asked) sessionStorage.setItem(kept, asked);
  const on = sessionStorage.getItem(kept) === 'corner';
  root.toggleAttribute('data-room-corners', on);
  return on;
};

export const openWindow = (root: HTMLElement, sides?: number[]) => {
  const [top, right, bottom, left] = sides ?? [0, 0, 0, 0];
  root.style.setProperty('--window', `inset(${top}px ${right}px ${bottom}px ${left}px)`);
};

export const cornerPage = (root: HTMLElement, dock: HTMLElement, signal: AbortSignal) => {
  const page = pageOf(location.pathname);
  const { model, scene } = corners[dock.dataset.roomDock ?? 'about'] ?? corners.about;
  let box: Box = { x: 0, y: 0, side: 1 };
  const measure = () => {
    const { x: left, y, side: width } = boxOf(dock);
    const height = dock.offsetHeight;
    const side = Math.max(width, height * 1.5);
    box = { x: left + (width - side) / 2, y: y + height / 2 - side * 0.4, side };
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
  return { target: (): Target => ({ page, box, model, scene }) };
};
