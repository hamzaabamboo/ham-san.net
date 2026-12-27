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
    skipped: 1
  });
});
