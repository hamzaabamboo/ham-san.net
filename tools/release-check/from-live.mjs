/** from-live.mjs <live build> <release build> <port>: a visitor of the live site keeps the marks when the new site comes. */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const [live, next, port] = process.argv.slice(2), base = `http://localhost:${port}/en/hobbies/skills`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const serve = async (dist) => { const s = spawn('node', [dist + '/server/entry.mjs'], { cwd: process.env.APP, env: { ...process.env, HOST: 'localhost', PORT: port }, stdio: 'ignore' }); for (let i = 0; i < 60; i++) { if (await fetch(base).then((r) => r.ok, () => false)) return s; await wait(250) } throw new Error('no server ' + dist) }
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
const b = await webkit.launch(), p = await (await b.newContext(devices['iPhone 15'])).newPage(), errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
let s = await serve(live)
for (const [path, word] of [['kendama/spike', 'Stamp it'], ['kendama/lighthouse', 'Learning'], ['yoyo/sleeper', 'Stamp it']]) { await p.goto(`${base}/${path}`); await p.getByRole('button', { name: word, exact: true }).click(); await wait(200) }
const before = await p.evaluate(() => localStorage['skill-tree:progress']); say('marks made on the live version', /spike/.test(before) && /sleeper/.test(before), before)
s.kill(); await wait(500); s = await serve(next)
await p.reload(); await p.waitForSelector('[data-stamp]', { state: 'attached' }); say('the marks are untouched', (await p.evaluate(() => localStorage['skill-tree:progress'])) === before)
await p.goto(base + '/kendama'); await p.waitForSelector('[data-stamp]'); const label = (id) => p.locator(`[data-stamp=${id}]`).getAttribute('aria-label'); say('and shown on the new card', /stamped/i.test(await label('spike')) && /learning/i.test(await label('lighthouse')), `${await label('spike')} | ${await label('lighthouse')}`)
await p.screenshot({ path: process.env.OUT + '/card-after-live.png' })
await p.goto(base); await p.waitForSelector('[data-hobby]'); say('and on the overview', /Lighthouse/.test(await p.evaluate(() => document.body.innerText)))
say('no page errors', !errors.length, errors.join(' | ')); s.kill(); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
