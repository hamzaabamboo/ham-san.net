import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';

const pack = promisify(gzip);
const unpack = promisify(gunzip);
const longest = 300;
const patience = 15_000;
const grace = 600_000;

type Kept = { until: number; packed: Uint8Array<ArrayBuffer>; headers: [string, string][] };

const lifetime = (response: Response) => {
  const html = response.headers.get('content-type')?.startsWith('text/html');
  const rule = response.headers.get('cdn-cache-control') ?? '';
  const personal = response.headers.has('set-cookie');
  if (response.status !== 200 || !html || personal || rule.includes('no-store')) return 0;
  return Math.min(Number(/max-age=(\d+)/.exec(rule)?.[1] ?? 0), longest) * 1000;
};

const answer = async ({ packed, headers }: Kept, request: Request) => {
  const small = /\bgzip\b/.test(request.headers.get('accept-encoding') ?? '');
  const body = small ? packed : new Uint8Array(await unpack(packed));
  const response = new Response(request.method === 'HEAD' ? null : body, { headers });
  response.headers.delete('Content-Length');
  response.headers.set('Vary', 'Accept-Encoding');
  if (small) response.headers.set('Content-Encoding', 'gzip');
  return response;
};

const soon = <T>(promise: Promise<T>, time: number) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const over = new Promise<undefined>((done) => (timer = setTimeout(() => done(undefined), time)));
  return Promise.race([promise, over]).finally(() => clearTimeout(timer));
};

export const pageMemory = (limit = 8 * 2 ** 20, now = Date.now) => {
  const pages = new Map<string, Kept>();
  const rendering = new Map<string, { since: number; page: Promise<Kept | undefined> }>();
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

  const renderOnce = async (path: string, render: () => Promise<Response>) => {
    let settle: (page?: Kept) => void = () => {};
    const mine = { since: now(), page: new Promise<Kept | undefined>((done) => (settle = done)) };
    rendering.set(path, mine);
    try {
      const response = await render();
      const time = lifetime(response);
      if (response.status === 404) drop(path);
      if (!time) return { response };
      const packed = new Uint8Array(await pack(await response.arrayBuffer()));
      const page = { until: now() + time, packed, headers: [...response.headers] };
      keep(path, page);
      settle(page);
      return { page };
    } finally {
      settle();
      if (rendering.get(path) === mine) rendering.delete(path);
    }
  };

  return async (request: Request, render: () => Promise<Response>) => {
    const { pathname, search } = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method) || search) return render();

    const ready = pages.get(pathname);
    const pending = rendering.get(pathname);
    const left = pending ? pending.since + patience - now() : 0;
    if (ready && ready.until > now()) return answer(ready, request);
    if (request.method === 'HEAD') return render();
    if (ready && ready.until + grace > now()) {
      if (left <= 0)
        void renderOnce(pathname, render).catch((error) =>
          console.warn('A page could not be refreshed', error)
        );
      return answer(ready, request);
    }

    if (pending && left > 0) {
      const page = await soon(pending.page, left);
      return page ? answer(page, request) : render();
    }
    const { page, response } = await renderOnce(pathname, render);
    return page ? answer(page, request) : response!;
  };
};
