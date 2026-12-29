import { expect, test } from 'bun:test';
const code = await Bun.file(new URL('../public/skills-sw.js', import.meta.url)).text();
type Reply = { ok?: boolean; text?: string; fail?: boolean };
const world = (net: Record<string, Reply>, start: Record<string, string> = {}, full = false) => {
  const kept = new Map(Object.entries(start));
  const on: Record<string, (event: any) => void> = {};
  const answer = (text: string, ok = true) => {
    const make = (): any => ({
      ok,
      status: ok ? 200 : 502,
      type: 'basic',
      redirected: false,
      text: async () => text,
      clone: make
    });
    return make();
  };
  const cache = {
    put: async (key: string, r: any) => {
      if (full) throw new Error('QuotaExceededError');
      kept.set(key, await r.text());
    },
    keys: async () => [...kept.keys()].map((k) => ({ url: 'https://x' + k })),
    delete: async (k: string) => kept.delete(k)
  };
  const caches = {
    open: async () => cache,
    match: async (k: string) => (kept.has(k) ? answer(kept.get(k)!) : undefined)
  };
  const fetch = async (what: any) => {
    const path = new URL(typeof what === 'string' ? what : what.url, 'https://x').pathname;
    const r = net[path];
    if (!r || r.fail) throw new Error('offline');
    return answer(r.text ?? path, r.ok ?? true);
  };
  const self = {
    addEventListener: (name: string, f: any) => {
      on[name] = f;
    },
    skipWaiting() {},
    clients: { claim() {} },
    location: { origin: 'https://x' }
  };
  new Function('self', 'caches', 'fetch', code)(self, caches, fetch);
  const get = async (path: string, mode = 'navigate') => {
    let out: any;
    on.fetch({
      request: { url: 'https://x' + path, method: 'GET', mode, headers: new Headers() },
      respondWith: (p: any) => {
        out = p;
      }
    });
    return out === undefined ? 'not mine' : (await out).text();
  };
  const tell = async (data: any) => {
    let p: any;
    on.message({
      data,
      waitUntil: (x: any) => {
        p = x;
      }
    });
    await p;
  };
  return { kept, get, tell };
};
const base = '/en/hobbies/skills';
const page = (n: string) => `<script src="/_astro/${n}.js">`;
test('a full store does not break pages or files', async () => {
  const w = world({ [base]: { text: 'home' }, '/_astro/a.js': { text: 'a' } }, {}, true);
  expect(await w.get(base)).toBe('home');
  expect(await w.get('/_astro/a.js', 'cors')).toBe('a');
});
test('a refresh that fails half way deletes nothing', async () => {
  const old = { [base]: page('old'), '/_astro/old.js': 'old' };
  const w = world({ [base]: { text: page('new') }, '/_astro/new.js': { fail: true } }, old);
  await w.tell({ keep: [], pages: [base], all: true });
  expect(Object.fromEntries(w.kept)).toEqual(old);
});
test('a whole refresh takes the old version away, other languages included', async () => {
  const w = world(
    { [base]: { text: page('new') }, '/_astro/new.js': { text: 'new' } },
    { [base]: page('old'), '/_astro/old.js': 'old', '/ja/hobbies/skills': page('old') }
  );
  await w.tell({ keep: [], pages: [base], all: true });
  expect([...w.kept.keys()].sort()).toEqual(['/_astro/new.js', base]);
});
test('only the skill pages, with and without the slash', async () => {
  const w = world({
    [base]: { text: 'home' },
    [base + '/']: { text: 'home' },
    '/en/projects': { text: 'p' }
  });
  expect(await w.get('/en/projects')).toBe('not mine');
  expect(await w.get('/en/hobbies')).toBe('not mine');
  expect(await w.get(base)).toBe('home');
  expect([...w.kept.keys()]).toEqual([base]);
  expect(await w.get(base + '/')).toBe('home');
});
test('a trick opens from the page of its hobby', async () => {
  const w = world({}, { [base + '/kendama']: 'kendama' });
  expect(await w.get(base + '/kendama/spike')).toBe('kendama');
});
const icons = '/images/skills/icons/';
test('a changed sheet of pictures comes under a new name and the old one goes', async () => {
  const w = world(
    {
      [base]: { text: page('new') },
      '/_astro/new.js': { text: 'new' },
      [icons + 'darts.22222222.webp']: { text: 'new sheet' }
    },
    {
      [base]: page('old'),
      '/_astro/old.js': 'old',
      [icons + 'darts.11111111.webp']: 'old sheet',
      [icons + 'piano.webp']: 'from before the names changed'
    }
  );
  await w.tell({ keep: [icons + 'darts.22222222.webp'], pages: [base], all: true });
  expect([...w.kept.keys()].filter((name) => name.startsWith(icons))).toEqual([
    icons + 'darts.22222222.webp'
  ]);
});
test('a file whose name stays is asked for again, and kept when there is no connection', async () => {
  const [grain, ball] = [icons + 'grain.png', '/images/skills/juggling/ball0.webp'];
  const w = world(
    { [base]: { text: 'home' }, [grain]: { text: 'new grain' }, [ball]: { fail: true } },
    { [grain]: 'old grain', [ball]: 'ball' }
  );
  await w.tell({ keep: [grain], pages: [base], all: true });
  expect([w.kept.get(grain), w.kept.get(ball), w.kept.has(base)]).toEqual([
    'new grain',
    'ball',
    true
  ]);
});
test('a sheet that is already here is not loaded twice', async () => {
  const sheet = icons + 'darts.22222222.webp';
  const w = world(
    { [base]: { text: 'home' }, [sheet]: { text: 'loaded again' } },
    { [sheet]: 'here' }
  );
  await w.tell({ keep: [sheet], pages: [base], all: true });
  expect(w.kept.get(sheet)).toBe('here');
});
test('the name of every sheet fits what is in it', async () => {
  const root = new URL('../', import.meta.url).pathname;
  const at = (await Bun.file(root + 'public/images/skills/icons/grain.png').exists())
    ? ['public/images/skills/icons/', 'src/skills/icon/sheets.json']
    : ['public/icons/', 'src/icon/sheets.json'];
  const sheets = Object.values(
    (await Bun.file(root + at[1]).json()) as Record<string, { file: string }>
  );
  expect(sheets.length).toBe(13);
  for (const { file } of sheets)
    expect(file.split('.')[1]).toBe(
      new Bun.CryptoHasher('sha256')
        .update(await Bun.file(root + at[0] + file).arrayBuffer())
        .digest('hex')
        .slice(0, 8)
    );
});
test('a second language keeps the first one as long as both are of this version', async () => {
  const ja = '/ja/hobbies/skills';
  const w = world(
    { [base]: { text: page('now') }, '/_astro/now.js': { text: 'now' } },
    {
      [ja]: page('now') + '<link href="/_astro/ja.css">',
      [ja + '/kendama']: page('old'),
      '/_astro/now.js': 'now',
      '/_astro/ja.css': 'ja',
      '/_astro/old.js': 'old'
    }
  );
  await w.tell({ keep: [], pages: [base], all: true });
  expect([...w.kept.keys()].sort()).toEqual(['/_astro/ja.css', '/_astro/now.js', base, ja]);
});
test('a server in trouble: the saved page, or its own answer when nothing is saved', async () => {
  const net = { [base]: { ok: false, text: 'bad gateway' } };
  expect(await world(net, { [base]: 'saved' }).get(base)).toBe('saved');
  expect(await world(net).get(base)).toBe('bad gateway');
});
