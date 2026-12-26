const port = process.env.PORT ?? 4321;
process.env.HOST ??= '0.0.0.0';
await import('./dist/server/entry.mjs');

const origin = `http://127.0.0.1:${port}`;
const locales = ['en', 'ja', 'th'];
const sections = [
  '',
  '/projects',
  '/about',
  '/contact',
  '/notes',
  '/hobbies',
  '/hobbies/photography',
  '/tags',
  '/events',
  '/namecard/default',
  '/namecard/all'
];

const load = async (path) => {
  try {
    const response = await fetch(origin + path, {
      headers: { 'User-Agent': 'HamSanNet/warmup' },
      signal: AbortSignal.timeout(8000),
      redirect: 'manual'
    });
    const html = await response.text();
    const rule = response.headers.get('cdn-cache-control') ?? '';
    if (response.status === 200 && /max-age=[1-9]/.test(rule) && !/no-store/.test(rule))
      return html;
    if (response.status >= 300 && response.status < 500) return '';
    return null;
  } catch {
    return null;
  }
};

const warm = async () => {
  const started = Date.now();
  const pages = sections.flatMap((section) => locales.map((locale) => `/${locale}${section}`));
  const first = new Set();
  const rest = new Set();
  const cold = [];
  const visit = async (path) => {
    const html = await load(path);
    if (!html) return html;
    const paths = new Set();
    for (const [, link] of html.matchAll(
      /href="(\/(?:en|ja|th)\/(?:projects|notes|hobbies|tags)\/[^"#?]+)"/g
    )) {
      if (link.slice(0, 4) !== path.slice(0, 4) || pages.includes(link)) continue;
      paths.add(link);
      if (paths.size <= 3) first.add(link);
      else if (link.startsWith('/en/')) rest.add(link);
    }
    return html;
  };
  let missed = 0;
  for (const path of pages) {
    const html = await visit(path);
    if (html === null) cold.push(path);
    else if (!html) missed++;
  }
  for (const path of cold) {
    if (!(await visit(path))) missed++;
  }
  const details = new Set([...first, ...rest]);
  let ready = 0;
  for (const path of details) {
    if (await load(path)) ready++;
  }
  console.log(
    `Warmed ${ready}/${details.size} detail pages in ${Math.round((Date.now() - started) / 1000)} s. ${missed} sections still unavailable.`
  );
};

warm().catch((error) => console.error('Warm-up stopped', error));
