import { readdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const styleName = /^style\.[\w-]{8}\.css$/;

const encodingFor = (accept, brotli) => {
  let encoding = '';
  let quality = 0;
  for (const entry of accept.split(',')) {
    const match = /^(gzip|br)(?:\s*;\s*q\s*=\s*([\d.]+))?$/i.exec(entry.trim());
    if (!match) continue;
    const name = match[1].toLowerCase();
    const weight = Number(match[2] ?? 1);
    if (!(weight > 0 && weight <= 1) || (name === 'br' && !brotli)) continue;
    if (weight > quality || (weight === quality && name === 'br')) {
      encoding = name;
      quality = weight;
    }
  }
  return encoding;
};

export const assetHandler = (names, brotliNames = []) => {
  const packed = new Set(names);
  const brotli = new Set(brotliNames);
  const style = names.find((name) => styleName.test(name));
  return (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return;
    const url = request.url ?? '';
    if (!url.startsWith('/_astro/')) return;
    const path = url.split('?', 1)[0];
    let file = path.slice('/_astro/'.length).replace(/^(?:br|gzip)\//, '');
    if (!packed.has(file)) {
      if (!style || !styleName.test(file)) return;
      response.setHeader('Cache-Control', 'no-store');
      file = style;
    }
    response.setHeader('Vary', 'Accept-Encoding');
    const validator = request.headers['if-range'];
    if (validator && !validator.includes('"')) delete request.headers.range;
    const accept = request.headers['accept-encoding'] ?? '';
    const encoding = request.headers.range ? '' : encodingFor(accept, brotli.has(file));
    if (encoding) {
      response.setHeader('Content-Encoding', encoding);
      response.setHeader('Accept-Ranges', 'none');
    }
    request.url = '/_astro/' + (encoding ? encoding + '/' : '') + file + url.slice(path.length);
  };
};

const variants = (name) =>
  readdir(new URL(`./dist/client/_astro/${name}/`, import.meta.url)).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });

export const serve = async ({ warmup = true } = {}) => {
  process.env.HOST ??= '0.0.0.0';
  process.env.ASTRO_NODE_AUTOSTART = 'disabled';
  process.env.EVENTS_FILE ??= fileURLToPath(new URL('./dist/events.json', import.meta.url));
  const { startServer } = await import('./dist/server/entry.mjs');
  const [names, brotli] = await Promise.all([variants('gzip'), variants('br')]);
  const { server, done } = startServer();
  server.server.prependListener('request', assetHandler(names, brotli));
  done.catch((error) => {
    console.error(error);
    process.exit(1);
  });
  if (warmup) warm().catch((error) => console.error('Warm-up stopped', error));
};

const port = process.env.PORT ?? 4321;
const origin = `http://127.0.0.1:${port}`;
const locales = ['en', 'ja', 'th'];
const extraDetailsPerSection = 3;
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

export const warmDetails = async (first, rest, read = load) => {
  const details = new Set([...first, ...rest]);
  const bySection = new Map();
  let ready = 0;
  let deferred = 0;
  let skipped = 0;
  for (const path of details) {
    const [, , section, slug] = path.split('/', 4);
    if (!bySection.has(section)) bySection.set(section, { extra: 0, delayed: new Set() });
    const state = bySection.get(section);
    if (!first.has(path)) {
      if (state.extra >= extraDetailsPerSection) {
        deferred++;
        continue;
      }
      if (state.delayed.size >= 2) {
        skipped++;
        continue;
      }
      state.extra++;
    }
    const started = Date.now();
    const html = await read(path);
    if (html) ready++;
    if (html === null || Date.now() - started >= 2500) state.delayed.add(slug);
  }
  return { ready, total: details.size, deferred, skipped };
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
  const { ready, total, deferred, skipped } = await warmDetails(first, rest);
  if (events.length) await waitForAttendance(events[0]);
  for (const path of events) {
    if (!(await load(path))) missed++;
  }
  console.log(
    `Warmed ${ready}/${total} detail pages in ${Math.round((Date.now() - started) / 1000)} s. Deferred ${deferred} at the section limit. Skipped ${skipped} after slow or failed reads. ${missed} sections still unavailable.`
  );
};

if (import.meta.main) await serve();
