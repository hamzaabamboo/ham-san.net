import type { GraphQLClient } from 'graphql-request';
import gql from 'graphql-tag';
import { languages } from '../i18n/ui';
import { recentEntry, withFreshLastGoodState } from '../utils/cms-cache';
import { PROJECT_LIMIT } from '../utils/project-groups';
import { readCatalog, type ProjectSnapshot } from './project-catalog';
import {
  ProjectPreviewFragmentDoc,
  type ProjectPreviewFragment,
  type getSdk
} from './generated/client';

type ProjectRow = ProjectPreviewFragment & { id: string };
type FetchProjects = ReturnType<typeof getSdk>['fetchProjects'];
type FetchProject = ReturnType<typeof getSdk>['getProjectBySlug'];

const catalogKey = (limit: number, locale?: string | null) =>
  `project-list:${locale ?? 'default'}:${limit}`;

type Detail = Awaited<ReturnType<FetchProject>>['projects'][number] | undefined;

const maxAge = 300_000;
const currentCatalog = () => recentEntry<ProjectSnapshot>(catalogKey(PROJECT_LIMIT), maxAge);
const missing = new Map<string, number>();

const includesVersion = (snapshot: ProjectSnapshot, project: NonNullable<Detail>) => {
  const row = snapshot.list.projects.find((entry) => entry?.id === project.id);
  return (
    row &&
    [row, ...row.localizations].some(
      (item) => item && item.locale === project.locale && item.slug === project.slug
    )
  );
};

const removed = (key: string) => {
  const at = missing.get(key);
  if (at === undefined) return;
  const age = Date.now() - at;
  if (age >= 0 && age < maxAge) return { value: null, age, storedAt: at };
};

const savedVersion = (slug: string, locale: string) => {
  const key = `${locale}:${slug}`;
  const catalog = currentCatalog();
  const detail = removed(key) ?? recentEntry<Detail>(`project:${key}`, maxAge);
  if (!catalog || (detail && detail.storedAt >= catalog.storedAt)) return detail;
  const version = catalog.value.details?.get(key);
  if (version) return { value: version, age: catalog.age };
  if (detail?.value && includesVersion(catalog.value, detail.value)) return detail;
};

const availableVersion = (slug: string, locale: string) => {
  const saved = savedVersion(slug, locale);
  if (saved?.value || locale === 'en') return saved;
  const catalog = currentCatalog();
  const english = savedVersion(slug, 'en');
  if (!english?.value) return;
  if (saved) return { value: english.value, age: Math.max(saved.age, english.age) };
  if (!catalog) return;
  const primary = catalog.value.list.projects.find((row) => row?.id === english.value?.id);
  if (primary && !primary.localizations.some((row) => row?.locale === locale && row.slug === slug))
    return { value: english.value, age: Math.max(catalog.age, english.age) };
};

const readVersion = async (
  slug: string,
  locale: string,
  fetchProject: FetchProject,
  deadline: AbortSignal
) => {
  const saved = availableVersion(slug, locale);
  if (saved?.value && saved.age < 60_000) return { project: saved.value, stale: false };

  const key = `${locale}:${slug}`;
  const load = async () => {
    const started = Date.now();
    const signal = saved?.value ? AbortSignal.any([deadline, AbortSignal.timeout(1000)]) : deadline;
    const result = await fetchProject({ slug, locale }, undefined, signal);
    const project = result.projects[0];
    const latest = currentCatalog();
    if (latest && latest.storedAt > started) {
      const current = latest.value.details?.get(key);
      if (current) return current;
      if (project && !includesVersion(latest.value, project)) return;
    }
    missing.delete(key);
    if (!project) {
      latest?.value.details?.delete(key);
      missing.set(key, Date.now());
      if (missing.size > PROJECT_LIMIT * locales.length)
        missing.delete(missing.keys().next().value!);
    }
    return project;
  };
  try {
    const result = await withFreshLastGoodState(`project:${key}`, load, 0, Boolean);
    if (!result.fromCache) return { project: result.value, stale: false };
    throw new Error('Project unavailable');
  } catch (error) {
    const project = availableVersion(slug, locale)?.value;
    if (!project) throw error;
    return { project, stale: true };
  }
};

export const readProject = async (slug: string, locale: string, fetchProject: FetchProject) => {
  const deadline = AbortSignal.timeout(2500);
  const preferred = await readVersion(slug, locale, fetchProject, deadline);
  return preferred.project || locale === 'en'
    ? preferred
    : readVersion(slug, 'en', fetchProject, deadline);
};

const projectIds = gql`
  query projectIds($limit: Int = 100, $locale: I18NLocaleCode) {
    projects(
      pagination: { pageSize: $limit }
      sort: ["isFeatured:desc", "date:desc"]
      locale: $locale
    ) {
      id: documentId
      locale
    }
  }
`;

const locales = Object.keys(languages);
const selections = locales.map(
  (locale) =>
    `${locale}: projects(locale: "${locale}", filters: { documentId: { in: $ids } }) {
    id: documentId
    ...projectPreview
  }`
);
const projectList = gql`
  query projectList($ids: [ID]!) {
    ${selections.join('\n')}
  }
  ${ProjectPreviewFragmentDoc}
`;

export const projectReader = (client: GraphQLClient, base?: string): FetchProjects => {
  const load: FetchProjects = async (variables, requestHeaders, signal) => {
    const request = { requestHeaders, signal };
    const { projects } = await client.request<{ projects: Pick<ProjectRow, 'id' | 'locale'>[] }>({
      ...request,
      document: projectIds,
      variables
    });
    if (!projects.length) return { projects: [] };
    const primary = projects[0].locale;
    const byId = new Map<string, ProjectRow>();
    const translations = new Map<string, ProjectPreviewFragment[]>();
    const ids = projects.map((row) => row.id);
    const read = async (batch: string[]) => {
      const result = await client.request<Record<string, ProjectRow[]>>({
        ...request,
        document: projectList,
        variables: { ids: batch }
      });
      for (const locale of locales) {
        for (const row of result[locale]) {
          if (locale === primary) byId.set(row.id, row);
          else {
            const entries = translations.get(row.id) ?? [];
            entries.push(row);
            translations.set(row.id, entries);
          }
        }
      }
    };
    const batchSize = 5;
    for (let start = 0; start < ids.length; start += 2 * batchSize) {
      const after = start + batchSize;
      await Promise.all([
        read(ids.slice(start, after)),
        after < ids.length && read(ids.slice(after, after + batchSize))
      ]);
    }
    return {
      projects: ids.map((id) => {
        const row = byId.get(id);
        if (!row) throw new Error('Incomplete project list');
        return { ...row, localizations: translations.get(id) ?? [] };
      })
    };
  };
  return async (variables, headers, signal) => {
    if (headers || signal) return load(variables, headers, signal);
    const limit = variables?.limit ?? 100;
    const locale = variables?.locale;
    const fallback = async () => ({ list: await load(variables) });
    const result = await withFreshLastGoodState<ProjectSnapshot>(catalogKey(limit, locale), () =>
      base ? readCatalog(base, limit, locale).catch(fallback) : fallback()
    );
    return result.value.list;
  };
};
