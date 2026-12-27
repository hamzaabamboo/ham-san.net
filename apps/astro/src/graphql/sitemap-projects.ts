import type { GraphQLClient } from 'graphql-request';
import gql from 'graphql-tag';
import { withFailureDelay, withFreshLastGoodState } from '../utils/cms-cache';
import { PROJECT_LIMIT } from '../utils/project-groups';

type Page = { nodes: { slug: string | null }[]; pageInfo: { total: number } };

const query = gql`
  query sitemapProjects($page: Int!, $limit: Int!) {
    projects_connection(
      status: PUBLISHED
      filters: { slug: { notNull: true, ne: "" } }
      pagination: { page: $page, pageSize: $limit }
      sort: ["isFeatured:desc", "date:desc", "slug:asc"]
    ) {
      nodes {
        slug
      }
      pageInfo {
        total
      }
    }
  }
`;

const readPage = async (base: string, page: number, signal: AbortSignal): Promise<Page> => {
  const url = new URL(base.replace(/\/+$/, '') + '/api/projects');
  url.search = new URLSearchParams({
    status: 'published',
    'pagination[page]': String(page),
    'pagination[pageSize]': String(PROJECT_LIMIT),
    'filters[slug][$notNull]': 'true',
    'filters[slug][$ne]': '',
    'fields[0]': 'slug',
    'sort[0]': 'isFeatured:desc',
    'sort[1]': 'date:desc',
    'sort[2]': 'slug:asc'
  }).toString();
  const response = await fetch(url, { signal });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Project addresses unavailable');
  }
  const { data, meta } = await response.json();
  if (meta.pagination.page !== page) throw new Error('Unexpected project page');
  return { nodes: data, pageInfo: meta.pagination };
};

export const collectProjectSlugs = async (
  read: (page: number) => Promise<Page>,
  limit = PROJECT_LIMIT
) => {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('Invalid page size');
  const slugs = new Set<string>();
  let total: number | undefined;
  for (let page = 1; ; page++) {
    const { nodes, pageInfo } = await read(page);
    total ??= pageInfo.total;
    if (
      !Number.isSafeInteger(total) ||
      total <= 0 ||
      pageInfo.total !== total ||
      !Array.isArray(nodes) ||
      nodes.length !== Math.min(limit, total - slugs.size)
    )
      throw new Error('Incomplete project addresses');
    for (const { slug } of nodes) {
      if (typeof slug !== 'string' || !slug.trim() || slugs.has(slug))
        throw new Error('Invalid project address');
      slugs.add(slug);
    }
    if (slugs.size === total) return [...slugs];
  }
};

export const projectSlugReader = (client: GraphQLClient, base?: string) => {
  const key = 'sitemap:projects';
  const load = async () => {
    const deadline = AbortSignal.timeout(7000);
    const fallback = () =>
      collectProjectSlugs(async (page) => {
        const result = await client.request<{ projects_connection: Page }>({
          document: query,
          variables: { page, limit: PROJECT_LIMIT },
          signal: deadline
        });
        return result.projects_connection;
      });
    if (!base) return fallback();
    const signal = AbortSignal.timeout(2500);
    return collectProjectSlugs((page) => readPage(base, page, signal)).catch(fallback);
  };
  return async () => {
    const result = await withFreshLastGoodState(key, () => withFailureDelay(key, load));
    if (result.fromCache) throw new Error('Project addresses unavailable');
    return result.value;
  };
};
