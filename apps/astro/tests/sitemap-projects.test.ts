import { describe, expect, it, spyOn } from 'bun:test';
import { GraphQLClient } from 'graphql-request';
import { collectProjectSlugs, projectSlugReader } from '../src/graphql/sitemap-projects';

const page = (total: number, ...slugs: (string | null)[]) => ({
  nodes: slugs.map((slug) => ({ slug })),
  pageInfo: { total }
});

describe('sitemap project addresses', () => {
  it('preserves the published order across pages', async () => {
    const pages = [page(3, 'one', 'two'), page(3, 'three')];
    expect(await collectProjectSlugs(async (index) => pages[index - 1], 2)).toEqual([
      'one',
      'two',
      'three'
    ]);
  });

  it('rejects partial, missing, duplicate and inconsistent results', async () => {
    for (const pages of [
      [page(0)],
      [page(2, 'one')],
      [page(2, 'one', null)],
      [page(1, ' ')],
      [page(3, 'one', 'two'), page(3, 'two')],
      [page(3, 'one', 'two'), page(4, 'three', 'four')]
    ]) {
      await expect(collectProjectSlugs(async (index) => pages[index - 1], 2)).rejects.toThrow();
    }
  });

  it('uses the same published addresses and stable order after a failed REST read', async () => {
    const rest = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));
    const client = new GraphQLClient('https://cms.invalid/graphql', {
      fetch: async (_, init) => {
        const { query, variables } = JSON.parse(String(init?.body));
        expect(query).toContain('status: PUBLISHED');
        expect(query).toContain('slug: {notNull: true, ne: ""}');
        expect(query).toContain('["isFeatured:desc", "date:desc", "slug:asc"]');
        expect(variables).toEqual({ limit: 100, page: 1 });
        return Response.json({ data: { projects_connection: page(1, 'only') } });
      }
    });
    try {
      const read = projectSlugReader(client, 'https://cms.invalid/');
      expect(await read()).toEqual(['only']);
      expect(rest).toHaveBeenCalledTimes(1);
      const url = new URL(String(rest.mock.calls[0][0]));
      expect(url.pathname).toBe('/api/projects');
      expect(Object.fromEntries(url.searchParams)).toEqual({
        status: 'published',
        'pagination[page]': '1',
        'pagination[pageSize]': '100',
        'filters[slug][$notNull]': 'true',
        'filters[slug][$ne]': '',
        'fields[0]': 'slug',
        'sort[0]': 'isFeatured:desc',
        'sort[1]': 'date:desc',
        'sort[2]': 'slug:asc'
      });
    } finally {
      rest.mockRestore();
    }
  });

  it('shares fresh reads and rejects expired addresses during outages', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(10_000);
    let requests = 0;
    const client = new GraphQLClient('https://cms.invalid/graphql', {
      fetch: async (_, init) => {
        const { query } = JSON.parse(String(init?.body));
        expect(query).toContain('status: PUBLISHED');
        expect(query).not.toMatch(/\b(content|media|banner|localizations)\b/);
        requests++;
        if (requests === 2) return new Response(null, { status: 503 });
        const rows = requests === 1 ? page(2, 'one', 'two') : page(1, 'two');
        return Response.json({ data: { projects_connection: rows } });
      }
    });
    try {
      const read = projectSlugReader(client);
      const first = await Promise.all([read(), read(), read()]);
      expect(first).toEqual(Array(3).fill(['one', 'two']));
      clock.mockReturnValue(69_999);
      expect(await read()).toEqual(['one', 'two']);
      expect(requests).toBe(1);
      clock.mockReturnValue(70_000);
      await expect(read()).rejects.toThrow();
      await expect(read()).rejects.toThrow();
      expect(requests).toBe(2);
      clock.mockReturnValue(73_000);
      expect(await read()).toEqual(['two']);
      expect(requests).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });
});
