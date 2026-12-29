import type { Skill } from '../data/types';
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

/** An exam names its tasks in Japanese. That name comes first on Japanese pages. */
export const taskName = ({ name, ja }: { name: string; ja?: string }) =>
  place.lang === 'ja' && ja
    ? { name: ja, lang: 'ja', also: name, alsoLang: 'en' }
    : { name, lang: 'en', also: ja, alsoLang: 'ja' };

export const t = (key: `skills.${keyof Words}`, values: Record<string, string | number> = {}) =>
  place.words[key.slice(7) as keyof Words].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
