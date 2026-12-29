import { expect, test } from 'bun:test';
import { hobbies } from '../src/skills/data/index';
import { names } from '../src/skills/find/names';

test('skill sheets have valid sources, steps and prerequisites', () => {
  const problems: string[] = [];
  for (const hobby of hobbies) {
    const ids = new Set(hobby.skills.map((skill) => skill.id));
    const say = (skill: string, text: string) => problems.push(`${hobby.id}/${skill}: ${text}`);
    if (ids.size !== hobby.skills.length) say('*', 'duplicate id');
    const known = (key: string) => key in hobby.sources;
    const depth = new Map<string, number>();
    const walk = (id: string, path: string[]): number => {
      if (path.includes(id)) {
        say(id, `cycle ${[...path, id].join(' > ')}`);
        return 0;
      }
      const seen = depth.get(id);
      if (seen !== undefined) return seen;
      const needs = Object.keys(hobby.skills.find((skill) => skill.id === id)?.needs ?? {});
      const value = needs.length
        ? 1 + Math.max(...needs.map((need) => walk(need, [...path, id])))
        : 0;
      depth.set(id, value);
      return value;
    };
    for (const skill of hobby.skills) {
      walk(skill.id, []);
      if (!hobby.tracks.some((track) => track.id === skill.track))
        say(skill.id, `unknown track ${skill.track}`);
      if (!hobby.stages[skill.stage]) say(skill.id, `unknown stage ${skill.stage}`);
      // Long advanced combinations need more room, or the sheet cannot teach them.
      if (skill.steps.length < 2 || skill.steps.length > (skill.stage >= 4 ? 32 : 8))
        say(skill.id, `${skill.steps.length} steps`);
      if (!skill.wrong.length) say(skill.id, 'nothing under what goes wrong');
      if (skill.what.length > 130) say(skill.id, `long summary (${skill.what.length})`);
      if (skill.steps.length > 10 && !skill.phases) say(skill.id, 'long, but without phases');
      if (skill.phases) {
        const ends = skill.phases.map(({ through }) => through);
        if (skill.steps.length < 7 || ends.length < 4 || ends.length > 6)
          say(skill.id, `${ends.length} phases for ${skill.steps.length} steps`);
        if (
          ends.some((end, index) => end <= (ends[index - 1] ?? 0)) ||
          ends.at(-1) !== skill.steps.length
        )
          say(skill.id, 'phases do not cover the steps');
        for (const { text } of skill.phases)
          if (text.length > 70) say(skill.id, `long phase (${text.length})`);
      }
      for (const step of skill.steps)
        if (step.length > 110) say(skill.id, `long step (${step.length})`);
      for (const [need, origin] of Object.entries(skill.needs)) {
        const other = hobby.skills.find((entry) => entry.id === need);
        if (!other) say(skill.id, `needs unknown skill ${need}`);
        else if (other.stage > skill.stage) say(skill.id, `needs ${need} from a later stage`);
        if (origin !== 'tutorial' && origin !== 'own' && !known(origin))
          say(skill.id, `unknown origin ${origin}`);
      }
      for (const key of [
        ...skill.levels.map(([source]) => source),
        ...(skill.read ?? []),
        ...(skill.goal ? [skill.goal[1]] : [])
      ])
        if (!known(key)) say(skill.id, `unknown source ${key}`);
      if (!/^https:\/\//.test(skill.tutorial.url)) say(skill.id, 'tutorial address');
      if (/[—]/.test(JSON.stringify(skill))) say(skill.id, 'em dash');
      if (/[一-龯]/.test(skill.ja ?? '') && !names[hobby.id]?.[skill.id])
        say(skill.id, `no reading for ${skill.ja} in find/names.ts`);
    }
    const needs = hobby.skills.flatMap((skill) => Object.values(skill.needs));
    console.log(
      `${hobby.id}: ${hobby.skills.length} skills, ${needs.length} links (${needs.filter((origin) => origin === 'own').length} own judgement), ${hobby.skills.filter((skill) => skill.levels.length).length} placed by a published list`
    );
  }
  expect(problems).toEqual([]);
});
