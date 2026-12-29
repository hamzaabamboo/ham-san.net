import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { once } from 'node:events';

const { webkit, chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const output = resolve('qa-results');
await mkdir(output, { recursive: true });
const clock = resolve(output, 'clock');
const rows = Array.from({ length: 540 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 5, 1 - index)).toISOString().slice(0, 10);
  return `<li><div class="date"><p>${date}</p></div><div class="event"><h4><a href="/events/${100000 + index}">Example concert ${index}</a></h4><div class="place"><a href="/places/1">Example hall</a></div><div class="actor"><ul><li><a href="/actors/1">Example artist</a></li></ul></div></div></li>`;
});
const list = (items) => `<div class="gb_event_list"><ul>${items.join('')}</ul></div>`;
const complete = list(rows);
const brokenA = list([...rows.slice(3), ...rows.slice(100, 103)]);
const brokenB = list([
  ...rows.filter((_, index) => ![0, 3].includes(index)),
  ...rows.slice(200, 202)
]);
let answers = [];
let requests = [];
const fixture = createServer((request, response) => {
  response.setHeader('content-type', 'text/html; charset=utf-8');
  if (request.url.includes('/events?')) {
    requests.push({ path: request.url, at: performance.now() });
    return response.end(answers.length > 1 ? answers.shift() : answers[0]);
  }
  response.end(
    '<div class="gb_users_side_profile"><div class="name1">Example</div><div class="name2">Example attendee</div></div><div class="gb_score_table"><span class="number"><a>0</a></span><span class="number"><a>0</a></span><span class="number"><a>540</a></span></div>'
  );
});
await new Promise((done) => fixture.listen(0, '127.0.0.1', done));
const upstream = `http://127.0.0.1:${fixture.address().port}`;
const portProbe = createServer();
await new Promise((done) => portProbe.listen(0, '127.0.0.1', done));
const port = portProbe.address().port;
await new Promise((done) => portProbe.close(done));
const base = `http://127.0.0.1:${port}`;
const results = {
  at: new Date().toISOString(),
  transport: 'Synthetic calendar pages over local HTTP; actual compiled Astro SSR',
  cases: []
};
let server;
let browser;
const stop = async () => {
  if (!server) return;
  const child = server;
  server = undefined;
  if (child.exitCode !== null || child.signalCode !== null) return;
  const done = once(child, 'exit');
  const limit = setTimeout(() => child.kill('SIGKILL'), 3000);
  child.kill('SIGTERM');
  try {
    await done;
  } finally {
    clearTimeout(limit);
  }
};
const start = async (phase) => {
  let log = '';
  server = spawn(
    process.execPath,
    [
      '--import',
      resolve('tools/qa/eventernote-transport.mjs'),
      resolve(`qa-runtime/${phase}/server/entry.mjs`)
    ],
    {
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        HOST: '127.0.0.1',
        PORT: String(port),
        DO_NOT_TRACK: '1',
        QA_UPSTREAM: upstream,
        QA_CLOCK_FILE: clock
      },
      stdio: ['ignore', 'pipe', 'pipe']
    }
  );
  server.stdout.on('data', (chunk) => {
    log += chunk;
  });
  server.stderr.on('data', (chunk) => {
    log += chunk;
  });
  await until(async () => {
    try {
      return (await fetch(base + '/favicon.ico')).status < 500;
    } catch {
      return false;
    }
  });
  return () => log;
};
const until = async (check) => {
  const limit = performance.now() + 30000;
  while (performance.now() < limit) {
    if (await check()) return;
    await new Promise((done) => setTimeout(done, 250));
  }
  throw new Error('Runtime state did not settle within 30 seconds');
};
const reportReady = async (total) => {
  await until(async () => {
    const response = await fetch(base + '/en/events/report');
    const html = await response.text();
    return response.status === 200 && html.includes(`>${total}</strong>`);
  });
};
try {
  for (const phase of ['before', 'after']) {
    answers = phase === 'before' ? [brokenA] : [brokenA, brokenB, complete];
    requests = [];
    let now = Date.parse('2026-12-29T12:00:00+09:00');
    await writeFile(clock, String(now));
    const log = await start(phase);
    await reportReady(540);
    const item = { phase, initialReads: [...requests], views: [] };
    results.cases.push(item);
    assert.equal(requests.length, phase === 'before' ? 1 : 3);
    if (phase === 'after') {
      assert.ok(requests[1].at - requests[0].at >= 950);
      assert.ok(requests[2].at - requests[1].at >= 950);
    }
    for (const engine of ['WebKit', 'Chromium']) {
      browser =
        engine === 'WebKit'
          ? await webkit.launch({ headless: true })
          : await chromium.launch({
              headless: true,
              args: ['--mute-audio', '--use-mock-keychain', '--password-store=basic']
            });
      for (const lang of ['en', 'ja', 'th']) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
        await context.route('**/*', (route) =>
          new URL(route.request().url()).origin === base ? route.continue() : route.abort()
        );
        const page = await context.newPage();
        const response = await page.goto(`${base}/${lang}/events`);
        assert.equal(response.status(), 200);
        assert.equal(await page.locator('.event-lead-total strong').innerText(), '540');
        const newest = await page
          .locator('a[href="https://www.eventernote.com/events/100000"]')
          .count();
        assert.equal(newest > 0, phase === 'after');
        await page.screenshot({
          path: resolve(output, `${phase}-${engine}-${lang}.png`),
          fullPage: true
        });
        item.views.push({ engine, lang, newestPresent: newest > 0, total: 540 });
        await context.close();
      }
      await browser.close();
      browser = undefined;
    }
    if (phase === 'after') {
      answers = [brokenA, brokenB, brokenA];
      now += 86400000;
      await writeFile(clock, String(now));
      await fetch(base + '/en/events/report');
      await until(() => requests.length === 6);
      await new Promise((done) => setTimeout(done, 500));
      await reportReady(540);
      item.retainedAfterIncomplete = true;
      answers = [list(rows.slice(1))];
      now += 86400000;
      await writeFile(clock, String(now));
      await reportReady(539);
      item.removalAccepted = true;
      assert.equal(requests.length, 7);
    }
    item.serverLog = log();
    item.pass = true;
    await stop();
  }
} finally {
  await browser?.close();
  await stop();
  fixture.close();
  await writeFile(
    resolve(output, 'eventernote-runtime.json'),
    JSON.stringify(results, null, 2) + '\n'
  );
}
assert.equal(results.cases.length, 2);
assert.ok(results.cases.every((item) => item.pass));
