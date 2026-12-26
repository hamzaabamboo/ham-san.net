import type { GraphQLClient } from 'graphql-request';
import gql from 'graphql-tag';
import { languages } from '../i18n/ui';
import { withFreshLastGoodState } from '../utils/cms-cache';
import { readCatalog } from './project-catalog';
import {
  ProjectPreviewFragmentDoc,
  type ProjectPreviewFragment,
  type getSdk
} from './generated/client';

type ProjectRow = ProjectPreviewFragment & { id: string };
type FetchProjects = ReturnType<typeof getSdk>['fetchProjects'];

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
    const key = `project-list:${variables?.locale ?? 'default'}:${limit}`;
    const result = await withFreshLastGoodState(key, () =>
      base
        ? readCatalog(base, limit, variables?.locale).catch(() => load(variables))
        : load(variables)
    );
    return result.value;
  };
};
