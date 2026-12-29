import { named } from './names';
import { inLanguage, type Translation } from './texts';
import type { Hobby } from './types';

const files = import.meta.glob<Record<string, Translation>>(
  ['./translations/*.json', '!./translations/names.*.json'],
  { import: 'default' }
);
const exams = import.meta.glob<Record<string, string>>('../exams/translations/*.json', {
  import: 'default'
});

/** The hobby with its names and sheets in this language. Without a translation, or without a connection to it, it stays English. */
export const translate = async (hobby: Hobby, lang: string): Promise<Hobby> => {
  if (lang !== 'ja' && lang !== 'th') return hobby;
  const known = named(hobby, lang);
  const [entries, said] = await Promise.all([
    files[`./translations/${hobby.id}.${lang}.json`]?.().catch(() => undefined),
    exams[`../exams/translations/${hobby.id}.${lang}.json`]?.().catch(() => undefined)
  ]);
  return { ...(entries ? inLanguage(known, lang, entries) : known), said };
};
