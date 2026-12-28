import { useSyncExternalStore, type MouseEvent } from 'react';
import { place } from './place';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
window.addEventListener('popstate', emit);

const current = () => location.pathname.slice(place.base.length);
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const href = (...parts: string[]) => `${place.base}/${parts.join('/')}${location.search}`;

export const go = (to: string, replace = false) => {
  if (to === location.pathname + location.search) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  emit();
};

export const link = (to: string, replace = false) => ({
  href: to,
  onClick: (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    go(to, replace);
  }
});

export const useRoute = () => {
  const path = useSyncExternalStore(subscribe, current);
  const [hobby, skill] = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { hobby, skill };
};
