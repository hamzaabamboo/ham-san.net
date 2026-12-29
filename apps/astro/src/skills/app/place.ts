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

export const t = (key: `skills.${keyof Words}`, values: Record<string, string | number> = {}) =>
  place.words[key.slice(7) as keyof Words].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
