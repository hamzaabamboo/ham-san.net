import { useSyncExternalStore } from 'react';
import type { Hobby, Skill } from '../data/types';
import { setLearned } from '../log/log';

export type Mark = 'learning' | 'learned';
type Store = Record<string, Record<string, Mark>>;

export const KEY = 'skill-tree:progress';
const listeners = new Set<() => void>();

const read = (): Store => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
};

let store = typeof localStorage === 'undefined' ? {} : read();
const emit = () => listeners.forEach((listener) => listener());

if (typeof window !== 'undefined')
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    store = read();
    emit();
  });

let report = () => {};
/** Called after each mark made in this window, not after marks that arrive from elsewhere. */
export const reportMarks = (to: () => void) => {
  report = to;
};

export const setMarks = (hobby: string, changes: Record<string, Mark | undefined>) => {
  store = read();
  const marks = { ...store[hobby] };
  for (const [id, mark] of Object.entries(changes)) {
    if (mark) marks[id] = mark;
    else delete marks[id];
  }
  store = { ...store, [hobby]: marks };
  localStorage.setItem(KEY, JSON.stringify(store));
  emit();
  report();
  for (const [id, mark] of Object.entries(changes)) setLearned(hobby, id, mark === 'learned');
};

const none: Record<string, Mark> = {};
const nothing: Store = {};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useMarks = (hobby: string) =>
  useSyncExternalStore(
    subscribe,
    () => store[hobby] ?? none,
    () => none
  );
/** The marks of every hobby. */
export const useAllMarks = () =>
  useSyncExternalStore(
    subscribe,
    () => store,
    () => nothing
  );

export type Marks = Record<string, Mark>;

export const isReady = (skill: Skill, marks: Marks) =>
  !marks[skill.id] && Object.keys(skill.needs).every((need) => marks[need] === 'learned');

export const nextSkills = (hobby: Hobby, marks: Marks) => {
  const byStage = (a: Skill, b: Skill) => a.stage - b.stage;
  return [
    ...hobby.skills.filter((skill) => marks[skill.id] === 'learning').sort(byStage),
    ...hobby.skills.filter((skill) => isReady(skill, marks)).sort(byStage)
  ];
};

/** Everything a skill rests on that is not learned yet. */
export const unlearnedBefore = (hobby: Hobby, skill: Skill, marks: Marks) => {
  const found = new Set<string>();
  const visit = (id: string) => {
    for (const need of Object.keys(hobby.skills.find((entry) => entry.id === id)?.needs ?? {})) {
      if (found.has(need)) continue;
      found.add(need);
      visit(need);
    }
  };
  visit(skill.id);
  return [...found].filter((id) => marks[id] !== 'learned');
};
