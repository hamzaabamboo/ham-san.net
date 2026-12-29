import type { Hobby, Skill } from '../data/types';

/** The tricks of a level in the order in which they stand on the card: branch by branch. */
export const onCard = (hobby: Hobby, stage: number): Skill[] => {
  const order = (skill: Skill) => hobby.tracks.findIndex(({ id }) => id === skill.track);
  return hobby.skills.filter((skill) => skill.stage === stage).sort((a, b) => order(a) - order(b));
};

const known = new WeakMap<Hobby, Map<string, number>>();
/** The place of a trick on the whole card, counted from 1. It stands in the ring until the trick has a picture. */
export const numberOf = (hobby: Hobby, skill: string) => {
  if (!known.has(hobby))
    known.set(
      hobby,
      new Map(
        hobby.stages
          .flatMap((_, stage) => onCard(hobby, stage))
          .map(({ id }, index) => [id, index + 1])
      )
    );
  return known.get(hobby)!.get(skill);
};
