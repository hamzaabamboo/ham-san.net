import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { slow: { type: 'string', default: '3000' } }
});
const base = (positionals[0] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const slow = Number(values.slow);
const locales = ['en', 'ja', 'th'];
const failures = [];
const times = [];

const ask = async (path, redirect = 'manual') => {
  const started = performance.now();
  const response = await fetch(base + path, { redirect, signal: AbortSignal.timeout(45000) });
  const body = await response.text();
  const time = Math.round(performance.now() - started);
  times.push([time, path]);
  if (time > slow) failures.push(`${path} took ${time} ms`);
  return { status: response.status, to: response.headers.get('location') ?? '', body };
};
const check = (path, fine, what) => {
  if (!fine) failures.push(`${path}: ${what}`);
};

const page = async (path, locale, status = 200) => {
  const answer = await ask(path);
  check(path, answer.status === status, `status ${answer.status}, expected ${status}`);
  if (answer.status !== status) return '';
  check(path, answer.body.includes(`<html lang="${locale}"`), 'wrong page language');
  check(path, /<h1[\s>]/.test(answer.body), 'no heading');
  check(path, answer.body.includes('</html>'), 'page is cut off');
  check(path, answer.body.includes('rel="canonical" href="https://ham-san.net/'), 'wrong address');
  return answer.body;
};
const data = async (path, enough) => {
  const { status, body } = await ask(path);
  let found;
  try {
    found = JSON.parse(body);
  } catch {
    return check(path, false, `status ${status}, not JSON`);
  }
  check(path, status === 200 && enough(found), `status ${status}, nothing in it`);
};
const moved = async (path, status, to) => {
  const answer = await ask(path);
  const target = new URL(answer.to || '/', base);
  const where = target.pathname + target.search + target.hash;
  check(path, answer.status === status && where === to, `${answer.status} to ${where}`);
};
const oneOf = (html, pattern) => html.match(pattern)?.[1];

for (const locale of locales) {
  const root = `/${locale}`;
  const lists = {};
  for (const name of ['', 'projects', 'notes', 'hobbies', 'hobbies/photography', 'events'])
    lists[name] = await page(`${root}${name && `/${name}`}`, locale);
  for (const name of ['about', 'contact', 'tags', 'namecard/default', 'namecard/all'])
    await page(`${root}/${name}`, locale);
  await page(`${root}/no-such-page`, locale, 404);
  const details = [
    oneOf(lists.projects, new RegExp(`href="(${root}/projects/[a-z0-9-]+)"`)),
    oneOf(lists.notes, new RegExp(`href="(${root}/notes/[^"#?]{8,})"`)),
    oneOf(lists.hobbies, new RegExp(`href="(${root}/hobbies/[0-9a-f-]{36})"`))
  ];
  for (const [i, path] of details.entries()) {
    const list = ['projects', 'notes', 'hobbies'][i];
    check(`${root}/${list}`, path, 'links to no entry');
    if (path) await page(path, locale);
  }
  await data(`${root}/finder.json`, (hits) => hits.length > 100);
  await data(`${root}/room-things/projects.json`, (list) => list.length > 50);
  await data(`${root}/room-things/photos.json`, (list) => list.length > 50);
  await data(`${root}/room-things/events.json`, (events) => JSON.stringify(events).length > 2000);
  await data(`${root}/room-things/shelf.json`, ({ notes, jobs }) => notes.length && jobs.length);
  await data(`${root}/room-things/now.json`, ({ tiles }) => tiles.length > 1);
  await moved(`${root}/photos?tag=a`, 301, `${root}/hobbies/photography?tag=a`);
  await moved(`${root}/room`, 302, `${root}#room`);
}
for (const path of ['/robots.txt', '/en/sitemap.xml', '/en/rss.xml'])
  check(path, (await ask(path, 'follow')).status === 200, 'does not answer');

times.sort(([a], [b]) => b - a);
const middle = times[times.length >> 1][0];
console.log(
  `${times.length} addresses, usually ${middle} ms, slowest ${times[0][0]} ms (${times[0][1]})`
);
console.log(failures.length ? `FAILED ${failures.length}\n${failures.join('\n')}` : 'all fine');
process.exit(Number(failures.length > 0));
