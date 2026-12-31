import { expect, spyOn, test } from 'bun:test';
import { createNoteReader, newestNotes, noteDateOf } from '../src/utils/note-list';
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
  expect(offsets).toEqual([0, 0, 2]);
});

test('every page of a new multi-page list comes from the current read', async () => {
  for (const ids of [
    ['d', 'c', 'b', 'a'],
    ['b', 'a']
  ]) {
    let rows = ['c', 'b', 'a'];
    const reader = createNoteReader('test:notes:changed:' + ids[0], async (offset) => ({
      data: rows.slice(offset, offset + 2).map((id) => ({ id })),
      pagination: { offset, limit: 2 }
    }));
    expect((await reader.recentShares()).rows.map((row) => row.id)).toEqual(['c', 'b']);
    rows = ids;
    expect((await reader.fetchNoteList()).notes.map((row) => row.id)).toEqual(ids);
    expect((await reader.recentShares()).rows.map((row) => row.id)).toEqual(ids.slice(0, 2));
  }
});

test('one saved page keeps home, search and the full list readable through a slow refresh', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const refresh = Promise.withResolvers<{ data: { id: string }[] }>();
  const rows = [{ id: 'older' }];
  let calls = 0;
  const reader = createNoteReader('test:notes:refresh', async () =>
    ++calls === 1 ? { data: rows } : refresh.promise
  );
  try {
    expect(await reader.recentShares()).toEqual({ rows, stale: false });
    clock.mockReturnValue(62_000);
    expect(
      await Promise.all([reader.recentShares(), reader.recentShares(), reader.fetchNoteList()])
    ).toEqual([
      { rows, stale: true },
      { rows, stale: true },
      { notes: rows, stale: true, refreshingUntil: 301_000 }
    ]);
    const newer = [{ id: 'newer' }];
    refresh.resolve({ data: newer });
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(await reader.recentShares()).toEqual({ rows: newer, stale: false });
    expect(await reader.fetchNoteList()).toEqual({ notes: newer, stale: false });
    expect(calls).toBe(2);
  } finally {
    refresh.resolve({ data: rows });
    clock.mockRestore();
  }
});

test('a saved complete first page survives a failed read without becoming fresh again', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const rows = [{ id: 'saved' }];
  let calls = 0;
  const reader = createNoteReader('test:notes:home-first', async () => {
    if (++calls > 1) throw new Error('unavailable');
    return { data: rows };
  });
  try {
    await reader.recentShares();
    clock.mockReturnValue(62000);
    expect(await reader.fetchNoteList()).toEqual({
      notes: rows,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(await reader.recentShares()).toEqual({ rows, stale: true });
    expect(calls).toBe(2);
    clock.mockReturnValue(65100);
    expect(await reader.fetchNoteList()).toEqual({
      notes: rows,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(calls).toBe(3);
  } finally {
    clock.mockRestore();
  }
});

test('only a complete list can replace a saved single page on the shelf', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const rows = [{ id: 'whole' }];
  const recent = [{ id: 'new' }];
  let calls = 0;
  const reader = createNoteReader('test:notes:partial-refresh', async (offset) => {
    if (++calls === 1) return { data: rows };
    return { data: recent, pagination: { limit: 1, offset } };
  });
  try {
    await reader.recentShares();
    expect(await reader.fetchNoteList()).toEqual({ notes: rows, stale: false });
    clock.mockReturnValue(62_000);
    expect(await reader.fetchNoteList()).toEqual({
      notes: rows,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(await reader.recentShares()).toEqual({ rows: recent, stale: false });
    expect(await reader.fetchNoteList()).toEqual({
      notes: rows,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(calls).toBe(3);
  } finally {
    clock.mockRestore();
  }
});

test('a directory opened late uses the original first page expiry', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const saved = [{ id: 'a' }];
  const latest = [{ id: 'b' }, ...saved];
  const refresh = Promise.withResolvers<{ data: typeof latest }>();
  let calls = 0;
  const reader = createNoteReader('test:notes:late-directory', async () =>
    ++calls === 1 ? { data: saved } : refresh.promise
  );
  try {
    expect(await reader.recentShares()).toEqual({ rows: saved, stale: false });
    clock.mockReturnValue(60_000);
    expect(await reader.fetchNoteList()).toEqual({ notes: saved, stale: false });
    expect(calls).toBe(1);
    clock.mockReturnValue(62_000);
    expect(await reader.fetchNoteList()).toEqual({
      notes: saved,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(calls).toBe(2);
    refresh.resolve({ data: latest });
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(await reader.fetchNoteList()).toEqual({ notes: latest, stale: false });
    expect(calls).toBe(2);
  } finally {
    refresh.resolve({ data: latest });
    clock.mockRestore();
  }
});

test('the shelf refreshes when a newer preview is too long for one page', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const saved = [{ id: 'a' }];
  const latest = [{ id: 'b' }, ...saved];
  const offsets: number[] = [];
  const reader = createNoteReader('test:notes:growing-preview', async (offset) => {
    offsets.push(offset);
    return offsets.length === 1
      ? { data: saved }
      : { data: latest.slice(offset, offset + 1), pagination: { offset, limit: 1 } };
  });
  try {
    await reader.recentShares();
    clock.mockReturnValue(60_000);
    expect(await reader.fetchNoteList()).toEqual({ notes: saved, stale: false });
    clock.mockReturnValue(62_000);
    expect((await reader.recentShares()).rows).toEqual(latest.slice(0, 1));
    expect(await reader.fetchNoteList()).toEqual({
      notes: saved,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(await reader.fetchNoteList()).toEqual({ notes: latest, stale: false });
    expect(offsets).toEqual([0, 0, 0, 1, 2]);
  } finally {
    clock.mockRestore();
  }
});

test('an offline directory keeps the newest complete feed, even after it expires', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const old = [{ id: 'one' }];
  const newer = [{ id: 'two' }, ...old];
  let calls = 0;
  const reader = createNoteReader('test:notes:fresher-feed', async () => {
    if (++calls === 1) return { data: old };
    if (calls === 2) return { data: newer };
    throw new Error('offline');
  });
  try {
    expect(await reader.fetchNoteList()).toEqual({ notes: old, stale: false });
    clock.mockReturnValue(62_000);
    expect(await reader.recentShares({ freshOnly: true })).toEqual({ rows: newer, stale: false });
    clock.mockReturnValue(123_000);
    expect(await reader.fetchNoteList()).toEqual({
      notes: newer,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(await reader.fetchNoteList()).toEqual({
      notes: newer,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(calls).toBe(3);
  } finally {
    clock.mockRestore();
  }
});

test('a complete Home preview survives an incomplete update before the first directory visit', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const saved = [{ id: 'only' }];
  const preview = [{ id: 'latest' }];
  const offsets: number[] = [];
  const reader = createNoteReader('test:notes:preview-only', async (offset) => {
    offsets.push(offset);
    if (offsets.length === 1) return { data: saved };
    if (offset) throw new Error('second page unavailable');
    return { data: preview, pagination: { offset, limit: 1 } };
  });
  try {
    await reader.recentShares();
    clock.mockReturnValue(62_000);
    expect(await reader.recentShares()).toEqual({ rows: preview, stale: false });
    expect(await reader.fetchNoteList()).toEqual({
      notes: saved,
      stale: true,
      refreshingUntil: expect.any(Number)
    });
    expect(await reader.recentShares()).toEqual({ rows: preview, stale: false });
    expect(offsets).toEqual([0, 0, 0, 1]);
  } finally {
    clock.mockRestore();
  }
});

test('a feed waits for the shared refresh and never publishes fallback notes', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const refresh = Promise.withResolvers<{ data: { id: string }[] }>();
  const rows = [{ id: 'before' }];
  let calls = 0;
  const reader = createNoteReader('test:notes:feed', async () => {
    calls++;
    if (calls === 1) return { data: rows };
    if (calls === 2) return refresh.promise;
    throw new Error('offline');
  });
  const feed = () => reader.recentShares({ freshOnly: true });
  try {
    await reader.recentShares();
    clock.mockReturnValue(62000);
    const pending = feed();
    expect(await reader.recentShares()).toEqual({ rows, stale: true });
    const newer = [{ id: 'latest' }];
    refresh.resolve({ data: newer });
    expect(await pending).toEqual({ rows: newer, stale: false });
    expect(calls).toBe(2);
    clock.mockReturnValue(124000);
    await expect(feed()).rejects.toThrow('Notes could not be refreshed');
    expect(await reader.recentShares()).toEqual({ rows: newer, stale: true });
    expect(calls).toBe(3);
  } finally {
    refresh.resolve({ data: rows });
    clock.mockRestore();
  }
});

test('home and directory order undated notes without passing an invalid date to the formatter', () => {
  const notes = [
    { id: 'invalid', documentCreatedAt: 'invalid' },
    { id: 'valid', documentCreatedAt: '2026-01-01', createdAt: '2026-07-01' },
    { id: 'fallback', documentCreatedAt: '', createdAt: '2026-03-01' }
  ];
  expect(newestNotes(notes).map((n) => n.id)).toEqual(['fallback', 'valid', 'invalid']);
  expect(notes.map(noteDateOf)).toEqual([undefined, '2026-01-01', '2026-03-01']);
});

test('a list that cannot be refreshed keeps the deadline of its last good read', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  let offline = false;
  const rows = [{ id: 'a', includeChildDocuments: true }];
  const reader = createNoteReader('test:notes:deadline', async () => {
    if (offline) throw new Error('offline');
    return { data: rows };
  });
  try {
    expect((await reader.fetchNoteList()).refreshingUntil).toBeUndefined();
    offline = true;
    for (const now of [62_000, 200_000, 361_000]) {
      clock.mockReturnValue(now);
      await reader.fetchNoteList();
      await new Promise<void>((resolve) => setImmediate(resolve));
      const list = await reader.fetchNoteList();
      expect([list.stale, list.refreshingUntil]).toEqual([true, 301_000]);
    }
    offline = false;
    clock.mockReturnValue(400_000);
    await reader.fetchNoteList();
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect((await reader.fetchNoteList()).stale).toBe(false);
  } finally {
    clock.mockRestore();
  }
});

test('a list older than five minutes is read again before a note relies on it', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  let rows = [{ id: 'a', includeChildDocuments: true }];
  let offline = false;
  let reads = 0;
  const reader = createNoteReader('test:notes:quiet', async () => {
    reads++;
    await new Promise<void>((resolve) => setImmediate(resolve));
    if (offline) throw new Error('offline');
    return { data: rows };
  });
  const open = () => reader.fetchNoteList({ waitWhenOld: 1000 });
  try {
    await open();
    rows = [{ id: 'a', includeChildDocuments: false }];
    clock.mockReturnValue(302_000);
    const visitors = await Promise.all(Array.from({ length: 10 }, open));
    for (const list of visitors) expect(list).toEqual({ notes: rows, stale: false });
    expect(reads).toBe(2);
    offline = true;
    clock.mockReturnValue(700_000);
    const list = await open();
    expect(list).toEqual({ notes: rows, stale: true, refreshingUntil: 602_000 });
  } finally {
    clock.mockRestore();
  }
});
