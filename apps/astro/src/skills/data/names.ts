import ja from './translations/names.ja.json';
import th from './translations/names.th.json';
import type { Hobby } from './types';

/** Level and branch names of a hobby in another language: branches by id, levels in order. */
export type Names = { tracks: Record<string, string>; stages: string[] };
export const names: Record<string, Record<string, Names>> = { ja, th };

/** Only as a whole, so that a page never mixes two languages in its headings. */
export const named = (hobby: Hobby, lang: string): Hobby => {
  const entry = names[lang]?.[hobby.id];
  if (
    !entry ||
    entry.stages.length !== hobby.stages.length ||
    hobby.tracks.some(({ id }) => !entry.tracks[id])
  )
    return hobby;
  return {
    ...hobby,
    names: lang as Hobby['names'],
    tracks: hobby.tracks.map((track) => ({ ...track, name: entry.tracks[track.id] })),
    stages: hobby.stages.map((stage, index) => ({ ...stage, name: entry.stages[index] }))
  };
};
