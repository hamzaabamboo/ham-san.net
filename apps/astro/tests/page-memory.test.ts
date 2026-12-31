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

  it('respects the day boundary even while an older page would be usable', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    const { render, times } = counted((time) => {
      const response = page(`day ${time}`, 'public, max-age=3600, must-revalidate');
      response.headers.set('Expires', new Date(time * 340_000).toUTCString());
      return response;
    });
    const next = () => answer(ask('/ja/events'), render);
    expect(await read(await next())).toBe('day 1');
    clock = 290_400;
    const saved = await next();
    expect(saved.headers.get('cdn-cache-control')).toBe('public, max-age=49, must-revalidate');
    expect(await read(saved)).toBe('day 1');
    clock = 340_000;
    expect(await read(await next())).toBe('day 2');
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

  it('answers links from the room and from campaigns with the saved page', async () => {
    const answer = pageMemory();
    const asked: (string | undefined)[] = [];
    const render = async (address?: URL) => {
      asked.push(address && address.pathname + address.search);
      return page('list ' + asked.length);
    };
    const visit = async (path: string) => read(await answer(ask(path), render));
    expect(await visit('/en/notes?fbclid=1&utm_source=x')).toBe('list 1');
    expect(await visit('/en/notes')).toBe('list 1');
    expect(await visit('/en/notes?fbclid=2')).toBe('list 1');
    expect(await visit('/en/notes?roomEmbed=1')).toBe('list 2');
    expect(await visit('/en/notes?roomEmbed=1&gclid=3')).toBe('list 2');
    expect(await visit('/en/notes?tag=a&fbclid=4')).toBe('list 3');
    expect(await visit('/en/notes?tag=a&fbclid=4')).toBe('list 4');
    expect(asked).toEqual(['/en/notes', undefined, undefined, undefined]);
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

  it('keeps late renders and late 404s from replacing a newer answer', async () => {
    for (const status of [200, 404]) {
      let clock = 0;
      const answer = pageMemory(1e6, () => clock);
      const slow = Promise.withResolvers<Response>();
      const first = answer(ask('/en'), () => slow.promise);
      clock = 15_000;
      await answer(ask('/en'), async () => page('newer'));
      slow.resolve(page('late', undefined, { status }));
      await first;
      expect(await read(await answer(ask('/en'), async () => page('missing')))).toBe('newer');
    }
  });

  it('lets waiters share one recovery after the first render fails', async () => {
    const answer = pageMemory();
    const slow = Promise.withResolvers<Response>();
    const first = answer(ask('/en'), () => slow.promise);
    const { render, times } = counted(() => page('back'));
    const waiting = Array.from({ length: 8 }, () => answer(ask('/en'), render));
    slow.resolve(page('down', 'no-store', { status: 503 }));
    const unavailable = await first;
    expect(unavailable.status).toBe(503);
    expect(unavailable.headers.get('cache-control')).toBe('no-store');
    expect(await Promise.all(waiting.map(async (request) => read(await request)))).toEqual(
      Array(8).fill('back')
    );
    expect(times()).toBe(1);
  });

  it('bounds the work of streamed searches, cold pages and header requests together', async () => {
    const answer = pageMemory();
    const block = Promise.withResolvers<void>();
    const started: string[] = [];
    const askSlow = (path: string, method = 'GET', signal?: AbortSignal) =>
      answer(ask(path, { method, signal }), async () => {
        started.push(path);
        return new Response(
          new ReadableStream({
            async start(controller) {
              await block.promise;
              controller.close();
            }
          }),
          { headers: { 'content-type': 'text/html' } }
        );
      });
    const controller = new AbortController();
    const queries = ['a', 'b', 'c'].map((q) => askSlow('/en/events?q=' + q));
    const head = askSlow('/ja', 'HEAD');
    const cold = askSlow('/th');
    const gone = askSlow('/en/gone', 'GET', controller.signal);
    controller.abort();
    await Bun.sleep(5);
    const before = [...started];
    block.resolve();
    await Promise.all([...queries, head, cold, gone]);
    expect(before).toHaveLength(3);
    expect(started.slice(3)).toEqual(['/ja', '/th']);
  });

  it('sheds excess work without delaying a hot page, then recovers', async () => {
    const answer = pageMemory();
    await answer(ask('/en'), async () => page('ready'));
    const block = Promise.withResolvers<void>();
    const jobs = Array.from({ length: 40 }, (_, i) =>
      answer(ask('/en/' + i), async () => {
        await block.promise;
        return page('done');
      })
    );
    const hot = await read(await answer(ask('/en'), async () => page('unexpected')));
    block.resolve();
    const results = await Promise.all(jobs);
    const busy = results.filter((res) => res.status === 503);
    expect(busy.length).toBeGreaterThan(0);
    expect(busy[0].headers.get('retry-after')).toBeTruthy();
    expect(busy[0].headers.get('cache-control')).toBe('no-store');
    expect(hot).toBe('ready');
    expect(await read(await answer(ask('/en/39'), async () => page('back')))).toBe('back');
  });

  it('keeps cold pages and room feeds available while waiting for Outline images', async () => {
    const answer = pageMemory();
    const release = Promise.withResolvers<void>();
    const opened: number[] = [];
    const images = Array.from({ length: 8 }, (_, i) =>
      answer(ask('/ja/api/outline-asset.webp?id=' + i), async () => {
        opened.push(i);
        await release.promise;
        return new Response('image', { headers: { 'content-type': 'image/webp' } });
      })
    );
    let started = false;
    const article = answer(ask('/en/notes'), async () => {
      started = true;
      return page('notes');
    });
    const projects = await answer(ask('/th/room-things/projects.json'), async () =>
      Response.json(['hello'])
    );
    const initial = { opened: [...opened], started };
    release.resolve();
    const loaded = await Promise.all(images);
    expect(initial).toEqual({ opened: [0, 1, 2, 3, 4, 5], started: true });
    expect(await projects.json()).toEqual(['hello']);
    expect(await read(await article)).toBe('notes');
    expect(loaded.every((response) => response.ok)).toBeTrue();
  });

  it('answers every picture of a long note that two visitors open at once', async () => {
    const answer = pageMemory();
    let open = 0;
    let most = 0;
    const pictures = await Promise.all(
      Array.from({ length: 140 }, (_, i) =>
        answer(ask('/en/api/outline-asset?id=' + i), async () => {
          most = Math.max(most, ++open);
          await Bun.sleep(1);
          open--;
          return new Response('image', { headers: { 'content-type': 'image/webp' } });
        })
      )
    );
    expect(pictures.filter((response) => !response.ok)).toHaveLength(0);
    expect(most).toBe(6);
  });

  it('pauses repeated failed refreshes and stops downstream caching of stale pages', async () => {
    let clock = 0;
    const answer = pageMemory(1e6, () => clock);
    await answer(ask('/en'), async () => page('good'));
    const { render, times } = counted(() => page('down', 'no-store', { status: 503 }));
    clock = 60_000;
    for (let i = 0; i < 4; i++) {
      const stale = await answer(ask('/en'), render);
      expect(await read(stale)).toBe('good');
      expect(stale.headers.get('cdn-cache-control')).toBe('no-store');
      expect(stale.headers.get('cache-control')).toBe('no-store');
    }
    expect(times()).toBe(2);
    clock += 30_000;
    await answer(ask('/en'), render);
    expect(times()).toBe(3);
  });

  it('respects disabled gzip and keeps user-specific responses separate', async () => {
    const answer = pageMemory();
    const request = ask('/en', { headers: { 'accept-encoding': 'br, gzip;q=0.0' } });
    const plain = await answer(request, async () => page('hello'));
    expect(plain.headers.has('content-encoding')).toBe(false);
    expect(await plain.text()).toBe('hello');
    for (const [header, value] of [
      ['vary', 'Accept-Language'],
      ['cache-control', 'private']
    ]) {
      const { render, times } = counted(() => {
        const res = page('private');
        res.headers.set(header, value);
        return res;
      });
      await answer(ask('/th/' + header), render);
      await answer(ask('/th/' + header), render);
      expect(times()).toBe(2);
    }
    const signed = ask('/en', { headers: { cookie: 'view=mine' } });
    expect(await read(await answer(signed, async () => page('mine')))).toBe('mine');
    expect(await read(await answer(request, async () => page('unexpected')))).toBe('hello');
  });

  it('retires a public copy as soon as a refresh redirects or withdraws it', async () => {
    for (const status of [200, 301, 401, 403, 410]) {
      let clock = 0;
      const answer = pageMemory(1e6, () => clock);
      const request = ask('/en/projects/withdrawn');
      await answer(request, async () => page('published'));
      clock = 60_000;
      const withdraw = async () => page('hidden', 'private, no-store', { status });
      await answer(request, withdraw);
      await Bun.sleep(5);
      const next = await answer(request, withdraw);
      expect(next.status).toBe(status);
      expect(await read(next)).toBe('hidden');
    }
  });
});
