import { useSyncExternalStore } from 'react';
import { css } from 'styled-system/css';
import { box } from '../log/box';
import { chip } from './parts';
import { t } from './place';

const KEY = 'skill-tree:view';
export type View = 'card' | 'map' | 'list';
const views: View[] = ['card', 'map', 'list'];
const listeners = new Set<() => void>();
const read = (): View => views.find((view) => view === box.get(KEY)) ?? 'card';
export const setView = (view: View) => {
  box.set(KEY, view);
  listeners.forEach((listener) => listener());
};
/** Card, map or list, remembered for every hobby on this device. */
export const useView = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, read);

const nameOf = (view: View) =>
  ({ card: t('skills.card'), map: t('skills.map'), list: t('skills.list') })[view];
export const ViewSwitch = ({ view }: { view: View }) => (
  <div className={css({ display: 'flex', gap: '2px', flexShrink: 0 })}>
    {views.map((entry) => (
      <button
        key={entry}
        className={chip}
        aria-pressed={view === entry}
        onClick={() => setView(entry)}
      >
        {nameOf(entry)}
      </button>
    ))}
  </div>
);
