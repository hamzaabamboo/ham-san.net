import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';

const pack = promisify(gzip);
const unpack = promisify(gunzip);
const longest = 300;

type Kept = { until: number; packed: Uint8Array<ArrayBuffer>; headers: [string, string][] };

const lifetime = (response: Response) => {
  const html = response.headers.get('content-type')?.startsWith('text/html');
  const rule = response.headers.get('cdn-cache-control') ?? '';
  if (response.status !== 200 || !html || rule.includes('no-store')) return 0;
  return Math.min(Number(/max-age=(\d+)/.exec(rule)?.[1] ?? 0), longest) * 1000;
};

const answer = async ({ packed, headers }: Kept, request: Request) => {
  const small = /\bgzip\b/.test(request.headers.get('accept-encoding') ?? '');
  const response = new Response(small ? packed : new Uint8Array(await unpack(packed)), { headers });
  response.headers.set('Vary', 'Accept-Encoding');
  if (small) response.headers.set('Content-Encoding', 'gzip');
  return response;
};

export const pageMemory = (limit = 8 * 2 ** 20, now = Date.now) => {
  const pages = new Map<string, Kept>();
  const rendering = new Map<string, Promise<Kept | undefined>>();
  let size = 0;

  const drop = (path: string) => {
    size -= pages.get(path)?.packed.length ?? 0;
    pages.delete(path);
  };

  const keep = (path: string, page: Kept) => {
    drop(path);
    for (const [other, { until }] of pages) {
      if (until <= now() || size + page.packed.length > limit) drop(other);
    }
    if (page.packed.length > limit) return;
    pages.set(path, page);
    size += page.packed.length;
  };

  return async (request: Request, render: () => Promise<Response>) => {
    const { pathname, search } = new URL(request.url);
    if (request.method !== 'GET' || search) return render();

    const ready = pages.get(pathname);
    if (ready && ready.until > now()) return answer(ready, request);

    const pending = rendering.get(pathname);
    if (pending) {
      const page = await pending;
      return page ? answer(page, request) : render();
    }

    let settle: (page?: Kept) => void = () => {};
    rendering.set(pathname, new Promise((resolve) => (settle = resolve)));
    try {
      const response = await render();
      const time = lifetime(response);
      if (!time) return response;
      const packed = new Uint8Array(await pack(await response.arrayBuffer()));
      const page = { until: now() + time, packed, headers: [...response.headers] };
      keep(pathname, page);
      settle(page);
      return answer(page, request);
    } finally {
      settle();
      rendering.delete(pathname);
    }
  };
};
