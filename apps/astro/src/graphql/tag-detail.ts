import { graphQLSdk, readProjects } from './index';
import { readAbout } from './about-reader';
import type {
  ExperienceFragment,
  FetchAboutMeQuery as Directory,
  ProjectPreviewFragment,
  TagFragment
} from './generated/client';
import { withRecentLastGoodState, within } from '~/utils/cms-cache';
import { pickLocale } from '~/utils/fallbackLocale';
import { tagSlug } from '~/utils/tags';

export type TagDetail = TagFragment & {
  projects: ProjectPreviewFragment[];
  experiences: ExperienceFragment[];
};

const ids = (items: Array<{ id: string } | null>) =>
  new Set(items.flatMap((item) => (item ? [item.id] : [])));

const checkedAt = new WeakMap<Directory, number>();
const checkedFor = 10_000;

const findTag = (about: Directory, slug: string) =>
  about.tags.find((item) => item?.slug === slug) ??
  about.tags.find((item) => item?.slug && tagSlug(item) === slug);

const directory = (slug?: string) =>
  readAbout('en', {
    usable: (about) =>
      !slug ||
      about.tags.length >= 100 ||
      Date.now() - (checkedAt.get(about) ?? -Infinity) < checkedFor ||
      !!findTag(about, slug)
  });

export const readTagIndex = () => within(directory(), 2500);

const readTag = async (slug: string, locale: string) => {
  const { value: about, stale: saved, cacheUntil } = await directory(slug);
  const tag = findTag(about, slug);
  if (!tag && about.tags.length < 100) {
    if (saved) throw new Error('Cannot confirm a missing tag from a saved directory');
    if (!checkedAt.has(about)) checkedAt.set(about, Date.now());
    return;
  }
  if (tag && tagSlug(tag) !== slug) return { redirect: tagSlug(tag) };

  const related = ids(tag?.projects ?? []);
  const jobs = ids(tag?.experiences ?? []);
  const catalog = related.size || !tag ? await readProjects() : null;
  const versions = new Map<string, ProjectPreviewFragment>();
  const roles = new Map<string, ExperienceFragment>();
  for (const item of catalog?.projects ?? []) {
    if (item) versions.set(item.id, pickLocale(item, locale) ?? item);
  }
  for (const item of about.experiences) {
    if (!item) continue;
    const version = pickLocale(item, locale) ?? item;
    roles.set(item.documentId, {
      ...version,
      tags: version.tags.length ? version.tags : item.tags
    });
  }
  const projects = Array.from(versions).flatMap(([id, item]) => (related.has(id) ? [item] : []));
  const experiences = Array.from(roles).flatMap(([id, item]) => (jobs.has(id) ? [item] : []));
  const expires = catalog?.stale ? 0 : cacheUntil;
  if (tag && projects.length === related.size && experiences.length === jobs.size) {
    return { tag: { ...tag, projects, experiences }, cacheUntil: expires };
  }

  const stored = tag?.slug ?? slug;
  const { value: full, stale: fallback } = await withRecentLastGoodState(
    `tag:${stored}`,
    async () => (await graphQLSdk.getTagBySlug({ slug: stored })).tags[0],
    { shouldStore: Boolean }
  );
  if (!full) return;
  return {
    tag: {
      ...full,
      projects: full.projects.flatMap((item) => (item ? [versions.get(item.id) ?? item] : [])),
      experiences: full.experiences.flatMap((item) => (item ? [roles.get(item.id) ?? item] : []))
    },
    cacheUntil: fallback ? 0 : expires
  };
};

export const readTagDetail = (slug: string, locale: string) => within(readTag(slug, locale), 2500);
