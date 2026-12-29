import type { Log } from './log';
import { shift, triesOn } from './read';

export type Span = { tries: number; landed: number; learned: number; days: number };

/** What happened from one day to another, both included, over all hobbies. */
export const between = (logs: Log[], from: string, to: string): Span => {
  const days = new Set<string>();
  const span = { tries: 0, landed: 0, learned: 0 };
  const inside = (day: string) => day >= from && day <= to;
  for (const { skills } of logs)
    for (const entry of Object.values(skills)) {
      for (const day of Object.keys(entry.tries ?? {})) {
        if (!inside(day)) continue;
        const [landed, all] = triesOn(entry, day);
        if (all) days.add(day);
        span.tries += all;
        span.landed += landed;
      }
      for (const [, day] of Object.values(entry.results ?? {})) if (inside(day)) days.add(day);
      if (entry.learned && inside(entry.learned)) {
        span.learned += 1;
        days.add(entry.learned);
      }
    }
  return { ...span, days: days.size };
};
/** Weeks start on Monday. */
export const weekStart = (day: string) =>
  shift(day, -((new Date(`${day}T12:00Z`).getUTCDay() + 6) % 7));
export const monthStart = (day: string) => `${day.slice(0, 8)}01`;
