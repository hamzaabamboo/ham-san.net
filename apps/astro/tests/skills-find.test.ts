import { expect, test } from 'bun:test';
import { hobbies } from '../src/skills/data';
import { find, romaji } from '../src/skills/find/find';
import { names } from '../src/skills/find/names';
import { words } from '../src/skills/find/words';

const best = (query: string) =>
  hobbies
    .flatMap((hobby) =>
      find(hobby.id, hobby.skills, query).map(({ item, rank }) => ({
        id: `${hobby.id}/${item.id}`,
        rank
      }))
    )
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map(({ id }) => id);

test('kana are read', () => {
  expect(romaji('とめけん')).toBe('tomeken');
  expect(romaji('ジャグル')).toBe('jaguru');
  expect(romaji('はっしゃ')).toBe('hassha');
  expect(romaji('ファストハンド')).toBe('fasutohando');
});
test.each([
  ['lighthouse', 'kendama/lighthouse'],
  ['灯台', 'kendama/lighthouse'],
  ['todai', 'kendama/lighthouse'],
  ['tōdai', 'kendama/lighthouse'],
  ['toudai', 'kendama/lighthouse'],
  ['tomeken', 'kendama/spike'],
  ['moshikame', 'kendama/moshikame'],
  ['double under', 'jump-rope/double-under'],
  ['nijutobi', 'jump-rope/double-under'],
  ['hayabusa', 'jump-rope/hayabusa'],
  ['anaguma', 'shogi/anaguma'],
  ['bogin', 'shogi/climbing-silver'],
  ['bougin', 'shogi/climbing-silver'],
  ['mills', 'juggling/mills-mess'],
  ['t perm', 'cube/pll-jft'],
  ['kakeashi', 'jump-rope/jog-step'],
  ['sushida', 'typing/sushida-3000'],
  ['BIG FISH', 'darts/big-fish']
])('%s finds %s', (query, id) => {
  expect(best(query)).toContain(id);
});
test.each([
  ['ふらいぱん', 'kendama/frying-pan'],
  ['ﾌﾗｲﾊﾟﾝ', 'kendama/frying-pan'],
  ['フライパン', 'kendama/frying-pan'],
  ['とーど', 'jump-rope/toad'],
  ['モシカメ', 'kendama/moshikame'],
  ['とうだい', 'kendama/lighthouse'],
  ['トウダイ', 'kendama/lighthouse'],
  ['ろっくざべいびー', 'yoyo/rock-the-baby'],
  ['ロックザベイビ', 'yoyo/rock-the-baby'],
  ['ＳＰＩＫＥ', 'kendama/spike']
])('%s finds %s, whatever the kana, the width and the long vowels', (query, id) => {
  expect(best(query)).toContain(id);
});
test('every name in kana is found in the other kana script too', () => {
  const swap = (text: string) =>
    text.replace(/[ァ-ヴぁ-ゔ]/g, (sign) =>
      String.fromCharCode(sign.charCodeAt(0) + (sign >= 'ァ' ? -0x60 : 0x60))
    );
  for (const hobby of hobbies)
    for (const skill of hobby.skills)
      if (/[ァ-ヴぁ-ゔ]/.test(skill.ja ?? ''))
        expect(
          find(hobby.id, hobby.skills, swap(skill.ja!)).some(
            ({ item, rank }) => item.id === skill.id && rank < 2
          ),
          `${hobby.id} ${skill.ja}`
        ).toBe(true);
});
test('every trick is found by its own name, in every script it has', () => {
  for (const hobby of hobbies)
    for (const skill of hobby.skills)
      for (const query of [skill.name, skill.ja])
        if (query)
          expect(
            find(hobby.id, hobby.skills, query).some(
              ({ item, rank }) => item.id === skill.id && rank < 2
            ),
            `${hobby.id} ${query}`
          ).toBe(true);
});
test('every word that people type finds its skill', () => {
  for (const hobby of hobbies)
    for (const [id, list] of Object.entries(words[hobby.id] ?? {}))
      for (const word of list.split(' '))
        expect(
          find(hobby.id, hobby.skills, word).some(({ item, rank }) => item.id === id && rank < 3),
          `${hobby.id}/${id} ${word}`
        ).toBe(true);
});
test('readings: for every name in kanji, and only for real skills', () => {
  for (const hobby of hobbies) {
    for (const id of Object.keys(names[hobby.id] ?? {}))
      expect(
        hobby.skills.some((skill) => skill.id === id),
        `${hobby.id}/${id}`
      ).toBe(true);
    for (const skill of hobby.skills)
      if (/[一-龯]/.test(skill.ja ?? ''))
        expect(names[hobby.id]?.[skill.id], `${hobby.id}/${skill.id}`).toBeTruthy();
  }
});
