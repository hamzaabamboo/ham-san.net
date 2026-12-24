import { describe, expect, it } from 'bun:test';
import { pageMemory } from '../src/middleware/page-memory';

const ask = (path: string, init: RequestInit = { headers: { 'accept-encoding': 'gzip' } }) =>
  new Request(`http://localhost${path}`, init);

const page = (text: string, rule = 'public, max-age=60', init: ResponseInit = {}) =>
  new Response(text, {
    ...init,
    headers: { 'content-type': 'text/html', 'cdn-cache-control': rule }
  });

const read = async (response: Response) =>
  response.headers.get('content-encoding') === 'gzip'
    ? new TextDecoder().decode(Bun.gunzipSync(await response.arrayBuffer()))
    : response.text();

const counted = (make: (time: number) => Response) => {
  let times = 0;
  return { render: async () => make(++times), times: () => times };
};

describe('pageMemory', () => {
  it('answers at once and renders a page again behind the old copy', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    const { render, times } = counted((time) => page(`page ${time}`));
    const visit = async () => read(await answer(ask('/en'), render));
    expect(await visit()).toBe('page 1');
    clock = 59_000;
    expect(await visit()).toBe('page 1');
    expect(times()).toBe(1);
    clock = 60_000;
    expect(await visit()).toBe('page 1');
    await Bun.sleep(5);
    expect(await visit()).toBe('page 2');
    expect(times()).toBe(2);
  });

  it('does not answer with a copy that is far too old', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    const { render } = counted((time) => page(`page ${time}`));
    await answer(ask('/en'), render);
    clock = 660_000;
    expect(await read(await answer(ask('/en'), render))).toBe('page 2');
  });

  it('keeps the old copy when a new render fails, and drops it when the page is gone', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    await answer(ask('/en'), async () => page('good'));
    clock = 60_000;
    await answer(ask('/en'), async () => page('broken', 'no-store', { status: 503 }));
    await Bun.sleep(5);
    expect(await read(await answer(ask('/en'), async () => page('', '', { status: 404 })))).toBe(
      'good'
    );
    await Bun.sleep(5);
    expect((await answer(ask('/en'), async () => page('', '', { status: 404 }))).status).toBe(404);
  });

  it('sends plain text to a visitor who cannot unpack it', async () => {
    const answer = pageMemory();
    const { render, times } = counted(() => page('สวัสดี'));
    await answer(ask('/th'), render);
    const plain = await answer(ask('/th', {}), render);
    expect(plain.headers.get('content-encoding')).toBeNull();
    expect(await plain.text()).toBe('สวัสดี');
    expect(times()).toBe(1);
  });

  it('never keeps failures, searches, posts or pages marked no-store', async () => {
    const answer = pageMemory();
    const cases: [Request, Response][] = [
      [ask('/a'), page('x', 'no-store')],
      [ask('/b'), page('x', undefined, { status: 404 })],
      [ask('/c?tag=1'), page('x')],
      [ask('/d', { method: 'POST' }), page('x')],
      [ask('/e'), new Response('{}', { headers: { 'cdn-cache-control': 'max-age=60' } })]
    ];
    for (const [request, response] of cases) {
      const { render, times } = counted(() => response.clone());
      await answer(request.clone() as Request, render);
      await answer(request.clone() as Request, render);
      expect(times()).toBe(2);
    }
  });

  it('lets visitors who arrive together share one render', async () => {
    const answer = pageMemory();
    const { render, times } = counted(() => page('together'));
    const all = await Promise.all([1, 2, 3].map(() => answer(ask('/en'), render)));
    expect(await Promise.all(all.map(read))).toEqual(['together', 'together', 'together']);
    expect(times()).toBe(1);
  });

  it('renders again after a failed render', async () => {
    const answer = pageMemory();
    const failing = answer(ask('/en'), () => Promise.reject(new Error('down')));
    await expect(failing).rejects.toThrow('down');
    expect(await read(await answer(ask('/en'), async () => page('back')))).toBe('back');
  });

  it('forgets the oldest pages when it is full', async () => {
    const answer = pageMemory(60);
    const { render, times } = counted((time) => page(`${time}`));
    for (const path of ['/1', '/2', '/3', '/1']) await answer(ask(path), render);
    expect(times()).toBe(4);
  });

  it('does not leave later visitors behind a render that never ends', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    void answer(ask('/en'), () => new Promise<Response>(() => undefined));
    clock = 15_000;
    expect(await read(await answer(ask('/en'), async () => page('fresh')))).toBe('fresh');
    expect(await read(await answer(ask('/en'), async () => page('again')))).toBe('fresh');
  });

  it('keeps the other pages when one is too large to keep', async () => {
    const answer = pageMemory(60);
    const { render, times } = counted(() => page('small'));
    await answer(ask('/small'), render);
    const noise = Array.from({ length: 400 }, (_, i) =>
      String.fromCharCode(33 + ((i * i * 7) % 90))
    );
    await answer(ask('/large'), async () => page(noise.join('')));
    await answer(ask('/small'), render);
    expect(times()).toBe(1);
  });

  it('never keeps a page that sets a cookie', async () => {
    const answer = pageMemory();
    const { render, times } = counted(() => {
      const response = page('mine');
      response.headers.set('set-cookie', 'a=b');
      return response;
    });
    await answer(ask('/en'), render);
    await answer(ask('/en'), render);
    expect(times()).toBe(2);
  });

  it('answers a header check from memory without a body', async () => {
    const answer = pageMemory();
    const { render, times } = counted(() => page('body'));
    await answer(ask('/en'), render);
    const head = await answer(ask('/en', { method: 'HEAD' }), render);
    expect(await head.text()).toBe('');
    expect(head.headers.get('cdn-cache-control')).toContain('max-age=60');
    expect(times()).toBe(1);
  });
});
