import { expect, test } from 'bun:test';
import { hobbyById } from '../src/skills/data/index';
import { named, names } from '../src/skills/data/names';
import { inLanguage, textsOf, type Translation } from '../src/skills/data/texts';
import { find } from '../src/skills/find/find';

const jumpRope = hobbyById('jump-rope')!;
const skill = (id: string) => jumpRope.skills.find((entry) => entry.id === id)!;
const made = (id: string, change: Partial<Translation> = {}): Translation => {
  const { what, steps, phases, wrong, goal } = textsOf(skill(id));
  return {
    what: `縄 ${what}`,
    steps: steps.map((step) => `日 ${step}`),
    phases: phases?.map((phase) => `段 ${phase}`),
    wrong: wrong.map(([problem, fix]) => [`困 ${problem}`, `直 ${fix}`]),
    goal: goal && `合 ${goal}`,
    ...change
  };
};
const shown = (id: string, entry: Translation) =>
  textsOf(inLanguage(jumpRope, 'ja', { [id]: entry }).skills.find((one) => one.id === id)!);

test('a complete translation is shown, also with phases and a pass mark', () => {
  expect(shown('tj', made('tj'))).toMatchObject({
    lang: 'ja',
    steps: made('tj').steps,
    phases: made('tj').phases!
  });
  expect(shown('double-under', made('double-under')).goal).toStartWith('合 ');
});
test('a sheet that does not match stays English as a whole', () => {
  const english = textsOf(skill('tj'));
  for (const change of [
    { steps: made('tj').steps.slice(1) },
    { phases: undefined },
    { wrong: [] },
    { what: '' },
    { goal: '合' }
  ])
    expect(shown('tj', made('tj', change))).toEqual(english);
});
test('nothing else changes', () => {
  const hobby = inLanguage(jumpRope, 'ja', { tj: made('tj') });
  expect(hobby.skills.map((skill) => ({ ...skill, texts: undefined }))).toEqual(jumpRope.skills);
  expect(hobby.skills.filter(({ texts }) => texts).map(({ id }) => id)).toEqual(['tj']);
});
test('the search reads the translation and the English text', () => {
  const { skills } = inLanguage(jumpRope, 'ja', {
    tj: made('tj', { what: '一回のジャンプで三つの形をつなぐ。' })
  });
  expect(find('jump-rope', skills, '三つの形').map(({ item }) => item.id)).toContain('tj');
  expect(find('jump-rope', skills, 'side swing, toad').map(({ item }) => item.id)).toContain('tj');
});

test('the name that players use comes first, the English one beside it, and the search finds both', () => {
  const spikeIn = (lang: string) =>
    named(hobbyById('kendama')!, lang).skills.find(({ id }) => id === 'spike')!;
  expect(spikeIn('ja')).toMatchObject({ name: 'とめけん', also: 'Spike', called: 'ja' });
  expect(spikeIn('en').name).toBe('Spike');
  const japanese = named(named(hobbyById('kendama')!, 'ja'), 'ja');
  for (const asked of ['spike', 'とめけん', 'tomeken'])
    expect(find('kendama', japanese.skills, asked)[0].item.id).toBe('spike');
});
test('names in another language belong to real skills', () => {
  for (const all of Object.values(names))
    for (const [id, { skills }] of Object.entries(all))
      for (const key of Object.keys(skills ?? {}))
        expect(
          hobbyById(id)!.skills.some((entry) => entry.id === key),
          `${id}/${key}`
        ).toBe(true);
});
