import { describe, expect, it } from 'bun:test';
import { Enum_Tag_Type } from '../src/graphql/generated/client';
import { projectCatalog } from '../src/graphql/project-catalog';

const record = (documentId: string, locale = 'en') => ({
  documentId,
  locale,
  publishedAt: '2026-01-01T00:00:00.000Z',
  title: locale,
  description: null,
  slug: documentId,
  isActive: true,
  effort: null,
  workDays: null,
  date: null,
  finishedDate: null,
  category: null,
  links: [],
  tags: [{ title: 'Rust', slug: 'rust', type: 'Programming Language' }],
  banner: null,
  media: []
});

const catalog = () => ({
  meta: { pagination: { page: 1, total: 2 } },
  data: [
    { ...record('second'), localizations: [record('second', 'th'), record('second', 'ja')] },
    { ...record('first'), localizations: [] }
  ]
});

describe('project catalog', () => {
  it('preserves CMS order and normalizes translated tags to the typed query format', () => {
    const { projects } = projectCatalog(catalog(), 100);
    expect(projects.map((row) => row.id)).toEqual(['second', 'first']);
    const [first] = projects;
    expect(first.localizations.map((row) => row.locale)).toEqual(['ja', 'th']);
    expect(first.localizations[1].tags[0]?.type).toBe(Enum_Tag_Type.ProgrammingLanguage);
    expect(first).not.toHaveProperty('publishedAt');
  });

  it('does not expose unpublished translations or unrelated fields', () => {
    const source = catalog();
    source.data[0].localizations[0].publishedAt = '';
    Object.assign(source.data[0], { content: 'detail only' });
    const [first] = projectCatalog(source, 100).projects;
    expect(first.localizations.map((row) => row.locale)).toEqual(['ja']);
    expect(first).not.toHaveProperty('content');
  });

  it('matches the GraphQL relation window for originals and translations', () => {
    const source = catalog();
    const files = Array.from({ length: 11 }, (_, index) => ({
      name: String(index),
      alternativeText: null,
      url: `/${index}.jpg`,
      width: 300,
      height: 200,
      size: 10,
      formats: null
    }));
    const row = source.data[0];
    for (const entry of [row, ...row.localizations]) {
      Object.assign(entry, { media: files, tags: Array(11).fill(entry.tags[0]) });
    }
    const [first] = projectCatalog(source, 100).projects;
    for (const entry of [first, ...first.localizations]) {
      expect(entry.media).toEqual(files.slice(0, 10));
      expect(entry.tags).toHaveLength(10);
    }
  });

  it('rejects incomplete pages and mismatched or duplicate documents', () => {
    const source = catalog();
    source.meta.pagination.total++;
    expect(() => projectCatalog(source, 100)).toThrow('Incomplete project list');
    source.meta.pagination.total--;
    expect(() => projectCatalog(source, 100, 'ja')).toThrow('Invalid project list');
    source.data[1].documentId = 'second';
    expect(() => projectCatalog(source, 100)).toThrow('Invalid project list');
    source.data[0].localizations[0].documentId = 'other';
    expect(() => projectCatalog(source, 100)).toThrow('Invalid project translation');
  });
});
