import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { acceptsGzip } from './content-encoding';
import { preparePhotoPage } from './photo-page';
import type { Selection } from './photo-selection';
import { renderQueue } from './render-queue';

const pack = promisify(gzip);
const unpack = promisify(gunzip);
const queue = renderQueue();
const budget = 256 * 1024;
const allowed = new Set(['person', 'event', 'tag', 'roomEmbed']);

type Packed = Uint8Array<ArrayBuffer>;
type Result = { body: Packed; html: string };

export const galleryResponse = (base: URL, bytes: ArrayBuffer, original: Packed) => {
  const { select, render } = preparePhotoPage(new TextDecoder().decode(bytes));
  const recent = new Map<string, Packed>();
  const pending = new Map<string, Promise<Result>>();
  let size = 0;

  const save = (key: string, body: Packed) => {
    if (recent.has(key) || body.length > budget) return;
    for (const [other, data] of recent) {
      if (size + body.length <= budget) break;
      recent.delete(other);
      size -= data.length;
    }
    recent.set(key, body);
    size += body.length;
  };

  const fill = async (view: Selection) => render((await unpack(original)).toString('utf8'), view);

  const compress = async (view: Selection, key?: string) => {
    try {
      const html = await fill(view);
      const body = new Uint8Array(await pack(html, { level: 1 }));
      if (key) save(key, body);
      return { body, html };
    } finally {
      if (key) pending.delete(key);
    }
  };

  const answer = (request: Request, headers: Headers) => {
    const url = new URL(request.url);
    if (url.search === base.search) return;
    const key = url.search;
    const share = key.length <= 1024 && [...url.searchParams.keys()].every((k) => allowed.has(k));
    if (!share) {
      headers.set('Cache-Control', 'no-store');
      headers.set('CDN-Cache-Control', 'no-store');
    }
    const packed = acceptsGzip(request);
    const cached = share && recent.get(key);
    if (cached && (packed || request.method === 'HEAD'))
      return new Response(request.method === 'HEAD' ? null : cached, { headers });
    return queue(request, async () => {
      const ready = share && recent.get(key);
      if (ready) {
        if (request.method === 'HEAD') return new Response(null, { headers });
        return new Response(packed ? ready : new Uint8Array(await unpack(ready)), { headers });
      }
      const send = ({ body, html }: Result) => new Response(packed ? body : html, { headers });
      const progress = share && pending.get(key);
      if (progress)
        return request.method === 'HEAD' ? new Response(null, { headers }) : send(await progress);
      const view = select(url);
      if (view.redirect) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: view.redirect,
            'Cache-Control': 'no-store',
            'CDN-Cache-Control': 'no-store'
          }
        });
      }
      if (request.method === 'HEAD') return new Response(null, { headers });
      if (!packed && !share) return new Response(await fill(view), { headers });
      const result = compress(view, share ? key : undefined);
      if (share) pending.set(key, result);
      return send(await result);
    });
  };
  return { answer, size: bytes.byteLength + budget };
};
