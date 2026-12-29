import { afterEach, expect, spyOn, test } from 'bun:test';
import { GET } from '../src/pages/api/outline-asset';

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
    const response = await GET({ url: new URL('http://site/api/outline-asset?id=1') } as never);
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
