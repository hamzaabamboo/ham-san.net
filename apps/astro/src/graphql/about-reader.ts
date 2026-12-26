import { graphQLSdk } from './index';
import type { FetchAboutMeQuery } from './generated/client';
import type { Languages } from '~/i18n/ui';
import { withFailureDelay, withRecentLastGoodState } from '~/utils/cms-cache';
import { directoryExpiry } from '~/utils/directory-cache';
import { mergeLocaleRecords } from '~/utils/fallbackLocale';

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
  const locale = language === 'ja' ? 'ja' : 'en';
  const key = `about:${locale}`;
  const started = Date.now();
  const result = await withRecentLastGoodState(
    key,
    () => withFailureDelay(key, () => fetchDirectory(locale)),
    options
  );
  return { ...result, cacheUntil: directoryExpiry(started, result) };
};

export const readCareer = async (locale: Languages) => {
  const { value, cacheUntil } = await readAbout(locale, { refreshWait: 150 });
  const experiences =
    locale === 'ja'
      ? mergeLocaleRecords(value.experiences, value.fallbackExperiences)
      : value.experiences;
  return { experiences, cacheUntil };
};
