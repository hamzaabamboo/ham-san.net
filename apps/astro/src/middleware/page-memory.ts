import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { photoCatalogRevision } from '../utils/photo-catalog';
import { acceptsGzip } from './content-encoding';
import { galleryAddress } from './photo-page';
import { galleryResponse } from './photo-response';
import { busy, renderQueue } from './render-queue';

const pack = promisify(gzip);
const unpack = promisify(gunzip);
const longest = 300;
const patience = 15_000;
const places = 240;
const grace = 600_000;
const attachment = /^\/(?:(?:en|th|ja)\/)?api\/outline-asset(?:\.webp)?\/?$/;
const tracking = /^(?:utm_\w+|fbclid|gclid|igsh(?:id)?|mc_[ce]id|msclkid|yclid)$/;
const embedded = '?roomEmbed=1';
const feed = /^\/(en|th|ja)\/(finder\.json|room-things\/[^/]+\.json|(rss|sitemap)\.xml)$/;

type Kept = {
  until: number;
  expires: number;
  packed: Uint8Array<ArrayBuffer>;
  size: number;
  revision?: number;
  gallery?: ReturnType<typeof galleryResponse>;
  headers: [string, string][];
  failures: number;
  retry: number;
};
type Shared = Kept | 'separate' | undefined;
type Render = (address?: URL) => Promise<Response>;

const html = (response: Response) => response.headers.get('content-type')?.startsWith('text/html');

const sharedAddress = (url: URL) => {
  const gallery = galleryAddress(url);
  if (gallery) return gallery;
  const address = new URL(url);
  const extra = [...url.searchParams.keys()].filter((key) => tracking.test(key));
  extra.forEach((key) => address.searchParams.delete(key));
  if (!address.search || address.search === embedded) return address;
};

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
  { packed, headers: saved, expires, gallery }: Kept,
  request: Request,
  now: () => number,
  stale = false
) => {
  const small = acceptsGzip(request);
  const headers = new Headers(saved);
  headers.delete('Content-Length');
  headers.set('Vary', 'Accept-Encoding');
  if (small) headers.set('Content-Encoding', 'gzip');
  if (Number.isFinite(expires)) {
    const seconds = Math.max(0, Math.floor((expires - now()) / 1000));
    const rule = headers.get('CDN-Cache-Control')!;
    headers.set(
      'CDN-Cache-Control',
      rule.replace(/max-age=(\d+)/i, (_, age) => `max-age=${Math.min(seconds, Number(age))}`)
    );
  }
  if (stale) {
    headers.set('Cache-Control', 'no-store');
    headers.set('CDN-Cache-Control', 'no-store');
  }
  const selected = gallery?.answer(request, headers);
  if (selected) return selected;
  const body =
    request.method === 'HEAD' ? null : small ? packed : new Uint8Array(await unpack(packed));
  return new Response(body, { headers });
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
  const queue = renderQueue(3, places, patience);
  const feeds = renderQueue(6);
  const attachments = renderQueue(6, places, 25_000);
  let waiting = 0;
  let size = 0;

  const usable = (page: Kept) =>
    page.expires > now() &&
    (page.revision === undefined || page.revision === photoCatalogRevision());

  const drop = (path: string) => {
    size -= pages.get(path)?.size ?? 0;
    pages.delete(path);
  };

  const keep = (path: string, page: Kept) => {
    drop(path);
    if (page.size > limit) return;
    for (const [other, { until }] of pages) {
      if (until + grace <= now() || size + page.size > limit) drop(other);
    }
    pages.set(path, page);
    size += page.size;
  };

  const separate = (request: Request, render: Render) =>
    queue(request, async () => {
      const response = await render();
      if (!html(response) || !response.body) return response;
      return uncached(await response.arrayBuffer(), response);
    });

  const renderOnce = async (address: URL, request: Request, render: Render) => {
    const path = address.pathname + address.search;
    const { promise, resolve } = Promise.withResolvers<Shared>();
    const mine = { since: now(), page: promise };
    rendering.set(path, mine);
    let result: Shared;
    try {
      return await queue(request, async () => {
        const base = galleryAddress(address);
        const revision = base && photoCatalogRevision();
        const response = await render(address.href !== request.url ? address : undefined);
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
        const bytes = await response.arrayBuffer();
        const packed = new Uint8Array(await pack(bytes));
        const gallery = base && galleryResponse(base, bytes, packed);
        const deadline = Date.parse(response.headers.get('expires') ?? '');
        const page = {
          until: now() + time,
          expires: Number.isFinite(deadline) ? deadline : Infinity,
          packed,
          revision,
          gallery,
          size: packed.length + (gallery?.size ?? 0),
          headers: [...response.headers],
          failures: 0,
          retry: 0
        };
        if (current() && usable(page)) keep(path, page);
        result = page;
        return answer(page, request, now, !usable(page));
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
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.signal.aborted) return busy(request);
    if (attachment.test(pathname)) return attachments(request, render);
    if (feed.test(pathname)) return feeds(request, render);
    if (!['GET', 'HEAD'].includes(request.method)) return separate(request, render);
    const address = sharedAddress(url);
    if (!address || request.headers.has('authorization') || request.headers.has('cookie'))
      return separate(request, render);

    const path = address.pathname + address.search;
    const kept = pages.get(path);
    const ready = kept && usable(kept) ? kept : undefined;
    const pending = rendering.get(path);
    const left = pending ? pending.since + patience - now() : 0;
    if (ready && ready.until > now()) return answer(ready, request, now);
    if (ready && ready.until + grace > now()) {
      if (request.method === 'GET' && left <= 0 && ready.retry <= now())
        void renderOnce(address, request, render).catch((error) =>
          console.warn('A page could not be refreshed', error)
        );
      return answer(ready, request, now, true);
    }

    if (pending && left > 0) {
      if (waiting >= places) return busy(request);
      waiting++;
      const page = await soon(pending.page, left, request.signal).finally(() => waiting--);
      if (page === 'separate') return separate(request, render);
      if (page && usable(page)) return answer(page, request, now);
      return retry ? serve(request, render, false) : busy(request);
    }
    if (request.method === 'HEAD') return separate(request, render);
    return renderOnce(address, request, render);
  };
  return serve;
};
