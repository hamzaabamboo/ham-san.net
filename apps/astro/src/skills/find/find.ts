import { names } from './names';
import { words as typed } from './words';

const syllables: Record<string, string> = Object.fromEntries(
  'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゔvu ぁa ぃi ぅu ぇe ぉo'
    .split(' ')
    .map((pair) => [pair[0], pair.slice(1)])
);
const small: Record<string, string> = {
  ゃ: 'ya',
  ゅ: 'yu',
  ょ: 'yo',
  ぁ: 'a',
  ぃ: 'i',
  ぅ: 'u',
  ぇ: 'e',
  ぉ: 'o'
};

/** Full width for half width, and one of the two kana scripts for both. */
const hiragana = (text: string) =>
  text
    .normalize('NFKC')
    .replace(/[ァ-ヴ]/g, (sign) => String.fromCharCode(sign.charCodeAt(0) - 0x60));

/** Kana in Latin letters. Kanji and signs are left out. */
export const romaji = (text: string) => {
  const kana = [...hiragana(text)];
  let out = '';
  for (let index = 0; index < kana.length; index += 1) {
    const [sign, next] = [kana[index], kana[index + 1]];
    if (sign === 'っ') {
      out += syllables[next]?.[0] ?? '';
      continue;
    }
    const sound = syllables[sign];
    if (!sound) {
      if (sign === ' ' || sign === '〜') out += ' ';
      continue;
    }
    const glide = small[next];
    if (!glide || !/[iuoe]$/.test(sound)) {
      out += sound;
      continue;
    }
    const stem = sound.slice(0, -1);
    out +=
      glide.length > 1 ? stem + (/(sh|ch|j)$/.test(stem) ? glide.slice(1) : glide) : stem + glide;
    index += 1;
  }
  return out;
};

/** Spelling that people do not agree on goes: spaces, hyphens, long vowels, apostrophes. */
export const plain = (text: string) =>
  hiragana(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[\s\-_'’.,〜~・/()ー]+/g, '')
    .replace(/(oo|ou|oh(?![aeiou]))/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/mb/g, 'nb');

type Named = {
  id: string;
  name: string;
  ja?: string;
  also?: string;
  what: string;
  texts?: { what: string };
};
export type Found<T> = { item: T; rank: number };

/** Best first: the name starts with it, a word of the name does, the name has it, the description has it. */
export const find = <T extends Named>(hobby: string, items: T[], query: string): Found<T>[] => {
  const wanted = plain(query);
  if (!wanted) return [];
  // Somebody types とうだい for 灯台, and the reading is known in Latin letters.
  const read = /^[ぁ-ゔ]{2,}$/.test(wanted) ? plain(romaji(query)) : undefined;
  const ranks = [wanted, ...(read ? [read] : [])];
  return items
    .flatMap((item) => {
      const others = `${names[hobby]?.[item.id] ?? ''} ${typed[hobby]?.[item.id] ?? ''}`;
      const titles = [
        item.name,
        item.also ?? '',
        item.ja ?? '',
        romaji(item.ja ?? ''),
        others,
        item.id
      ];
      const whole = titles.map(plain);
      const words = titles.flatMap((title) => title.split(/[\s\-〜]+/)).map(plain);
      const has = (fits: (title: string, asked: string) => boolean, among: string[]) =>
        ranks.some((asked) => among.some((title) => fits(title, asked)));
      const rank = has((title, asked) => title === asked, whole)
        ? 0
        : has((title, asked) => title.startsWith(asked), whole)
          ? 1
          : has((word, asked) => word.startsWith(asked), words)
            ? 2
            : has((title, asked) => title.includes(asked), whole)
              ? 3
              : wanted.length > (/[^ -~]/.test(wanted) ? 1 : 2) &&
                  [item.what, item.texts?.what ?? ''].some((what) => plain(what).includes(wanted))
                ? 4
                : undefined;
      return rank === undefined ? [] : [{ item, rank }];
    })
    .sort((a, b) => a.rank - b.rank);
};
