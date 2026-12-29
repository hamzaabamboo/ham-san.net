import type { Hobby, Skill, Texts } from './types';

/** One sheet in another language, as it lies in `translations/<hobby>.<language>.json`. */
export type Translation = {
  /** Fingerprint of the English text it was made from, see `scripts/check-translations.ts`. */ of?: string;
  what: string;
  steps: string[];
  phases?: string[];
  wrong: [problem: string, fix: string][];
  goal?: string;
};

/** A translation counts only as a whole: a step more or less, and it belongs to another text. */
export const fits = ({ steps, phases, wrong, goal }: Skill, entry?: Translation) =>
  !!entry?.what &&
  entry.steps?.length === steps.length &&
  (entry.phases?.length ?? 0) === (phases?.length ?? 0) &&
  entry.wrong?.length === wrong.length &&
  !!entry.goal === !!goal;

export const inLanguage = (
  hobby: Hobby,
  lang: Texts['lang'],
  entries: Record<string, Translation>
): Hobby => ({
  ...hobby,
  skills: hobby.skills.map((skill) => {
    const entry = entries[skill.id];
    return fits(skill, entry)
      ? {
          ...skill,
          texts: {
            lang,
            what: entry.what,
            steps: entry.steps,
            phases: entry.phases,
            wrong: entry.wrong,
            goal: entry.goal
          }
        }
      : skill;
  })
});

/** What the sheet says, in the language it is there in. */
export const textsOf = (skill: Skill): Texts =>
  skill.texts ?? {
    lang: 'en',
    what: skill.what,
    steps: skill.steps,
    phases: skill.phases?.map(({ text }) => text),
    wrong: skill.wrong,
    goal: skill.goal?.[0]
  };
