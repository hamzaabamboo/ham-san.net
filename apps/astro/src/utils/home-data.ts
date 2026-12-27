import { graphQLSdk } from '~/graphql';
import { readCareer } from '~/graphql/about-reader';
import { directoryExpiry } from './directory-cache';
import type { ProjectPreviewFragment } from '~/graphql/generated/client';
import type { Languages } from '~/i18n/ui';
import { withFailureDelay, withRecentLastGoodState, within } from './cms-cache';
import { getEventernoteSummary } from './eventernote-report';
import { pickLocale } from './fallbackLocale';
import { readNow } from './live-stats';
import { recentShares } from './note-list';
import { getPhotoCatalog } from './photo-catalog';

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
    within(recentShares(), 700).catch(() => null),
    within(featured(), 900).catch(() => null),
    readNow(locale).catch(() => null)
  ]);
  return {
    catalog,
    report,
    career: career?.experiences ?? null,
    notes: notes?.rows ?? null,
    projects:
      projects?.value
        .map((project) => pickLocale(project, locale))
        .filter((project): project is ProjectPreviewFragment => !!project) ?? null,
    now,
    cacheUntil: notes?.stale
      ? 0
      : Math.min(
          career?.cacheUntil ?? 0,
          directoryExpiry(started, projects),
          report?.nextChange ?? 0
        )
  };
};

export type HomeData = Awaited<ReturnType<typeof loadHome>>;
