// sheets.mjs <build> <port>: translated sheets online and offline, in two languages one after the other, and English when a translation cannot be loaded
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const [dist, port] = process.argv.slice(2), base = `http://localhost:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const s = spawn('node', [dist + '/server/entry.mjs'], { cwd: process.env.APP, env: { ...process.env, HOST: 'localhost', PORT: port }, stdio: 'ignore' }); for (let i = 0; i < 40 && !(await fetch(base + '/en/hobbies/skills').then((r) => r.ok, () => false)); i++) await wait(250)
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
const b = await webkit.launch(), errors = [], open = async () => { const p = await (await b.newContext(devices['iPhone 15'])).newPage(); p.on('pageerror', (e) => errors.push(p.url().slice(21) + ' ' + String(e).slice(0, 140))); return p }
const steps = async (p, l, path) => { await p.goto(`${base}/${l}/hobbies/skills/${path}`); return p.waitForSelector('section[aria-label] ol[lang]', { timeout: 9000 }).then((e) => e.evaluate((x) => x.lang), () => 'nothing') }
const head = (p) => p.evaluate(() => document.querySelector('h2 a[lang]')?.lang)
const other = await open(); await other.route(/kendama\.(ja|th)\.[\w-]+\.js/, (r) => r.abort())
say('a translation that does not load: English, not an empty page', (await steps(other, 'ja', 'kendama/spike')) === 'en'); await other.context().close(); errors.length = 0
const p = await open(), kept = () => p.evaluate(async () => (await (await caches.open('skill-tree-1')).keys()).map((r) => new URL(r.url).pathname)).catch(() => [])
for (const l of ['ja', 'th', 'en']) {
  say(`online: ${l}`, (await steps(p, l, 'kendama/spike')) === l)
  for (let i = 0; i < 45 && (await kept()).filter((n) => n.startsWith(`/${l}/hobbies/skills`)).length < 15; i++) await wait(400); await wait(1500)
}
const names = (await kept()).filter((n) => /kendama\.(ja|th)\./.test(n)); say('sheets and exam texts of both languages are saved after the third language', ['ja', 'th'].every((l) => names.filter((n) => n.includes(`kendama.${l}.`)).length === 2), names.join(' '))
s.kill(); await wait(400)
for (const l of ['ja', 'th', 'en']) say(`offline: ${l}`, (await steps(p, l, 'kendama/lighthouse')) === l)
for (const l of ['ja', 'th']) { say(`offline: a hobby without a translation, ${l}`, (await steps(p, l, 'balisong/' + process.env.PLAIN)) === 'en'); await p.goto(`${base}/${l}/hobbies/skills/kendama`); await p.waitForSelector('[data-stamp]', { timeout: 9000 }).catch(() => {}); say(`offline: level names, ${l}`, (await head(p)) === l) }
say('no page errors', !errors.length, errors.join(' | ')); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
