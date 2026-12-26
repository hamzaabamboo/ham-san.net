import { describe, expect, it, spyOn } from 'bun:test';
import { Enum_Tag_Type } from '../src/graphql/generated/client';
import { projectCatalog, projectSnapshot } from '../src/graphql/project-catalog';
import { publishedProjectsReader, readProject } from '../src/graphql/project-reader';
import { recentEntry, withFreshLastGoodState, withLastGood } from '../src/utils/cms-cache';
import { PROJECT_LIMIT } from '../src/utils/project-groups';

const record = (documentId: string, locale = 'en') => ({
  documentId,
  locale,
  publishedAt: '2026-01-01T00:00:00.000Z',
  title: locale,
  content: `Published in ${locale}`,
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
  it('lets cold readers leave together while one slow fetch fills the catalog', async () => {
    const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
    const response = Promise.withResolvers<typeof snapshot>();
    let requests = 0;
    const read = publishedProjectsReader(async () => {
      requests++;
      return response.promise;
    });
    const started = performance.now();
    const first = await Promise.allSettled([read(), read(), read()]);
    expect(first.map((result) => result.status)).toEqual(['rejected', 'rejected', 'rejected']);
    for (const failure of first) {
      if (failure.status === 'rejected') expect(failure.reason.name).toBe('TimeoutError');
    }
    expect(performance.now() - started).toBeLessThan(3500);
    response.resolve(snapshot);
    expect((await read()).projects).toBe(snapshot.list.projects);
    expect((await read()).projects).toBe(snapshot.list.projects);
    expect(requests).toBe(1);
  });

  it('bounds list fallback without renewing stale data or exposing it in a sitemap', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(10_000);
    try {
      const source = catalog();
      const snapshot = projectSnapshot(source, PROJECT_LIMIT);
      const failed = publishedProjectsReader(async () => {
        throw new Error('unavailable');
      });
      const read = publishedProjectsReader(async () => projectSnapshot(source, PROJECT_LIMIT));
      await publishedProjectsReader(async () => snapshot)();
      clock.mockReturnValue(70_000);
      expect((await failed()).stale).toBeTrue();
      await expect(failed({ freshOnly: true })).rejects.toThrow();
      source.data.shift();
      source.meta.pagination.total--;
      expect((await read()).projects.map((row) => row?.slug)).toEqual(['first']);
      clock.mockReturnValue(369_999);
      expect((await failed()).projects).toHaveLength(1);
      clock.mockReturnValue(370_000);
      await expect(failed()).rejects.toThrow();
      expect((await read()).stale).toBeFalse();
    } finally {
      clock.mockRestore();
    }
  });

  it('preserves CMS order and normalizes translated tags to the typed query format', () => {
    const { projects } = projectCatalog(catalog(), 100);
    expect(projects.map((row) => row.id)).toEqual(['second', 'first']);
    const [first] = projects;
    expect(first.localizations.map((row) => row.locale)).toEqual(['ja', 'th']);
    expect(first.localizations[1].tags[0]?.type).toBe(Enum_Tag_Type.ProgrammingLanguage);
    expect(first).not.toHaveProperty('publishedAt');
  });

  it('keeps a recent catalog through an empty refresh and never lists it as fresh', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(800_000);
    try {
      const good = projectSnapshot(catalog(), PROJECT_LIMIT);
      const empty = projectSnapshot(
        { data: [], meta: { pagination: { page: 1, total: 0 } } },
        PROJECT_LIMIT
      );
      let calls = 0;
      const read = publishedProjectsReader(async () => (++calls === 1 ? good : empty));
      expect((await read()).stale).toBeFalse();
      clock.mockReturnValue(870_000);
      expect(await read()).toMatchObject({ projects: good.list.projects, stale: true });
      await expect(read({ freshOnly: true })).rejects.toThrow();
      expect((await read()).stale).toBeTrue();
      expect(calls).toBe(3);
      expect(
        (
          await readProject('second', 'ja', async () => {
            throw new Error('offline');
          })
        ).project?.locale
      ).toBe('ja');
      clock.mockReturnValue(1_100_000);
      await expect(read()).rejects.toThrow();
    } finally {
      clock.mockRestore();
    }
  });

  it('does not expose unpublished translations or unrelated fields', () => {
    const source = catalog();
    source.data[0].localizations[0].publishedAt = '';
    Object.assign(source.data[0], { content: 'detail only' });
    const [first] = projectCatalog(source, 100).projects;
    expect(first.localizations.map((row) => row.locale)).toEqual(['ja']);
    expect(first).not.toHaveProperty('content');
  });

  it('keeps short previews and full galleries for originals and translations', () => {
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
    const { list, details } = projectSnapshot(source, 100);
    const [first] = list.projects;
    for (const entry of [first, ...first.localizations]) {
      expect(entry.media).toEqual(files.slice(0, 10));
      expect(details.get(`${entry.locale}:${entry.slug}`)?.media).toEqual(files);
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

describe('published project details', () => {
  const key = `project-list:default:${PROJECT_LIMIT}`;
  const unavailable = async (): Promise<never> => {
    throw new Error('offline');
  };

  it('keeps the full text out of previews and excludes drafts from every translation', () => {
    const source = catalog();
    source.data[0].localizations[0].publishedAt = '';
    const { list, details } = projectSnapshot(source, PROJECT_LIMIT);
    expect(JSON.stringify(list)).not.toContain('Published in');
    expect(details.get('ja:second')?.content).toBe('Published in ja');
    expect(details.get('ja:second')?.localizations).toEqual([{ locale: 'en', slug: 'second' }]);
    expect(details.has('th:second')).toBeFalse();
    expect(details.size).toBe(3);
  });

  it('shares a published catalog, limits outage fallback and respects removal', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      await withFreshLastGoodState(key, async () => snapshot, 0);
      const read = (locale: string) => readProject('second', locale, unavailable);
      expect((await read('ja')).project?.content).toBe('Published in ja');
      expect((await read('th')).stale).toBeFalse();
      clock.mockReturnValue(61_000);
      expect((await read('ja')).stale).toBeTrue();
      expect((await read('th')).project?.content).toBe('Published in th');
      const missing = await readProject('second', 'en', async () => ({ projects: [] }));
      expect(missing.project).toBeUndefined();
      await expect(read('en')).rejects.toThrow();
      clock.mockReturnValue(301_000);
      await expect(read('ja')).rejects.toThrow('offline');
    } finally {
      clock.mockRestore();
    }
  });

  it('does not revive a withdrawn translation if its English fallback fails', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(500_000);
    try {
      const version = projectSnapshot(catalog(), PROJECT_LIMIT).details.get('ja:second')!;
      const row = { ...version, slug: 'withdrawn' };
      await readProject('withdrawn', 'ja', async () => ({ projects: [row] }));
      clock.mockReturnValue(561_000);
      const read = () =>
        readProject('withdrawn', 'ja', async (variables) =>
          variables?.locale === 'ja' ? { projects: [] } : unavailable()
        );
      await expect(read()).rejects.toThrow('offline');
      await expect(readProject('withdrawn', 'ja', unavailable)).rejects.toThrow();
    } finally {
      clock.mockRestore();
    }
  });

  it('respects removals from a newer catalog even when it has no article bodies', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(900_000);
    try {
      const source = catalog();
      const row = projectSnapshot(source, PROJECT_LIMIT).details.get('ja:second')!;
      await readProject('second', 'ja', async () => ({ projects: [row] }));
      clock.mockReturnValue(901_000);
      source.data[0].localizations.pop();
      const list = projectCatalog(source, PROJECT_LIMIT);
      await withFreshLastGoodState(key, async () => ({ list }), 0);
      await expect(readProject('second', 'ja', unavailable)).rejects.toThrow();
      clock.mockReturnValue(961_000);
      await expect(readProject('second', 'ja', unavailable)).rejects.toThrow();
    } finally {
      clock.mockRestore();
    }
  });

  it('keeps the English fallback for untranslated projects when the CMS is unavailable', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1_400_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      await withFreshLastGoodState(key, async () => snapshot, 0);
      const read = () => readProject('first', 'ja', unavailable);
      expect((await read()).project?.locale).toBe('en');
      clock.mockReturnValue(1_461_000);
      expect(await read()).toMatchObject({ stale: true, project: { locale: 'en' } });
    } finally {
      clock.mockRestore();
    }
  });

  it('bounds a slow refresh when a recent project can be served', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(1_900_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      await withFreshLastGoodState(key, async () => snapshot, 0);
      clock.mockReturnValue(1_961_000);
      const started = performance.now();
      let cancelled = false;
      const result = await readProject('second', 'th', async (_, __, signal) => {
        if (!signal) return unavailable();
        await new Promise<void>((resolve) => {
          signal.addEventListener('abort', () => {
            cancelled = true;
            resolve();
          });
        });
        return unavailable();
      });
      expect(cancelled).toBeTrue();
      expect(performance.now() - started).toBeLessThan(3000);
      expect(result).toMatchObject({ stale: true, project: { locale: 'th' } });
    } finally {
      clock.mockRestore();
    }
  });

  it('uses an English article after a confirmed withdrawal even if the previous list includes Japanese', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(2_300_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      const english = snapshot.details.get('en:second')!;
      await withFreshLastGoodState(key, async () => snapshot, 0);
      clock.mockReturnValue(2_361_000);
      const result = await readProject('second', 'ja', async (variables) => ({
        projects: variables?.locale === 'en' ? [english] : []
      }));
      expect(result.project?.locale).toBe('en');
      clock.mockReturnValue(2_362_000);
      expect((await readProject('second', 'ja', unavailable)).project?.locale).toBe('en');
    } finally {
      clock.mockRestore();
    }
  });

  it('does not let an earlier list arriving late restore a withdrawn article', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(2_800_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      const response = Promise.withResolvers<typeof snapshot>();
      const list = withFreshLastGoodState(key, () => response.promise, 0);
      clock.mockReturnValue(2_801_000);
      const gone = await readProject('second', 'en', async () => ({ projects: [] }));
      expect(gone.project).toBeUndefined();
      clock.mockReturnValue(2_802_000);
      response.resolve(snapshot);
      await list;
      await expect(readProject('second', 'en', unavailable)).rejects.toThrow();
      clock.mockReturnValue(2_803_000);
      await withFreshLastGoodState(key, async () => projectSnapshot(catalog(), PROJECT_LIMIT), 0);
      expect((await readProject('second', 'en', unavailable)).project?.title).toBe('en');
    } finally {
      clock.mockRestore();
    }
  });

  it('does not let missing project lookups evict published content', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(3_300_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      await withFreshLastGoodState(key, async () => snapshot, 0);
      for (let index = 0; index < 260; index++)
        await readProject(`missing-${index}`, 'en', async () => ({ projects: [] }));
      expect(recentEntry(key)?.value).toBe(snapshot);
      expect(await withLastGood(key, unavailable)).toBe(snapshot);
    } finally {
      clock.mockRestore();
    }
  });

  it('checks the current publication list before returning a slow article', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(3_800_000);
    try {
      const source = catalog();
      const japanese = projectSnapshot(source, PROJECT_LIMIT).details.get('ja:second')!;
      const response = Promise.withResolvers<{ projects: (typeof japanese)[] }>();
      const visit = readProject('second', 'ja', () => response.promise);
      clock.mockReturnValue(3_801_000);
      source.data[0].localizations.pop();
      await withFreshLastGoodState(key, async () => projectSnapshot(source, PROJECT_LIMIT), 0);
      clock.mockReturnValue(3_802_000);
      response.resolve({ projects: [japanese] });
      expect((await visit).project?.locale).toBe('en');
      expect((await readProject('second', 'ja', unavailable)).project?.locale).toBe('en');
    } finally {
      clock.mockRestore();
    }
  });

  it('uses the catalog already loading for adjacent links after an early article failure', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(4_300_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      const response = Promise.withResolvers<typeof snapshot>();
      const list = publishedProjectsReader(() => response.promise)();
      let lookups = 0;
      const lookup = async () => {
        lookups++;
        return unavailable();
      };
      const articles = Promise.allSettled([
        readProject('second', 'ja', lookup, list),
        readProject('second', 'th', lookup, list),
        readProject('first', 'ja', lookup, list)
      ]);
      await new Promise<void>((resolve) => setImmediate(resolve));
      clock.mockReturnValue(4_300_200);
      response.resolve(snapshot);
      expect(await articles).toMatchObject([
        { status: 'fulfilled', value: { project: { content: 'Published in ja' }, stale: false } },
        { status: 'fulfilled', value: { project: { content: 'Published in th' }, stale: false } },
        { status: 'fulfilled', value: { project: { content: 'Published in en' }, stale: false } }
      ]);
      expect(lookups).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });

  it('never recovers a confirmed removal from an older catalog or a preview without a body', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(4_800_000);
    try {
      const snapshot = projectSnapshot(catalog(), PROJECT_LIMIT);
      const response = Promise.withResolvers<typeof snapshot>();
      const list = publishedProjectsReader(() => response.promise)();
      clock.mockReturnValue(4_800_001);
      const removed = await readProject('second', 'en', async () => ({ projects: [] }), list);
      expect(removed.project).toBeUndefined();
      const revisit = readProject('second', 'en', unavailable, list);
      response.resolve(snapshot);
      await expect(revisit).rejects.toThrow();
      clock.mockReturnValue(5_200_000);
      const previews = publishedProjectsReader(async () => ({ list: snapshot.list }))();
      await expect(readProject('second', 'ja', unavailable, previews)).rejects.toThrow();
    } finally {
      clock.mockRestore();
    }
  });

  it('applies a single foreground deadline across cold locale and English queries', async () => {
    const signals: Array<AbortSignal | null | undefined> = [];
    await readProject('new-slug', 'th', async (_, __, signal) => {
      signals.push(signal);
      return { projects: [] };
    });
    expect(signals).toHaveLength(2);
    expect(signals[0]).toBeInstanceOf(AbortSignal);
    expect(signals[1]).toBe(signals[0]);
  });
});
