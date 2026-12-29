import { createServer } from 'node:http';
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { basename, extname, join } from 'node:path';
import { webkit } from 'playwright';
import { launch } from './browser.mjs';

const here = new URL('.', import.meta.url).pathname;
const version = process.argv[2] ?? '21';
const out = join('pages', version);
const parts = new Set((process.env.PARTS ?? 'look,colour,keys,modes,weight,slow').split(','));
const only = process.env.ONLY?.split(',');
const report = [];
const say = (...words) => { const line = words.join(' '); report.push(line); console.log(line); };

const kinds = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.jpg': 'image/jpeg' };
let scriptDelay = 0, autofocus = true;
const posts = [];
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
  if (request.method === 'POST') {
    let body = '';
    request.on('data', (d) => (body += d));
    request.on('end', () => { posts.push(body); response.end('ok'); });
    return;
  }
  const ours = path.startsWith('/theme/') ? join(here, 'theme/ham/login/resources', path.slice(7)) : join(here, out, path);
  const file = extname(ours) === '.js' && !existsSync(ours) ? join(here, 'pages/js', basename(ours)) : ours;
  if (path.startsWith('/none/') || /\/(webauthn|passkeys|base64url)[^/]*\.js$/.test(path)) { response.setHeader('content-type', 'text/javascript'); response.end(/webauthn|passkeys/.test(path) ? 'export const authenticateByWebAuthn = () => {}, registerByWebAuthn = () => {}, initAuthenticate = () => {};' : ''); return; }
  if (!existsSync(file) || !extname(file)) { response.statusCode = 404; response.end(); return; }
  let body = readFileSync(file);
  if (!autofocus && extname(file) === '.html') body = Buffer.from(body.toString().replace(/\sautofocus(="[^"]*")?(?=[\s/>])/g, ''));
  const kind = kinds[extname(file)];
  const send = () => {
    response.setHeader('content-type', kind);
    if (/text|svg/.test(kind)) { body = gzipSync(body); response.setHeader('content-encoding', 'gzip'); }
    response.end(body);
  };
  if (scriptDelay && extname(file) === '.js') setTimeout(send, scriptDelay); else send();
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const site = `http://127.0.0.1:${server.address().port}`;
const all = readdirSync(join(here, out, 'en')).map((f) => f.replace('.html', '')).filter((n) => !only || only.includes(n));
const shots = join(here, `results-pages-${version}`);
mkdirSync(shots, { recursive: true });

const browser = await launch();
const open = async (options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...options });
  const page = await context.newPage();
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && say('CONSOLE', page.url().slice(site.length), m.text()));
  page.on('pageerror', (e) => say('PAGEERROR', page.url().slice(site.length), e.message));
  return page;
};
const visit = async (page, lang, name) => { await page.goto(`${site}/${lang}/${name}.html`); await page.evaluate(() => document.fonts.ready); };

if (parts.has('look')) {
  let seen = 0;
  for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [412, 915], [320, 640]]) {
    const page = await open({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500 });
    for (const lang of ['en', 'ja']) for (const name of all) {
      await visit(page, lang, name);
      const wrong = await page.evaluate(() => {
        const found = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) found.push(`page ${root.scrollWidth} wide`);
        const papers = [...document.querySelectorAll('.login-pf-header, #kc-content')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        for (const element of document.querySelectorAll('.card-pf *')) {
          if (element.closest('.sr-only, #kc-locale, script, .pf-c-alert__icon') || element.matches('br, script')) continue;
          const box = element.getBoundingClientRect();
          if (!box.width || !box.height || getComputedStyle(element).opacity === '0') continue;
          if (!papers.some((r) => box.left >= r.left - 3 && box.right <= r.right + 3 && box.top >= r.top - 3 && box.bottom <= r.bottom + 3)) found.push(`outside: ${element.tagName}#${element.id}.${element.className}`);
          if (element.scrollWidth > element.clientWidth + 1 && element.clientWidth && !/INPUT/.test(element.tagName) && getComputedStyle(element).display !== 'inline') found.push(`cut: ${element.tagName}#${element.id} ${element.scrollWidth}>${element.clientWidth}`);
        }
        for (const element of document.querySelectorAll('a[href], button, input:not([type=hidden]), .select-auth-box-parent[onclick], label.pf-c-tile')) {
          const box = (/checkbox|radio/.test(element.type) ? element.closest('label, .pf-c-check, .pf-c-radio') ?? element : element).getBoundingClientRect();
          if (!box.width || !box.height || getComputedStyle(element).opacity === '0') continue;
          if (box.height < 43.5 && getComputedStyle(element).display !== 'inline') found.push(`small: ${element.tagName}#${element.id} ${Math.round(box.width)}x${Math.round(box.height)}`);
        }
        return [...new Set(found)];
      });
      if (wrong.length) say(`LOOK ${width} ${lang}/${name}:`, wrong.join(' | '));
      if ([1440, 412].includes(width) || (width === 320 && lang === 'en') || (width === 768 && name === 'signin')) await page.screenshot({ path: join(shots, `${lang}-${name}-${width}.png`), fullPage: true });
      seen++;
    }
    await page.context().close();
  }
  say(`look: ${seen} views checked`);
}

if (parts.has('colour')) {
  let texts = 0, lowest = [99];
  for (const width of [1440, 412]) {
    const page = await open({ viewport: { width, height: 900 } });
    for (const lang of ['en', 'ja']) for (const name of all) {
      await visit(page, lang, name);
      const spots = await page.evaluate(() => {
        const found = [];
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const add = (element, range) => {
          const style = getComputedStyle(element);
          if (style.opacity === '0' || style.visibility === 'hidden') return;
          for (const box of range.getClientRects()) if (box.width > 2 && box.height > 2) found.push({ colour: style.color, size: parseFloat(style.fontSize), weight: +style.fontWeight, x: box.x + scrollX, y: box.y + scrollY, w: box.width, h: box.height, text: (range.toString?.() || element.value || '').trim().slice(0, 30) });
        };
        while (walk.nextNode()) {
          const node = walk.currentNode;
          if (!node.data.trim() || node.parentElement.closest('script, style, .sr-only')) continue;
          const range = document.createRange(); range.selectNodeContents(node); add(node.parentElement, range);
        }
        for (const field of document.querySelectorAll('input:not([type=hidden], [type=checkbox], [type=radio]), select, textarea')) add(field, { getClientRects: () => [field.getBoundingClientRect()], toString: () => field.value });
        return found;
      });
      await page.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important;caret-color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}' });
      const picture = (await page.screenshot({ fullPage: true })).toString('base64');
      const results = await page.evaluate(async ({ picture, spots }) => {
        const image = new Image(); image.src = 'data:image/png;base64,' + picture; await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height); const pen = canvas.getContext('2d', { willReadFrequently: true }); pen.drawImage(image, 0, 0);
        const light = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        return spots.map((spot) => {
          const colour = light(spot.colour.match(/[\d.]+/g).slice(0, 3).map(Number));
          const inset = spot.h > 40 ? 8 : 1;
          const { data } = pen.getImageData(spot.x + inset, spot.y + inset, Math.max(1, spot.w - 2 * inset), Math.max(1, spot.h - 2 * inset));
          const levels = [];
          for (let i = 0; i < data.length; i += 4) levels.push(light([data[i], data[i + 1], data[i + 2]]));
          levels.sort((a, b) => a - b);
          const ends = [levels[Math.floor(levels.length * 0.02)], levels[Math.floor(levels.length * 0.98)]];
          return { ...spot, ratio: Math.min(...ends.map((l) => (Math.max(l, colour) + 0.05) / (Math.min(l, colour) + 0.05))) };
        });
      }, { picture, spots });
      for (const spot of results) {
        texts++;
        if (spot.ratio < lowest[0]) lowest = [spot.ratio, `${lang}/${name}`, spot.text];
        if (spot.ratio < 4.5) say(`COLOUR ${width} ${lang}/${name}: "${spot.text}" ${spot.ratio.toFixed(2)}`);
      }
    }
    await page.context().close();
  }
  say(`colour: ${texts} texts measured, lowest ${lowest[0].toFixed(2)} (${lowest.slice(1).join(', ')})`);
}

if (parts.has('keys')) {
  let stops = 0;
  autofocus = false;
  for (const width of [1440, 412]) {
    const page = await open({ viewport: { width, height: 700 } });
    for (const lang of ['en', 'ja']) for (const name of all) {
      await visit(page, lang, name);
      await page.evaluate(() => document.activeElement?.blur());
      const wanted = await page.evaluate(() => [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [tabindex="0"]')].filter((e) => e.getClientRects().length && !e.disabled && getComputedStyle(e).visibility !== 'hidden' && !(e.type === 'radio' && !e.checked)).length);
      const order = [];
      for (let i = 0; i < wanted + 2; i++) {
        await page.keyboard.press('Tab');
        const stop = await page.evaluate(() => {
          const element = document.activeElement;
          if (!element || element === document.body) return null;
          const shown = element.classList.contains('pf-c-tile__input') ? element.nextElementSibling : element;
          const style = getComputedStyle(shown), box = shown.getBoundingClientRect();
          return { name: (element.id || element.getAttribute('aria-label') || element.textContent.trim()).slice(0, 24), says: element.getAttribute('aria-label') || element.labels?.[0]?.textContent.trim() || element.textContent.trim() || element.value, ring: style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth), mask: style.maskImage !== 'none', seen: Math.min(box.bottom, innerHeight) - Math.max(box.top, 0) >= Math.min(24, box.height - 1), y: Math.round(box.top + scrollY) };
        });
        if (!stop) break;
        order.push(stop); stops++;
        if (stop.ring < 2) say(`KEYS ${width} ${lang}/${name}: no ring on ${stop.name}`);
        if (stop.mask) say(`KEYS ${width} ${lang}/${name}: ring is cut on ${stop.name}`);
        if (!stop.seen) say(`KEYS ${width} ${lang}/${name}: ${stop.name} out of view`);
        if (!stop.says) say(`KEYS ${width} ${lang}/${name}: ${stop.name} has no name`);
        if (order.length >= wanted) break;
      }
      if (new Set(order.map((s) => s.name + s.y)).size < wanted) say(`KEYS ${width} ${lang}/${name}: ${order.length} of ${wanted} reached: ${order.map((s) => s.name).join(' > ')}`);
      if (width === 1440 && lang === 'en' && ['open-signin', 'expired', 'ways', 'register-error', 'consent'].includes(name)) say(`order ${name}: ${order.map((s) => s.name).join(' > ')}`);
    }
    await page.context().close();
  }
  autofocus = true;
  say(`keys: ${stops} stops checked`);

  const page = await open();
  await visit(page, 'en', 'signin');
  const focused = await page.evaluate(() => document.activeElement.id);
  await page.keyboard.type('momo'); await page.keyboard.press('Tab'); await page.keyboard.type('made-up-word'); await page.keyboard.press('Tab');
  const eye = await page.evaluate(() => document.activeElement.className);
  await page.keyboard.press('Space');
  const shown = await page.evaluate(() => [document.querySelector('#password').type, document.activeElement.getAttribute('aria-pressed') ?? document.activeElement.getAttribute('aria-label'), document.querySelector('#password').value].join(' '));
  await page.screenshot({ path: join(shots, 'state-shown.png') });
  await page.locator('#password').focus();
  await page.evaluate(() => { const form = document.querySelector('#kc-form-login'); form.action = '/sent'; });
  await page.keyboard.press('Enter');
  await page.waitForURL('**/sent');
  say(`sign in by keyboard: starts in ${focused}, eye "${eye}", shown "${shown}", sent "${posts.at(-1)}"`);
  await page.context().close();
}

if (parts.has('modes')) {
  const modes = [
    ['no-script', { javaScriptEnabled: false }, ['signin', 'wrong', 'expired', 'logged-out', 'error', 'register']],
    ['forced', { forcedColors: 'active' }, ['signin', 'wrong', 'expired', 'logged-out', 'otp-error']],
    ['still', { reducedMotion: 'reduce' }, ['signin']],
    ['zoom', { viewport: { width: 640, height: 400 } }, ['signin', 'totp', 'register-error']],
    ['short', { viewport: { width: 1280, height: 600 } }, ['signin', 'open-signin']],
  ];
  for (const [mode, options, names] of modes) {
    const page = await open(options);
    for (const name of names) {
      await visit(page, 'en', name).catch(() => page.goto(`${site}/en/${name}.html`));
      await page.screenshot({ path: join(shots, `mode-${mode}-${name}.png`), fullPage: true });
      if (mode === 'still') say('reduced motion:', await page.evaluate(() => getComputedStyle(document.querySelector('#kc-login')).transitionDuration));
    }
    await page.context().close();
  }
  for (const [label, css] of [['text 200%', 'html{font-size:200%!important}'], ['text spacing', '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}']]) {
    for (const width of [1280, 412]) {
      const page = await open({ viewport: { width, height: 800 } });
      for (const lang of ['en', 'ja']) for (const name of all) {
        await visit(page, lang, name);
        await page.addStyleTag({ content: css });
        const wrong = await page.evaluate(() => {
          const found = [];
          if (document.documentElement.scrollWidth > innerWidth) found.push(`page ${document.documentElement.scrollWidth} wide`);
          for (const e of document.querySelectorAll('.card-pf :is(a, button, label, p, h1, li, .pf-m-error, [class*=alert-])')) if (e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') found.push(`cut ${e.tagName}#${e.id}`);
          const head = document.querySelector('.login-pf-header').getBoundingClientRect(), title = document.querySelector('#kc-page-title')?.getBoundingClientRect();
          if (title && (title.right > head.right + 1 || title.bottom > head.bottom + 1)) found.push('title leaves the ticket');
          return found;
        });
        if (wrong.length) say(`${label} ${width} ${lang}/${name}:`, wrong.join(' | '));
        if (name === 'signin' && lang === 'en') await page.screenshot({ path: join(shots, `mode-${label.replace(/\W+/g, '-')}-${width}.png`), fullPage: true });
      }
      await page.context().close();
    }
  }
  say('modes: pictures made, 200% text and wide spacing checked');
}

if (parts.has('weight')) {
  for (const [label, options] of [['computer', {}], ['phone', { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true }]]) {
    const page = await open(options);
    const files = [];
    page.on('response', async (r) => files.push([r.url().split('/').pop(), Number((await r.allHeaders())['content-length'] ?? (await r.request().sizes()).responseBodySize)]));
    await page.goto(`${site}/en/signin.html`, { waitUntil: 'networkidle' });
    const sizes = await Promise.all(files.map(async ([n, s]) => [n, s]));
    const shift = await page.evaluate(() => new Promise((done) => { let sum = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => (sum += e.value))).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => done(sum), 300); }));
    say(`weight ${label}: ${sizes.length} files, ${(sizes.reduce((a, [, s]) => a + s, 0) / 1024).toFixed(1)} KB (${sizes.map(([n, s]) => `${n} ${(s / 1024).toFixed(1)}`).join(', ')}), layout shift ${shift.toFixed(3)}`);
    await page.context().close();
  }
}

const typeWhileLoading = async (engine, label, rounds) => {
  scriptDelay = 120;
  let wrong = 0;
  const context = await engine.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  for (let i = 0; i < rounds; i++) {
    await page.goto(`${site}/en/signin.html?${i}`, { waitUntil: 'commit' });
    const field = page.locator('#password');
    await field.waitFor({ state: 'visible' });
    await page.evaluate(() => new Promise((painted) => requestAnimationFrame(() => requestAnimationFrame(painted))));
    await field.focus();
    await page.keyboard.type('made-up-word', { delay: 12 + (i % 8) });
    await page.waitForLoadState('domcontentloaded');
    const got = await page.evaluate(() => [document.querySelector('#username').value, document.querySelector('#password').value, document.querySelectorAll('.ham-eye, [data-password-toggle]').length, document.activeElement.id].join('|'));
    if (got !== '|made-up-word|1|password') { wrong++; if (wrong < 5) say(`SLOW ${label} round ${i}: ${got.replace('made-up-word', '(whole word)')}`); }
  }
  scriptDelay = 0;
  await context.close();
  say(`${wrong ? 'SLOW ' : ''}slow script, ${label}: ${rounds - wrong} of ${rounds} kept the text in the password field`);
};
if (parts.has('slow')) await typeWhileLoading(browser, 'Chromium', 300);
await browser.close();
if (parts.has('slow')) try { const second = await webkit.launch({ headless: true }); await typeWhileLoading(second, 'WebKit', 300); await second.close(); } catch (error) { say('WebKit did not start:', error.message.split('\n')[0]); }
server.close();
writeFileSync(join(shots, 'report.txt'), report.join('\n') + '\n');
const problems = report.filter((line) => /^(LOOK|COLOUR|KEYS|SLOW|CONSOLE|PAGEERROR|WebKit did not|text )/.test(line));
console.log(`${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
