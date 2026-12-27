import { expect, spyOn, test } from 'bun:test';
import { warmDetails } from '../server.mjs';

const run = async (first: string[], rest: string[], outcomes: (string | number | null)[]) => {
  let now = 0;
  const clock = spyOn(Date, 'now').mockImplementation(() => now);
  const visits: string[] = [];
  try {
    const result = await warmDetails(new Set(first), new Set(rest), async (path: string) => {
      const outcome = outcomes[visits.length];
      visits.push(path);
      if (typeof outcome === 'number') now += outcome;
      return typeof outcome === 'number' || outcome === undefined ? 'page' : outcome;
    });
    return { ...result, visits };
  } finally {
    clock.mockRestore();
  }
};

test('healthy sections warm once in priority order, including ties just below the slow limit', async () => {
  const first = ['/en/notes/a', '/ja/notes/a'];
  const rest = ['/en/notes/b', '/en/notes/a', '/en/notes/c'];
  expect(await run(first, rest, [2499, 0, 2499])).toEqual({
    visits: [...first, rest[0], rest[2]],
    ready: 4,
    total: 4,
    deferred: 0,
    skipped: 0
  });
});

test('each healthy section warms three extra unique links in document order', async () => {
  const first = ['/en/notes/a', '/en/notes/b', '/en/notes/c', '/ja/notes/a', '/th/notes/a'];
  const rest = [
    '/en/notes/z',
    '/en/notes/a',
    '/en/tags/d',
    '/en/notes/z',
    '/en/notes/y',
    '/en/notes/x',
    '/en/notes/w',
    '/en/tags/c',
    '/en/tags/b',
    '/en/tags/a'
  ];
  expect(await run(first, rest, [])).toEqual({
    visits: [...first, rest[0], rest[2], rest[4], rest[5], rest[7], rest[8]],
    ready: 11,
    total: 13,
    deferred: 2,
    skipped: 0
  });
});

test('two slow entries skip only lower priority pages in their own section', async () => {
  const first = ['/en/notes/a', '/en/notes/b', '/ja/notes/a', '/th/notes/b'];
  const rest = ['/en/notes/c', '/en/tags/a', '/en/notes/d', '/en/projects/a'];
  expect(await run(first, rest, [2500, 4200])).toEqual({
    visits: [...first, rest[1], rest[3]],
    ready: 6,
    total: 8,
    deferred: 0,
    skipped: 2
  });
});

test('one failing entry in three languages does not cancel the rest of the section', async () => {
  const first = ['/en/notes/a', '/ja/notes/a', '/th/notes/a'];
  const rest = ['/en/notes/b', '/en/notes/c', '/en/notes/d'];
  expect(await run(first, rest, [null, null, null, '', 2500])).toEqual({
    visits: [...first, rest[0], rest[1]],
    ready: 1,
    total: 6,
    deferred: 0,
    skipped: 1
  });
});

test('failed attempts use the budget and slow sections stop before the limit', async () => {
  const notes = ['/en/notes/a', '/en/notes/b', '/en/notes/c', '/en/notes/d'];
  const tags = ['/en/tags/a', '/en/tags/b', '/en/tags/c', '/en/tags/d'];
  expect(await run([], [...notes, ...tags], [null, 2500, null, 0, 0])).toEqual({
    visits: [notes[0], notes[1], tags[0], tags[1], tags[2]],
    ready: 3,
    total: 8,
    deferred: 1,
    skipped: 2
  });
});
