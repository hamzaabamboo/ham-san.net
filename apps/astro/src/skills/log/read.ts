import type { Entry } from './log';

export const triesOn = (entry: Entry | undefined, day: string): [landed: number, all: number] =>
  Object.values(entry?.tries?.[day] ?? {}).reduce<[number, number]>(
    ([landed, all], [yes, no]) => [landed + yes, all + yes + no],
    [0, 0]
  );
/** Days with at least one try, oldest first. */
export const triedDays = (entry?: Entry) =>
  Object.keys(entry?.tries ?? {})
    .filter((day) => triesOn(entry, day)[1])
    .sort();

type Result = NonNullable<Entry['results']>[string];
/** The best result, or the best one that was at least as fast as `pace`. */
export const bestOf = (entry: Entry | undefined, less = false, pace = 0) =>
  Object.values(entry?.results ?? {})
    .filter(([, , speed]) => !pace || (speed ?? 0) >= pace)
    .reduce<Result | undefined>(
      (best, result) =>
        !best ||
        (less ? result[0] < best[0] : result[0] > best[0]) ||
        (result[0] === best[0] && result[1] < best[1])
          ? result
          : best,
      undefined
    );

const latest = (days: (string | undefined)[]) =>
  days
    .filter((day): day is string => !!day)
    .sort()
    .at(-1);
export const lastDone = (entry?: Entry) =>
  latest([
    entry?.learned,
    entry?.seen,
    ...triedDays(entry),
    ...Object.values(entry?.results ?? {}).map(([, day]) => day)
  ]);

const DAY = 86_400_000;
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const shift = (day: string, by: number) =>
  new Date(Date.parse(day) + by * DAY).toISOString().slice(0, 10);
export const FADES_AFTER = 45;
/** Learned, but not touched for long. Without a date nobody knows, so nobody is asked. */
export const mayHaveFaded = (entry: Entry | undefined, today: string) => {
  const last = lastDone(entry);
  return !!last && daysBetween(last, today) >= FADES_AFTER;
};
