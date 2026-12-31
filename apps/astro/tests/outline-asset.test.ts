import { afterEach, expect, spyOn, test } from 'bun:test';
import { GET } from '../src/pages/api/outline-asset';
import { resolveOutlineAssetUrl } from '../src/utils/outline-assets';

const picture = '0c9d3a51-7f0e-4c7b-9f43-2f5b8f0a1c11';
const other = '5b1f7c02-3a6d-4e88-8a10-9d4e6b7f2c22';
const written = (id: string) =>
  new URL(resolveOutlineAssetUrl(`/api/attachments.redirect?id=${id}&size=9`)!, 'http://site');

const realTimeout = setTimeout;
const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const relay = async (headersAfter: number, partsAfter: number[]) => {
  const upstream = Bun.serve({
    port: 0,
    fetch: async () => {
      await Bun.sleep(headersAfter);
      const parts = async function* () {
        for (const wait of partsAfter) {
          await Bun.sleep(wait);
          yield 'part ';
        }
      };
      return new Response(parts(), { headers: { 'content-type': 'image/png' } });
    }
  });
  const quick = (ms = 0) => (ms === 8000 ? 60 : ms);
  const realFetch = fetch;
  spies.push(
    spyOn(globalThis, 'setTimeout').mockImplementation(((run: () => void, ms?: number) =>
      realTimeout(run, quick(ms))) as typeof setTimeout),
    spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
      const over = new AbortController();
      realTimeout(() => over.abort(), quick(ms));
      return over.signal;
    }),
    spyOn(globalThis, 'fetch').mockImplementation(((_: string, init: RequestInit) =>
      realFetch(upstream.url, init)) as typeof fetch)
  );
  try {
    const response = await GET({
      url: written(picture),
      request: new Request(written(picture))
    } as never);
    return { status: response.status, text: await response.text() };
  } finally {
    upstream.stop(true);
  }
};

test('a large file may take longer than the wait for its first answer', async () => {
  expect(await relay(0, [0, 50, 50, 50])).toEqual({ status: 200, text: 'part part part part ' });
});

test('a source that does not answer is given up', async () => {
  expect((await relay(200, [0])).status).toBe(504);
});

test('an address answers only for the picture it was written for', async () => {
  const asked: string[] = [];
  spies.push(
    spyOn(globalThis, 'fetch').mockImplementation((async (address: string) => {
      asked.push(new URL(address, 'http://outline').search);
      return new Response('picture');
    }) as unknown as typeof fetch)
  );
  const answer = (url: URL) =>
    GET({ url, request: new Request(url) } as never) as Promise<Response>;
  const version = written(picture).searchParams.get('v')!;
  const addresses = [`id=${picture}`, `id=${picture}&v=`, `id=${other}&v=${version}`];
  addresses.push(
    `id=${picture}&v=${version.replace(/^./, (first) => (first === 'A' ? 'B' : 'A'))}`
  );
  for (const query of addresses) {
    const response = await answer(new URL(`http://site/api/outline-asset?${query}`));
    expect(response.status).toBe(404);
    expect(response.headers.get('cdn-cache-control')).toBe('no-store');
  }
  expect(asked).toEqual([]);

  const extra = written(picture);
  extra.searchParams.set('size', '9');
  const response = await answer(extra);
  expect([response.status, await response.text()]).toEqual([200, 'picture']);
  expect(asked).toEqual([`?id=${picture}`]);
  expect(written(picture.toUpperCase()).searchParams.get('v')).toBe(version);
});

test('shared caches keep a file for a day at most and never an error', async () => {
  let status = 200;
  spies.push(
    spyOn(globalThis, 'fetch').mockImplementation(
      (async () =>
        new Response('answer', {
          status,
          headers: { 'cache-control': 'public, max-age=31557600' }
        })) as unknown as typeof fetch
    )
  );
  const url = written(picture);
  const rule = async () => {
    const response = (await GET({ url, request: new Request(url) } as never)) as Response;
    return [response.headers.get('cdn-cache-control'), response.headers.get('cache-control')];
  };
  for (const kept of [200, 206]) {
    status = kept;
    const seconds = Number(/max-age=(\d+)/.exec((await rule())[0] ?? '')?.[1]);
    expect(seconds).toBeGreaterThan(0);
    expect(seconds).toBeLessThanOrEqual(86400);
  }
  for (const failed of [401, 403, 404, 416, 429, 500, 503]) {
    status = failed;
    expect(await rule()).toEqual(['no-store', 'no-store']);
  }
});
