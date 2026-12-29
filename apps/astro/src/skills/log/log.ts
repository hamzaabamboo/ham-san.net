import { useSyncExternalStore } from 'react';
import { box } from './box';

/** What somebody did, beside the marks. The marks stay in their own entry, so that older versions of the app keep reading them. */
export type Entry = {
  /** Tries of a day, counted apart for every device: [landed, missed]. Added up when shown, so two devices never overwrite each other. */
  tries?: Record<string, Record<string, [landed: number, missed: number]>>;
  /** Counted or timed results. */
  results?: Record<string, [value: number, day: string, perMinute?: number]>;
  /** The day it was marked as learned. */
  learned?: string;
  /** The day it was last confirmed. */
  seen?: string;
  note?: string;
};
/** A mock exam. `at` is the task where it ended, when it was failed. */
export type Mock = {
  exam: string;
  grade: string;
  day: string;
  passed: boolean;
  at?: number;
  landed?: number[];
};
export type Log = { skills: Record<string, Entry>; exams?: Record<string, Mock> };

const PREFIX = 'skill-tree:log:';
const DEVICE = 'skill-tree:device';
export const logKey = (hobby: string) => PREFIX + hobby;
export const isLogKey = (key: string) => key.startsWith(PREFIX);

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const empty: Log = { skills: {} };
const cache = new Map<string, { text: string | null; log: Log }>();

export const readLog = (hobby: string): Log => {
  const text = box.get(logKey(hobby));
  const known = cache.get(hobby);
  if (known && known.text === text) return known.log;
  let log = empty;
  try {
    if (text) log = { ...empty, ...(JSON.parse(text) as Log) };
  } catch {
    log = known?.log ?? empty;
  }
  cache.set(hobby, { text, log });
  return log;
};

if (typeof window !== 'undefined')
  window.addEventListener('storage', (event) => {
    if (event.key === null || isLogKey(event.key)) emit();
  });

let report: (key: string) => void = () => {};
/** Called after each change made in this window, not after changes that arrive from elsewhere. */
export const reportLog = (to: (key: string) => void) => {
  report = to;
};

const write = (hobby: string, log: Log) => {
  box.set(logKey(hobby), JSON.stringify(log));
  emit();
  report(logKey(hobby));
};

const device = () => {
  const known = box.get(DEVICE);
  if (known) return known;
  const fresh = Math.random().toString(36).slice(2, 8);
  box.set(DEVICE, fresh);
  return fresh;
};
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** The day where the person is, not in London. */
export const dayOf = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const change = (hobby: string, skill: string, by: (entry: Entry) => Entry) => {
  const log = readLog(hobby);
  const entry = Object.fromEntries(
    Object.entries(by(log.skills[skill] ?? {})).filter(([, value]) => value !== undefined)
  );
  if (!log.skills[skill] && !Object.keys(entry).length) return;
  // An emptied entry stays as an empty one. If it went, another device that changed anything in it would bring all of it back.
  write(hobby, { ...log, skills: { ...log.skills, [skill]: entry } });
};

/** Adds one try, or takes one back with `by` -1. */
const count = (hobby: string, skill: string, landed: boolean, by: number, day: string) =>
  change(hobby, skill, (entry) => {
    const mine = entry.tries?.[day]?.[device()] ?? [0, 0];
    const next: [number, number] = [
      Math.max(0, mine[0] + (landed ? by : 0)),
      Math.max(0, mine[1] + (landed ? 0 : by))
    ];
    return {
      ...entry,
      tries: { ...entry.tries, [day]: { ...entry.tries?.[day], [device()]: next } }
    };
  });
/** Counts one try and answers with the way to take it back, also after midnight. */
export const addTry = (
  hobby: string,
  skill: string,
  landed: boolean,
  by: 1 | -1 = 1,
  day = dayOf()
) => {
  count(hobby, skill, landed, by, day);
  return () => count(hobby, skill, landed, -by, day);
};

/** `perMinute` when the speed was measured, because some tests ask for it. */
export const addResult = (
  hobby: string,
  skill: string,
  value: number,
  perMinute?: number,
  day = dayOf()
) => {
  const id = newId();
  change(hobby, skill, (entry) => ({
    ...entry,
    results: {
      ...entry.results,
      [id]: perMinute === undefined ? [value, day] : [value, day, Math.floor(perMinute)]
    }
  }));
  return id;
};
export const dropResult = (hobby: string, skill: string, id: string) =>
  change(hobby, skill, (entry) => {
    const { [id]: _, ...results } = entry.results ?? {};
    return { ...entry, results };
  });
export const setNote = (hobby: string, skill: string, note: string) =>
  change(hobby, skill, (entry) => ({ ...entry, note: note.trim() || undefined }));
export const setLearned = (hobby: string, skill: string, learned: boolean, day = dayOf()) =>
  change(hobby, skill, (entry) => ({
    ...entry,
    learned: learned ? (entry.learned ?? day) : undefined
  }));
export const setSeen = (hobby: string, skill: string, day = dayOf()) =>
  change(hobby, skill, (entry) => ({ ...entry, seen: day }));
export const addMock = (hobby: string, mock: Mock) => {
  const log = readLog(hobby);
  const id = newId();
  write(hobby, { ...log, exams: { ...log.exams, [id]: mock } });
  return id;
};
export const dropMock = (hobby: string, id: string) => {
  const log = readLog(hobby);
  const { [id]: _, ...exams } = log.exams ?? {};
  write(hobby, { ...log, exams });
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useLog = (hobby: string) =>
  useSyncExternalStore(
    subscribe,
    () => readLog(hobby),
    () => empty
  );

let all: Record<string, Log> = {};
const none = {};
/** The logs of every hobby. */
export const useAllLogs = (hobbies: string[]) =>
  useSyncExternalStore(
    subscribe,
    () => {
      const logs = Object.fromEntries(hobbies.map((hobby) => [hobby, readLog(hobby)]));
      if (hobbies.some((hobby) => all[hobby] !== logs[hobby])) all = logs;
      return all;
    },
    () => none as Record<string, Log>
  );
