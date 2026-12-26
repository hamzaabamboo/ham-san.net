import { expect, spyOn, test } from 'bun:test';
import { createDetailReader } from '../src/utils/outline-detail';
import { indexCollection, requireDocument } from '../src/utils/outline-response';

test('missing document bodies cannot displace a complete article', async () => {
  for (const value of [undefined, {}, { id: '' }, { id: '   ' }])
    expect(() => requireDocument(value)).toThrow('Missing Outline document');
  const document = { id: 'article', title: '' };
  expect(requireDocument(document)).toBe(document);
});

test('concurrent readers share one failure and back off before trying again', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const key = 'test:article:offline';
  let calls = 0;
  const read = async () => {
    if (++calls === 1) throw new Error('offline');
    return requireDocument({ id: 'back' });
  };
  try {
    const readers = [createDetailReader(), createDetailReader()];
    const results = await Promise.all(readers.map((r) => r.optional(r.load(key, read))));
    expect(results).toEqual([null, null]);
    expect(readers.every((r) => r.partial)).toBe(true);
    expect(calls).toBe(1);
    const next = createDetailReader();
    await expect(next.load(key, read)).rejects.toThrow('Source temporarily unavailable');
    clock.mockReturnValue(4100);
    expect(await next.load(key, read)).toEqual({ id: 'back' });
    expect(next.partial).toBe(false);
    expect(calls).toBe(2);
  } finally {
    clock.mockRestore();
  }
});

test('a refresh keeps a cached article readable but uncacheable until recovery', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const key = 'test:article:refresh';
  const fresh = Promise.withResolvers<string>();
  try {
    const initial = createDetailReader();
    expect(await initial.load(key, async () => 'first')).toBe('first');
    expect(initial.partial).toBe(false);
    clock.mockReturnValue(61_000);
    const refresh = createDetailReader();
    expect(await refresh.load(key, () => fresh.promise)).toBe('first');
    expect(refresh.partial).toBe(true);
    fresh.resolve('second');
    await new Promise<void>((resolve) => setImmediate(resolve));
    const settled = createDetailReader();
    expect(await settled.load(key, async () => 'unexpected')).toBe('second');
    expect(settled.partial).toBe(false);
  } finally {
    fresh.resolve('second');
    clock.mockRestore();
  }
});

test('withdrawn documents are not retained and a missing parent is not a complete page', async () => {
  const reader = createDetailReader();
  const read = (id: string | null) =>
    reader.load(
      'test:article:gone',
      async () => id,
      (value) => value !== null
    );
  expect(await reader.optional(read(null))).toBeNull();
  expect(reader.partial).toBe(true);
  expect(await read('restored')).toBe('restored');
  const empty = createDetailReader();
  expect(await empty.optional(Promise.resolve([]))).toEqual([]);
  expect(empty.partial).toBe(false);
});

test('navigation keeps authored order and nested links without article bodies', () => {
  const first = { id: 'c', title: 'One', url: '/doc/one-c', text: 'body' };
  const tree = indexCollection([
    { id: 'a', children: [first, { id: 'b', children: [{ id: 'd' }] }] }
  ]);
  expect(tree.get('a')?.children).toEqual([
    { id: 'c', title: 'One', url: '/doc/one-c' },
    { id: 'b' }
  ]);
  expect(tree.get('b')?.children.map((link) => link.id)).toEqual(['d']);
  expect(tree.get('c')).not.toHaveProperty('text');
  expect(() => indexCollection([{ id: 'a', children: [{}] }])).toThrow();
  expect(() => indexCollection([{ id: 'a', children: [{ id: 'a' }] }])).toThrow();
});

test('a withdrawal clears the saved article and failures cannot keep it past five minutes', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(1000);
  const request = (key: string, read: () => Promise<string | null>) =>
    createDetailReader().load(key, read, (value) => value !== null);
  const withdrawn = 'test:article:withdrawn';
  const expired = 'test:article:expired';
  const offline = async () => {
    throw new Error('offline');
  };
  try {
    for (const key of [withdrawn, expired]) await request(key, async () => 'published');
    clock.mockReturnValue(61000);
    expect(await request(withdrawn, async () => null)).toBeNull();
    await expect(request(withdrawn, offline)).rejects.toThrow('offline');
    expect(await request(expired, offline)).toBe('published');
    clock.mockReturnValue(301000);
    await expect(request(expired, offline)).rejects.toThrow('Saved data expired');
  } finally {
    clock.mockRestore();
  }
});

test('a saved page has an absolute deadline even if no one visits it to trigger a refresh', async () => {
  const clock = spyOn(Date, 'now').mockReturnValue(5000);
  try {
    const reader = createDetailReader();
    clock.mockReturnValue(8000);
    const working = new Headers();
    reader.setCache(working, true);
    expect(working.get('CDN-Cache-Control')).toBe('public, max-age=237, must-revalidate');
    expect(working.get('Cache-Control')).toBe('public, max-age=0, must-revalidate');
    expect(Date.parse(working.get('Expires')!)).toBe(245000);
    const assertUncached = (complete: boolean) => {
      const headers = new Headers();
      reader.setCache(headers, complete);
      expect(headers.get('CDN-Cache-Control')).toBe('no-store');
      expect(headers.get('Cache-Control')).toBe('no-store');
      expect(headers.has('Expires')).toBe(false);
    };
    assertUncached(false);
    await reader.optional(Promise.resolve(null));
    assertUncached(true);
  } finally {
    clock.mockRestore();
  }
});
