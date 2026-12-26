import { expect, test } from 'bun:test';
import { readOutlineList, requireOutlineOk } from '../src/utils/outline-response';

test('rejects non-ok Outline responses before they can enter last-good caches', () => {
  expect(() =>
    requireOutlineOk({ response: new Response(null, { status: 500 }) }, 'documents.list')
  ).toThrow('documents.list 500');
});

test('follows the returned page size and preserves Outline order', async () => {
  const posts = [{ id: 'c' }, { id: 'a' }, { id: 'b' }, { id: 'd' }];
  const offsets: number[] = [];
  const result = await readOutlineList(async (offset, limit) => {
    offsets.push(offset);
    expect(limit).toBe(100);
    return { data: posts.slice(offset, offset + 2), pagination: { offset, limit: 2 } };
  });
  expect(offsets).toEqual([0, 2, 4]);
  expect(result).toEqual(posts);
  expect(await readOutlineList(async () => ({ data: [] }))).toEqual([]);
});

test('stops a repeated page before it can displace the last complete list', async () => {
  const offsets: number[] = [];
  await expect(
    readOutlineList(async (offset) => {
      offsets.push(offset);
      if (offset > 1) throw new Error('Read past the repeated page');
      return { data: [{ id: 'a' }], pagination: { limit: 1 } };
    })
  ).rejects.toThrow('Invalid Outline entry');
  expect(offsets).toEqual([0, 1]);
});

test('rejects missing data, invalid pagination and entries without links', async () => {
  const invalid = [
    undefined,
    {},
    { data: [], pagination: { limit: 0 } },
    { data: [], pagination: { offset: 1 } }
  ];
  for (const page of invalid)
    await expect(readOutlineList(async () => page)).rejects.toThrow('Invalid Outline page');
  await expect(readOutlineList(async () => ({ data: [{ id: '' }] }))).rejects.toThrow(
    'Invalid Outline entry'
  );
});
