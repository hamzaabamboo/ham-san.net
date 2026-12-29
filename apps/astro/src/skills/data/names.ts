import ja from './translations/names.ja.json';
import th from './translations/names.th.json';
import type { Hobby, Skill } from './types';

/** Level and branch names of a hobby in another language: branches by id, levels in order. `skills` are names that players of that language really use, with a source in the glossary. Japanese ones stand in the data as `ja`. */
export type Names = {
  tracks: Record<string, string>;
  stages: string[];
  skills?: Record<string, string>;
};
export const names: Record<string, Record<string, Names>> = { ja, th };

const called = (skill: Skill, lang: string, own?: string): Skill =>
  own && own !== skill.name && !skill.called
    ? { ...skill, name: own, called: lang as Skill['called'], also: skill.name }
    : skill;

/** The hobby as players of this language call it. Level and branch names change only as a whole, so that a page never mixes two languages in its headings. */
export const named = (hobby: Hobby, lang: string): Hobby => {
  const entry = names[lang]?.[hobby.id];
  const skills =
    lang === 'ja' || lang === 'th'
      ? hobby.skills.map((skill) =>
          called(skill, lang, entry?.skills?.[skill.id] ?? (lang === 'ja' ? skill.ja : undefined))
        )
      : hobby.skills;
  if (
    !entry ||
    entry.stages.length !== hobby.stages.length ||
    hobby.tracks.some(({ id }) => !entry.tracks[id])
  )
    return { ...hobby, skills };
  return {
    ...hobby,
    skills,
    names: lang as Hobby['names'],
    tracks: hobby.tracks.map((track) => ({ ...track, name: entry.tracks[track.id] })),
    stages: hobby.stages.map((stage, index) => ({ ...stage, name: entry.stages[index] }))
  };
};
