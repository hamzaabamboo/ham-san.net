import { names } from './names';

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

/** Kana in Latin letters. Kanji and signs are left out. */
export const romaji = (text: string) => {
  const kana = [...text.normalize('NFKC')].map((sign) =>
    sign >= 'ァ' && sign <= 'ヴ' ? String.fromCharCode(sign.charCodeAt(0) - 0x60) : sign
  );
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
  text
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[\s\-_'’.,〜~・/()]+/g, '')
    .replace(/(oo|ou|oh(?![aeiou]))/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/mb/g, 'nb');

type Named = { id: string; name: string; ja?: string; what: string; texts?: { what: string } };
export type Found<T> = { item: T; rank: number };

/** Best first: the name starts with it, a word of the name does, the name has it, the description has it. */
export const find = <T extends Named>(hobby: string, items: T[], query: string): Found<T>[] => {
  const wanted = plain(query);
  if (!wanted) return [];
  return items
    .flatMap((item) => {
      const others = names[hobby]?.[item.id] ?? '';
      const titles = [item.name, item.ja ?? '', romaji(item.ja ?? ''), others, item.id];
      const whole = titles.map(plain);
      const words = titles.flatMap((title) => title.split(/[\s\-〜]+/)).map(plain);
      const rank = whole.some((title) => title === wanted)
        ? 0
        : whole.some((title) => title.startsWith(wanted))
          ? 1
          : words.some((word) => word.startsWith(wanted))
            ? 2
            : whole.some((title) => title.includes(wanted))
              ? 3
              : wanted.length > (/[^ -~]/.test(wanted) ? 1 : 2) &&
                  [item.what, item.texts?.what ?? ''].some((what) => plain(what).includes(wanted))
                ? 4
                : undefined;
      return rank === undefined ? [] : [{ item, rank }];
    })
    .sort((a, b) => a.rank - b.rank);
};
