const thai = /[\u0e00-\u0e7f]/;
const japanese = /[\u3005\u3040-\u30ff\u4e00-\u9fff\uff66-\uff9f]/;

export const detectContentLang = (text: string) => {
  const sample = text.replace(/[\s\d\p{P}\p{S}]/gu, '').slice(0, 2000);
  if (!sample) return undefined;
  const share = (pattern: RegExp) =>
    (sample.match(new RegExp(pattern, 'g'))?.length ?? 0) / sample.length;
  if (share(thai) > 0.3) return 'th';
  if (share(japanese) > 0.3) return 'ja';
  return share(/[A-Za-z]/) > 0.5 ? 'en' : undefined;
};

export const foreignLang = (text: string | null | undefined, locale: string) => {
  const lang = detectContentLang(text ?? '');
  return lang === locale ? undefined : lang;
};

const scriptOf = (character: string) =>
  thai.test(character)
    ? 'th'
    : japanese.test(character)
      ? 'ja'
      : /[A-Za-z]/.test(character)
        ? 'en'
        : undefined;

export const mixesScripts = (text: string) => thai.test(text) && japanese.test(text);

export const scriptRuns = (text: string) => {
  const runs: { text: string; lang?: string }[] = [];
  for (const character of text) {
    const lang = scriptOf(character);
    const last = runs.at(-1);
    if (last && (!lang || !last.lang || last.lang === lang)) {
      last.text += character;
      last.lang ??= lang;
    } else runs.push({ text: character, lang });
  }
  return runs;
};
