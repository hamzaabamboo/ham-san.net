import { graphQLSdk } from './index';
import type { FetchAboutMeQuery } from './generated/client';
import type { Languages } from '~/i18n/ui';
import { withFailureDelay, withRecentLastGoodState, within } from '~/utils/cms-cache';
import { directoryExpiry } from '~/utils/directory-cache';
import { mergeLocaleRecords } from '~/utils/fallbackLocale';

const directoryLocale = (language: Languages) => (language === 'ja' ? 'ja' : 'en');

const fetchDirectory = async (locale: 'en' | 'ja') => {
  const data = await graphQLSdk.fetchAboutMe({ locale, includeFallback: locale === 'ja' });
  if (
    !Array.isArray(data.experiences) ||
    !Array.isArray(data.educations) ||
    !Array.isArray(data.tags) ||
    (locale === 'ja' &&
      (!Array.isArray(data.fallbackExperiences) || !Array.isArray(data.fallbackEducations)))
  )
    throw new Error('Missing About records');
  return data;
};

export const readAbout = async (
  language: Languages,
  options?: { usable?: (data: FetchAboutMeQuery) => boolean; refreshWait?: number }
) => {
  const locale = directoryLocale(language);
  const key = `about:${locale}`;
  const started = Date.now();
  const result = await withRecentLastGoodState(
    key,
    () => withFailureDelay(key, () => fetchDirectory(locale)),
    options
  );
  return { ...result, cacheUntil: directoryExpiry(started, result) };
};

const pageReads = new Map<string, { started: number; records: ReturnType<typeof readAbout> }>();

export const readAboutPage = async (locale: Languages, wait: number) => {
  const key = directoryLocale(locale);
  let page = pageReads.get(key);
  if (!page) {
    const records = readAbout(locale, { refreshWait: 150 }).finally(() => pageReads.delete(key));
    page = { started: performance.now(), records };
    pageReads.set(key, page);
  }
  const remaining = Math.max(0, page.started + wait - performance.now());
  const result = await within(
    page.records.catch(() => null),
    remaining
  ).catch(() => undefined);
  return {
    records: result?.value,
    cacheUntil: result?.cacheUntil ?? 0,
    pending: result === undefined
  };
};

export const readCareer = async (locale: Languages) => {
  const { value, cacheUntil } = await readAbout(locale, { refreshWait: 150 });
  const experiences =
    locale === 'ja'
      ? mergeLocaleRecords(value.experiences, value.fallbackExperiences)
      : value.experiences;
  return { experiences, cacheUntil };
};
