import { expect, test } from 'bun:test';
import { createNoteReader } from '../src/utils/note-list';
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
    { data: [], pagination: { offset: 1 } },
    { data: [{ id: 'a' }, { id: 'b' }], pagination: { limit: 1 } }
  ];
  for (const page of invalid)
    await expect(readOutlineList(async () => page)).rejects.toThrow('Invalid Outline page');
  await expect(readOutlineList(async () => ({ data: [{ id: '' }] }))).rejects.toThrow(
    'Invalid Outline entry'
  );
});

test('home and search can use the first page while another page is slow or fails', async () => {
  const offsets: number[] = [];
  const first = [{ id: 'a' }, { id: 'b' }];
  const tail = Promise.withResolvers<never>();
  const requested = Promise.withResolvers<void>();
  const { recentShares, fetchNoteList } = createNoteReader('test:notes:partial', async (offset) => {
    offsets.push(offset);
    if (offset) {
      requested.resolve();
      return tail.promise;
    }
    return { data: first, pagination: { offset, limit: 2 } };
  });
  const complete = fetchNoteList();
  const [home] = await Promise.all([recentShares(), requested.promise]);
  expect(home).toEqual({ rows: first, stale: false });
  expect(offsets).toEqual([0, 2]);
  tail.reject(new Error('Second page unavailable'));
  await expect(complete).rejects.toThrow('Second page unavailable');
  expect(await recentShares()).toEqual(home);
  await expect(fetchNoteList()).rejects.toThrow('Source temporarily unavailable');
  expect(offsets).toEqual([0, 2]);
});

test('only full lists read beyond the first page and sorting never changes its order', async () => {
  const offsets: number[] = [];
  const shares = [
    { id: 'older', createdAt: '2026-01-01' },
    { id: 'latest', createdAt: '2025-01-01', documentCreatedAt: '2026-03-01' },
    { id: 'middle', createdAt: '2026-02-01' }
  ];
  const { recentShares, fetchNoteList } = createNoteReader(
    'test:notes:complete',
    async (offset) => {
      offsets.push(offset);
      return { data: shares.slice(offset, offset + 2), pagination: { offset, limit: 2 } };
    }
  );
  const preview = await recentShares();
  expect(offsets).toEqual([0]);
  const [directory, shelf] = await Promise.all([fetchNoteList(), fetchNoteList()]);
  expect(directory.notes.map((n) => n.id)).toEqual(['latest', 'middle', 'older']);
  expect(shelf).toEqual(directory);
  expect((await recentShares()).rows).toEqual(shares.slice(0, 2));
  expect(preview.rows).toEqual(shares.slice(0, 2));
  expect(offsets).toEqual([0, 2]);
});
