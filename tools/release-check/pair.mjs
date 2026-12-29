// pair.mjs <first build> <second build> <port>: a returning visitor gets the pictures of the second build, online and offline
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const app = process.env.APP + '/', [one, two, port] = process.argv.slice(2), base = `http://localhost:${port}`, at = base + '/en/hobbies/skills/darts'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8)
const serve = async (dist) => { const s = spawn('node', [dist + '/server/entry.mjs'], { cwd: app, env: { ...process.env, HOST: 'localhost', PORT: port }, stdio: 'ignore' }); for (let i = 0; i < 40; i++) { if (await fetch(at).then((r) => r.ok, () => false)) return s; await wait(250) } throw new Error('no server ' + dist) }
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
const b = await webkit.launch(), p = await (await b.newContext(devices['iPhone 15'])).newPage(), errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 100)))
const kept = () => p.evaluate(async () => (await (await caches.open('skill-tree-1')).keys()).map((r) => new URL(r.url).pathname))
const settle = async () => { let n = '', still = 0; for (let i = 0; i < 44 && still < 5; i++) { await wait(400); const m = (await kept()).sort().join(); still = m && m === n && i > 13 ? still + 1 : 0; n = m } }
const shown = () => p.evaluate(async () => { const e = document.querySelector('[data-stamp=board] image'), href = e?.getAttribute('href'); const r = href && await fetch(href); const a = r?.ok && await crypto.subtle.digest('SHA-256', await r.arrayBuffer()); return { href, hash: a && [...new Uint8Array(a)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 8) } })
const real = (dist, href) => sha(readFileSync(`${app}${dist}/client${href}`))
let s = await serve(one); await p.goto(at); await p.waitForSelector('[data-stamp=board]'); await p.evaluate(() => { localStorage['skill-tree:progress'] = JSON.stringify({ darts: { board: 'learned' } }) }); await settle()
const first = await shown(); say(`${one}: its own sheet`, first.hash === real(one, first.href), JSON.stringify(first)); const icons = (await kept()).filter((n) => n.includes('/icons/')); say('all sheets saved', icons.length === 14, String(icons.length))
s.kill(); await wait(400); s = await serve(two)
await p.reload(); await p.waitForSelector('[data-stamp=board]'); const once = await shown(); say('first reload: sheet and list belong together', once.hash === real(once.href === first.href && one !== two && once.hash === first.hash ? one : two, once.href), JSON.stringify(once)); await settle()
await p.reload(); await p.waitForSelector('[data-stamp=board]'); await settle(); const twice = await shown(); say(`second reload: the sheet of ${two}`, twice.hash === real(two, twice.href) && twice.hash !== first.hash, JSON.stringify(twice))
const after = (await kept()).filter((n) => n.includes('/icons/')); say('old sheets are gone', after.length === 14 && (twice.href === first.href || !after.includes(first.href)), `${after.length} saved`)
s.kill(); await wait(400); await p.reload(); await p.waitForSelector('[data-stamp=board]'); const off = await shown(); say('offline: the new sheet', off.hash === twice.hash, JSON.stringify(off)); await p.goto(base + '/en/hobbies/skills/piano'); await p.waitForSelector('[data-stamp]'); say('offline: another hobby', true)
await p.goto(at); say('the mark is still there', /stamped/i.test(await p.locator('[data-stamp=board]').getAttribute('aria-label')))
say('no page errors', !errors.length, errors.join(' | ')); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
