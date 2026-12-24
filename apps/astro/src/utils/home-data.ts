import { graphQLSdk } from '~/graphql';
import type { ProjectPreviewFragment } from '~/graphql/generated/client';
import type { Languages } from '~/i18n/ui';
import { withFreshLastGoodState, withLastGoodState, withinLastGood } from './cms-cache';
import { getEventernoteReport } from './eventernote-report';
import { mergeLocaleRecords, pickLocale } from './fallbackLocale';
import { readNow } from './live-stats';
import { outlineClient } from './outline-api';
import { requireOutlineOk } from './outline-response';
import { getPhotoCatalog } from './photo-catalog';

const within = <T>(promise: Promise<T>, ms: number) =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
  ]);

const fresh = <T>(key: string, fetcher: () => Promise<T>, ms: number) =>
  withinLastGood(
    key,
    withFreshLastGoodState(key, fetcher).then(({ value }) => value),
    ms
  );

const fetchNotes = async () => {
  const response = requireOutlineOk(
    await outlineClient.POST('/shares.list', {
      body: { sort: 'createdAt', direction: 'DESC', limit: 100, offset: 0 },
      headers: { Authorization: undefined as unknown as 'Bearer hoge' }
    }),
    'shares.list'
  );
  return response.data?.data ?? [];
};

export const loadHome = async (locale: Languages) => {
  const cmsLocale = locale === 'ja' ? 'ja' : 'en';
  const [catalog, report, career, notes, projects, now] = await Promise.all([
    within(getPhotoCatalog(), 700).catch(() => null),
    withinLastGood(
      'home:events',
      withLastGoodState('home:events', () => getEventernoteReport()).then(({ value }) => value),
      700
    ).catch(() => null),
    fresh(
      `home:about:${cmsLocale}`,
      () => graphQLSdk.fetchAboutMe({ locale: cmsLocale, includeFallback: cmsLocale === 'ja' }),
      700
    )
      .then((value) =>
        cmsLocale === 'ja'
          ? mergeLocaleRecords(value.experiences, value.fallbackExperiences)
          : (value.experiences ?? [])
      )
      .catch(() => null),
    fresh('home:notes', fetchNotes, 700).catch(() => null),
    fresh(`home:${cmsLocale}`, () => graphQLSdk.fetchHomePage({ locale: cmsLocale }), 900)
      .then((data) =>
        (data?.projects ?? [])
          .map((project) => pickLocale(project, locale))
          .filter((project): project is ProjectPreviewFragment => !!project)
      )
      .catch(() => null),
    within(readNow(locale), 900).catch(() => null)
  ]);
  return { catalog, report, career, notes, projects, now };
};

export type HomeData = Awaited<ReturnType<typeof loadHome>>;
