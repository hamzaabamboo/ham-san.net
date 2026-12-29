import type { Skill } from '../data/types';
import type { Exam, Grade } from '../exams/types';
import type en from 'i18n/en/skills.json';

export type Words = Record<keyof typeof en, string>;
type Place = { lang: string; base: string; assets: string; words: Words };

/** Where the app stands and which language its controls speak. Set once, before anything is drawn. */
export let place: Place;
export const standAt = (next: Place) => {
  place = next;
};

/** The Japanese name on Japanese pages, where a hobby has one. */
export const nameIn = (lang: string, { name, ja }: { name: string; ja?: string }) =>
  lang === 'ja' && ja ? ja : name;

/** The second name of a trick, small beside the first. On Thai pages a Japanese name helps nobody. */
export const alsoOf = ({ called, also, ja }: Skill) =>
  called
    ? { text: also!, lang: 'en' }
    : ja && place.lang !== 'th'
      ? { text: ja, lang: 'ja' }
      : undefined;

/** An exam names its tasks in Japanese. That name comes first on Japanese pages and stays away from Thai ones. */
export const taskName = ({ name, ja }: { name: string; ja?: string }) =>
  place.lang === 'ja' && ja
    ? { name: ja, lang: 'ja', also: name, alsoLang: 'en' }
    : { name, lang: 'en', also: place.lang === 'th' ? undefined : ja, alsoLang: 'ja' };

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
const DAN = '初二三四五六七八九';

/** The name of a grade as on the certificate. Thai pages show it in Latin letters. */
export const gradeName = ({ name, en }: Pick<Grade, 'name' | 'en'>, lang = place.lang) => {
  if (lang !== 'th' || !JAPANESE.test(name)) return name;
  const [, before, step, unit] = name.match(/^(準?)(\d+|[初二三四五六七八九特])(級|段)$/) ?? [];
  if (unit === '段')
    return `${before && 'pre-'}${step === '特' ? 'special' : DAN.indexOf(step) + 1} dan`;
  if (en) return en;
  return unit ? `${before && 'pre-'}${step} kyu` : name;
};
export const examShort = ({ short, name }: Pick<Exam, 'short' | 'name'>, lang = place.lang) =>
  lang === 'th' && JAPANESE.test(short) ? name : short;
export const gradeOf = (exam: Exam, grade: Grade, lang = place.lang) => {
  const short = examShort(exam, lang),
    name = gradeName(grade, lang);
  return name.startsWith(short) ? name : `${short} ${name}`;
};

export const t = (key: `skills.${keyof Words}`, values: Record<string, string | number> = {}) =>
  place.words[key.slice(7) as keyof Words].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));

const JOINTS: Record<string, Record<',' | '.' | ':', string>> = {
  ja: { ',': '、', '.': '。', ':': '：' },
  th: { ',': ', ', '.': ' ', ':': ': ' }
};
/** The mark between two short texts, with its space, in the visitor's language. Thai has no full stop. */
export const joint = (mark: ',' | '.' | ':') => JOINTS[place.lang]?.[mark] ?? `${mark} `;
