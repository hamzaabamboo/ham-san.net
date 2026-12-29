import type { Hobby, Skill } from '../data/types';
import type { Marks } from '../app/progress';

/** The tricks a later level is built on. */
export const keySkills = (hobby: Hobby) => {
  const stage = new Map(hobby.skills.map((skill) => [skill.id, skill.stage]));
  return new Set(
    hobby.skills.flatMap((skill) =>
      Object.keys(skill.needs).filter((need) => stage.get(need)! < skill.stage)
    )
  );
};

export const SHARE = 0.75;
export type Stand = {
  name: string;
  stage: number;
  all: number;
  learned: number;
  percent: number;
  keysLeft: Skill[];
  /** Any of the others, on top of the key tricks. */ moreLeft: number;
  full: boolean;
};

const share = (part: number, all: number) => (all ? Math.floor((part / all) * 100) : 0);
export const percentOf = (skills: Skill[], marks: Marks) =>
  share(skills.filter((skill) => marks[skill.id] === 'learned').length, skills.length);

/** A level is earned with all its key tricks and three quarters of the level. */
export const standsOf = (hobby: Hobby, marks: Marks): Stand[] => {
  const keys = keySkills(hobby);
  return hobby.stages.map(({ name }, stage) => {
    const all = hobby.skills.filter((skill) => skill.stage === stage);
    const learned = all.filter((skill) => marks[skill.id] === 'learned');
    const keysLeft = all.filter((skill) => keys.has(skill.id) && marks[skill.id] !== 'learned');
    const moreLeft = Math.max(0, Math.ceil(all.length * SHARE) - learned.length - keysLeft.length);
    return {
      name,
      stage,
      all: all.length,
      learned: learned.length,
      percent: share(learned.length, all.length),
      keysLeft,
      moreLeft,
      full: !keysLeft.length && !moreLeft
    };
  });
};

/** Levels count from the first one on, without a gap. 0: none yet. */
export const levelOf = (stands: Stand[]) => {
  const open = stands.findIndex((stand) => !stand.full);
  return open < 0 ? stands.length : open;
};
