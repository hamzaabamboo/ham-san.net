const CACHE = 'skill-tree-1';
const SLOW = 4000;
const PAGES = /^\/(en|ja|th)\/hobbies\/skills(\/|$)/;
const FILES = /^\/(_astro|images\/skills)\//;
/** The name changes with the content: a saved copy is always right. Any other file is asked for again after a visit. */
const LASTING = /^\/_astro\/|\.[0-9a-f]{8}\.webp$/;
const OURS = /^\/(_astro|images\/skills\/icons)\//;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const bare = (pathname) => pathname.replace(/\/$/, '');
/** One page of a hobby answers for every address below it: the app reads the address itself. */
const pageKey = (pathname) => bare(pathname.split('/').slice(0, 5).join('/'));
const mayKeep = (response) => response.ok && response.type === 'basic' && !response.redirected;

/** Keeping a copy is extra. Without room for it the answer still goes through. */
const keep = async (key, response) => {
  if (!mayKeep(response)) return false;
  try {
    await (await caches.open(CACHE)).put(key, response.clone());
    return true;
  } catch {
    return false;
  }
};
const saved = (key) => caches.match(key).catch(() => undefined);

const page = async (request, pathname) => {
  const key = pageKey(pathname);
  const copy = await saved(key);
  const fresh = fetch(request).then(async (response) => {
    if (bare(pathname) === key) await keep(key, response);
    return response;
  });
  if (!copy) return fresh;
  const late = new Promise((resolve) => setTimeout(resolve, SLOW, copy));
  return Promise.race([
    fresh.then((response) => (response.status >= 500 ? copy : response)).catch(() => copy),
    late
  ]);
};
const file = async (request, pathname) => {
  const copy = await saved(pathname);
  if (copy) return copy;
  const response = await fetch(request);
  await keep(pathname, response);
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin || request.headers.has('range'))
    return;
  if (request.mode === 'navigate' && PAGES.test(pathname))
    event.respondWith(page(request, pathname));
  else if (FILES.test(pathname)) event.respondWith(file(request, pathname));
});

const refresh = async ({ keep: loaded, pages, all }) => {
  const cache = await caches.open(CACHE);
  const known = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname));
  const files = new Set(loaded);
  const fetched = new Map();
  const named = async (response) =>
    [...(await response.clone().text()).matchAll(/\/_astro\/[\w.@~-]+\.(?:js|css|woff2)/g)].map(
      ([name]) => name
    );
  let whole = true;
  for (const path of pages) {
    const response = await fetch(path).catch(() => undefined);
    if (!response || !mayKeep(response)) {
      whole = false;
      continue;
    }
    for (const name of await named(response)) files.add(name);
    fetched.set(path, response);
  }
  const older = [...known].filter((name) => FILES.test(name) && !OURS.test(name));
  for (const name of new Set([...files, ...older])) {
    if (known.has(name) && LASTING.test(name)) continue;
    const response = await fetch(name, { cache: 'no-cache' }).catch(() => undefined);
    if ((!response || !(await keep(name, response))) && !known.has(name)) whole = false;
  }
  // The files come first: a page must never be kept without the files it asks for.
  if (!whole) return;
  for (const [path, response] of fetched) whole = (await keep(path, response)) && whole;
  if (!whole || !all) return;
  // Pages in another language stay as long as they run on the scripts of this version.
  const others = new Set();
  for (const path of known) {
    const response = PAGES.test(path) && !fetched.has(path) && (await saved(path));
    if (!response) continue;
    const names = await named(response);
    if (!names.filter((name) => name.endsWith('.js')).every((name) => files.has(name))) continue;
    others.add(path);
    names.forEach((name) => files.add(name));
  }
  // Everything of this version is here, so what belongs to an older one goes, pages included.
  for (const path of known)
    if (
      OURS.test(path)
        ? !files.has(path)
        : PAGES.test(path) && !fetched.has(path) && !others.has(path)
    )
      await cache.delete(path);
};

self.addEventListener('message', (event) => {
  if (event.data?.keep) event.waitUntil(refresh(event.data).catch(() => undefined));
});
