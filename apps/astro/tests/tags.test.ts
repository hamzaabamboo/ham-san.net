import { describe, expect, test } from 'bun:test';
import { sortTags, tagSlug } from '../src/utils/tags';

test('tag counts and detail membership share the English taxonomy', async () => {
  const index = await Bun.file('apps/astro/src/pages/[locale]/tags/index.astro').text();
  const reader = await Bun.file('apps/astro/src/graphql/tag-detail.ts').text();
  const shared = await Bun.file('apps/astro/src/graphql/about-reader.ts').text();
  const detail = await Bun.file('apps/astro/src/pages/[locale]/tags/[slug]/index.astro').text();
  expect(index).toContain('await readTagIndex()');
  expect(detail).toContain('await readTagDetail(');
  expect(reader).toContain('readTagIndex = () => within(directory(), 2500)');
  expect(reader).toContain('await directory(slug)');
  expect(reader).toContain('within(readTag(slug, locale), 2500)');
  expect(reader).toMatch(/readAbout\(\s*'en',\s*\{\s*usable:/);
  expect(shared).toContain(
    "const directoryLocale = (language: Languages) => (language === 'ja' ? 'ja' : 'en')"
  );
  expect(shared).toContain('const locale = directoryLocale(language)');
  expect(shared).toContain('const key = directoryLocale(locale)');
  expect(shared).toContain('const key = `about:${locale}`');
  expect(shared).toContain("fetchAboutMe({ locale, includeFallback: locale === 'ja' })");
  expect(shared).toMatch(
    /withRecentLastGoodState\(\s*key,\s*\(\) => withFailureDelay\(key, \(\) => fetchDirectory\(locale\)\)/
  );
  for (const source of [index, reader, detail]) expect(source).not.toMatch(/cmsLocale/);
});

describe('tagSlug', () => {
  test('kebab-cases the title when present', () => {
    expect(tagSlug({ title: 'D3.js', slug: 'd4' })).toBe('d3-js');
    expect(tagSlug({ title: 'Ruby on Rails', slug: 'rails' })).toBe('ruby-on-rails');
    expect(tagSlug({ title: 'MobX', slug: 'mob' })).toBe('mob-x');
  });

  test('falls back to the stored slug when the title is missing', () => {
    expect(tagSlug({ title: null, slug: 'rest' })).toBe('rest');
    expect(tagSlug({ slug: 'firebase' })).toBe('firebase');
  });

  test('returns an empty string when both are missing', () => {
    expect(tagSlug({ title: null, slug: null })).toBe('');
    expect(tagSlug({})).toBe('');
  });

  test('a title with no ASCII falls back to the stored slug', () => {
    // `toKebabCase` strips every non-ASCII character, so a truthy CJK or Thai title used to
    // short-circuit past a usable slug and route every such tag to `/tags/`.
    expect(tagSlug({ title: '推し活', slug: 'oshikatsu' })).toBe('oshikatsu');
    expect(tagSlug({ title: 'ไทย', slug: 'thai' })).toBe('thai');
    expect(tagSlug({ title: '日本語 Web', slug: 'japanese-web' })).toBe('web');
  });
});

describe('sortTags', () => {
  test('sorts by explicit order when both tags have one', () => {
    const sorted = sortTags([
      { type: 'Frontend', order: 2 },
      { type: 'Backend', order: 1 }
    ]);
    expect(sorted.map((tag) => tag?.order)).toEqual([1, 2]);
  });

  test('sorts orderless tags by type precedence', () => {
    const sorted = sortTags([{ type: 'Others' }, { type: 'Frontend' }, { type: 'Database' }]);
    expect(sorted.map((tag) => tag?.type)).toEqual(['Frontend', 'Database', 'Others']);
  });

  test('places unknown types last', () => {
    const sorted = sortTags([{ type: 'Mystery' }, { type: 'Backend' }]);
    expect(sorted.map((tag) => tag?.type)).toEqual(['Backend', 'Mystery']);
  });

  test('does not mutate the input array', () => {
    const input = [{ type: 'Others' }, { type: 'Frontend' }];
    sortTags(input);
    expect(input.map((tag) => tag?.type)).toEqual(['Others', 'Frontend']);
  });
});
