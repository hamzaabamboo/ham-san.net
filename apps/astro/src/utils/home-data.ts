import { graphQLSdk } from '~/graphql';
import { readCareer } from '~/graphql/about-reader';
import { directoryExpiry } from './directory-cache';
import type { ProjectPreviewFragment } from '~/graphql/generated/client';
import type { Languages } from '~/i18n/ui';
import {
  withFailureDelay,
  withFreshLastGoodState,
  withRecentLastGoodState,
  within,
  withinLastGood
} from './cms-cache';
import { getEventernoteSummary } from './eventernote-report';
import { pickLocale } from './fallbackLocale';
import { readNow } from './live-stats';
import { outlineClient } from './outline-api';
import { requireOutlineOk } from './outline-response';
import { getPhotoCatalog } from './photo-catalog';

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

const readFeatured = async () => {
  const { projects } = await graphQLSdk.fetchHomePage({ locale: 'en' });
  if (!Array.isArray(projects)) throw new Error('Missing featured projects');
  return projects;
};

const featured = () =>
  withRecentLastGoodState('home:featured', () => withFailureDelay('home:featured', readFeatured), {
    refreshWait: 150
  });

export const loadHome = async (locale: Languages) => {
  const started = Date.now();
  const [catalog, report, career, notes, projects, now] = await Promise.all([
    within(getPhotoCatalog(), 700).catch(() => null),
    within(getEventernoteSummary(), 700).catch(() => null),
    within(readCareer(locale), 700).catch(() => null),
    fresh('home:notes', fetchNotes, 700).catch(() => null),
    within(featured(), 900).catch(() => null),
    readNow(locale).catch(() => null)
  ]);
  return {
    catalog,
    report,
    career: career?.experiences ?? null,
    notes,
    projects:
      projects?.value
        .map((project) => pickLocale(project, locale))
        .filter((project): project is ProjectPreviewFragment => !!project) ?? null,
    now,
    cacheUntil: Math.min(career?.cacheUntil ?? 0, directoryExpiry(started, projects))
  };
};

export type HomeData = Awaited<ReturnType<typeof loadHome>>;
