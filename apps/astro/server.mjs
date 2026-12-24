const port = process.env.PORT ?? 4321;
process.env.HOST ??= '0.0.0.0';
await import('./dist/server/entry.mjs');

const origin = `http://127.0.0.1:${port}`;
const locales = ['en', 'ja', 'th'];
const sections = [
  '',
  '/projects',
  '/notes',
  '/hobbies',
  '/hobbies/photography',
  '/events',
  '/about',
  '/tags'
];

const load = async (path, tries = 4) => {
  for (let attempt = 1; attempt <= tries; attempt++) {
    const page = await fetch(origin + path)
      .then(async (response) => ({
        html: await response.text(),
        ready: response.status < 500 && response.headers.get('cdn-cache-control') !== 'no-store'
      }))
      .catch(() => undefined);
    if (page?.ready) return page.html;
    if (attempt < tries) await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
  }
  return '';
};

const warm = async () => {
  const started = Date.now();
  const details = new Set();
  for (const section of sections) {
    for (const locale of locales) {
      const html = await load(`/${locale}${section}`);
      if (locale !== 'en') continue;
      for (const [, path] of html.matchAll(
        /href="(\/en\/(?:projects|notes|hobbies|tags)\/[^"#?]+)"/g
      ))
        details.add(path);
    }
  }
  for (const path of details) await load(path, 1);
  console.log(
    `Warmed ${details.size} detail pages in ${Math.round((Date.now() - started) / 1000)} s`
  );
};

warm().catch((error) => console.error('Warm-up stopped', error));
