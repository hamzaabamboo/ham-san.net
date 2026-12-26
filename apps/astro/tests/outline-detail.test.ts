import { expect, spyOn, test } from 'bun:test';
import { createDetailReader } from '../src/utils/outline-detail';
import { requireDocument } from '../src/utils/outline-response';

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
