import type { Hobby, Skill } from '../data/types';
import { joint, t } from './place';
import type { Marks } from './progress';

/** The name of a stamp with its state in words, for those who do not see the ring. */
export const spoken = (hobby: Hobby, skill: Skill, marks: Marks) => {
  const missing = Object.keys(skill.needs)
    .filter((id) => marks[id] !== 'learned')
    .map((id) => hobby.skills.find((entry) => entry.id === id)!.name);
  const mark = marks[skill.id];
  const state =
    mark === 'learned'
      ? t('skills.stamped')
      : mark
        ? t('skills.learning')
        : missing.length
          ? t('skills.locked', { skills: missing.join(joint(',')) })
          : t('skills.ready');
  return `${skill.name}${joint(',')}${state}`;
};
