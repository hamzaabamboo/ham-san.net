import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { busy, renderQueue } from './render-queue';

const pack = promisify(gzip);
const unpack = promisify(gunzip);
const longest = 300;
const patience = 15_000;
const grace = 600_000;
const attachment = /^\/(?:(?:en|th|ja)\/)?api\/outline-asset\/?$/;
const feed = /^\/(en|th|ja)\/(finder\.json|room-things\/[^/]+\.json|(rss|sitemap)\.xml)$/;

type Kept = {
  until: number;
  expires: number;
  packed: Uint8Array<ArrayBuffer>;
  headers: [string, string][];
  failures: number;
  retry: number;
};
type Shared = Kept | 'separate' | undefined;
type Render = () => Promise<Response>;

const html = (response: Response) => response.headers.get('content-type')?.startsWith('text/html');

const uncached = (bytes: ArrayBuffer, response: Response) => {
  const result = new Response(bytes, response);
  if (result.headers.get('cdn-cache-control') === 'no-store')
    result.headers.set('Cache-Control', 'no-store');
  return result;
};

const lifetime = ({ status, headers }: Response) => {
  const rule = headers.get('cdn-cache-control') ?? '';
  const vary = headers.get('vary')?.trim().toLowerCase();
  if (
    status !== 200 ||
    headers.has('set-cookie') ||
    headers.has('content-encoding') ||
    (vary && vary !== 'accept-encoding') ||
    /no-store|private|no-cache/i.test(rule + ',' + headers.get('cache-control'))
  )
    return 0;
  return Math.min(Number(/max-age=(\d+)/i.exec(rule)?.[1] ?? 0), longest) * 1000;
};

const answer = async (
  { packed, headers, expires }: Kept,
  request: Request,
  now: () => number,
  stale = false
) => {
  const small = request.headers
    .get('accept-encoding')
    ?.split(',')
    .some((coding) => {
      const match = /^gzip(?:\s*;\s*q\s*=\s*([\d.]+))?$/i.exec(coding.trim());
      return match && Number(match[1] ?? 1) > 0;
    });
  const body =
    request.method === 'HEAD' ? null : small ? packed : new Uint8Array(await unpack(packed));
  const response = new Response(body, { headers });
  response.headers.delete('Content-Length');
  response.headers.set('Vary', 'Accept-Encoding');
  if (small) response.headers.set('Content-Encoding', 'gzip');
  if (Number.isFinite(expires)) {
    const seconds = Math.max(0, Math.floor((expires - now()) / 1000));
    const rule = response.headers.get('CDN-Cache-Control')!;
    response.headers.set(
      'CDN-Cache-Control',
      rule.replace(/max-age=(\d+)/i, (_, age) => `max-age=${Math.min(seconds, Number(age))}`)
    );
  }
  if (stale) {
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('CDN-Cache-Control', 'no-store');
  }
  return response;
};

const soon = async <T>(promise: Promise<T>, time: number, signal: AbortSignal) => {
  const { promise: over, resolve } = Promise.withResolvers<undefined>();
  const stop = () => resolve(undefined);
  const timer = setTimeout(stop, time);
  signal.addEventListener('abort', stop, { once: true });
  try {
    return await Promise.race([promise, over]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
};

export const pageMemory = (limit = 8 * 2 ** 20, now = Date.now) => {
  const pages = new Map<string, Kept>();
  const rendering = new Map<string, { since: number; page: Promise<Shared> }>();
  const queue = renderQueue();
  const feeds = renderQueue(6);
  const attachments = renderQueue();
  let waiting = 0;
  let size = 0;

  const drop = (path: string) => {
    size -= pages.get(path)?.packed.length ?? 0;
    pages.delete(path);
  };

  const keep = (path: string, page: Kept) => {
    drop(path);
    if (page.packed.length > limit) return;
    for (const [other, { until }] of pages) {
      if (until + grace <= now() || size + page.packed.length > limit) drop(other);
    }
    pages.set(path, page);
    size += page.packed.length;
  };

  const separate = (request: Request, render: Render) =>
    queue(request, async () => {
      const response = await render();
      if (!html(response) || !response.body) return response;
      return uncached(await response.arrayBuffer(), response);
    });

  const renderOnce = async (path: string, request: Request, render: Render) => {
    const { promise, resolve } = Promise.withResolvers<Shared>();
    const mine = { since: now(), page: promise };
    rendering.set(path, mine);
    let result: Shared;
    try {
      return await queue(request, async () => {
        const response = await render();
        const current = () => rendering.get(path) === mine;
        const content = html(response) && response.body;
        const time = content ? lifetime(response) : 0;
        if (!time) {
          const temporary = response.status >= 500 || [304, 408, 429].includes(response.status);
          if (!temporary && current()) drop(path);
          const plain = content ? uncached(await response.arrayBuffer(), response) : response;
          if (response.status < 500) result = 'separate';
          return plain;
        }
        const packed = new Uint8Array(await pack(await response.arrayBuffer()));
        const deadline = Date.parse(response.headers.get('expires') ?? '');
        const page = {
          until: now() + time,
          expires: Number.isFinite(deadline) ? deadline : Infinity,
          packed,
          headers: [...response.headers],
          failures: 0,
          retry: 0
        };
        if (current()) keep(path, page);
        result = page;
        return answer(page, request, now);
      });
    } finally {
      if (rendering.get(path) === mine) {
        rendering.delete(path);
        const previous = pages.get(path);
        if (previous && previous !== result && ++previous.failures >= 2)
          previous.retry = now() + 30_000;
      }
      resolve(result);
    }
  };

  const serve = async (request: Request, render: Render, retry = true): Promise<Response> => {
    const { pathname, search } = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) return render();
    if (request.signal.aborted) return busy(request);
    if (attachment.test(pathname)) return attachments(request, render);
    if (feed.test(pathname)) return feeds(request, render);
    if (search || request.headers.has('authorization') || request.headers.has('cookie'))
      return separate(request, render);

    const kept = pages.get(pathname);
    const ready = kept && kept.expires > now() ? kept : undefined;
    const pending = rendering.get(pathname);
    const left = pending ? pending.since + patience - now() : 0;
    if (ready && ready.until > now()) return answer(ready, request, now);
    if (ready && ready.until + grace > now()) {
      if (request.method === 'GET' && left <= 0 && ready.retry <= now())
        void renderOnce(pathname, request, render).catch((error) =>
          console.warn('A page could not be refreshed', error)
        );
      return answer(ready, request, now, true);
    }

    if (pending && left > 0) {
      if (waiting >= 32) return busy(request);
      waiting++;
      const page = await soon(pending.page, left, request.signal).finally(() => waiting--);
      if (page === 'separate') return separate(request, render);
      if (page && page.expires > now()) return answer(page, request, now);
      return retry ? serve(request, render, false) : busy(request);
    }
    if (request.method === 'HEAD') return separate(request, render);
    return renderOnce(pathname, request, render);
  };
  return serve;
};
