import { setTimeout as delay } from 'node:timers/promises';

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

const reportStatus = async (path, deadline) => {
  try {
    const response = await fetch(origin + path + '/report', {
      headers: { 'User-Agent': 'HamSanNet/warmup', 'X-Event-Report': 'attendance' },
      signal: AbortSignal.any([deadline, AbortSignal.timeout(3000)]),
      redirect: 'manual'
    });
    await response.body?.cancel();
    return response.status;
  } catch {
    return 503;
  }
};

const waitForAttendance = async (path) => {
  const deadline = AbortSignal.timeout(55_000);
  let failures = 0;
  for (const ms of [1000, 2000, 4000, 8000, 12000, 12000, 12000]) {
    const status = await reportStatus(path, deadline);
    if (status === 202) failures = 0;
    else if (status < 500 || ++failures >= 2) return;
    await delay(ms, undefined, { signal: deadline }).catch(() => {});
    if (deadline.aborted) return;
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
  const events = cold.filter((path) => path.endsWith('/events'));
  for (const path of cold) {
    if (!events.includes(path) && !(await visit(path))) missed++;
  }
  const details = new Set([...first, ...rest]);
  let ready = 0;
  for (const path of details) {
    if (await load(path)) ready++;
  }
  if (events.length) await waitForAttendance(events[0]);
  for (const path of events) {
    if (!(await load(path))) missed++;
  }
  console.log(
    `Warmed ${ready}/${details.size} detail pages in ${Math.round((Date.now() - started) / 1000)} s. ${missed} sections still unavailable.`
  );
};

warm().catch((error) => console.error('Warm-up stopped', error));
