// worker.mjs <build> <port>: a second language keeps the first one offline; a server in trouble does not hide the saved page
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const app = process.env.APP + '/', [dist, port] = process.argv.slice(2), base = `http://localhost:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const s = spawn('node', [dist + '/server/entry.mjs'], { cwd: app, env: { ...process.env, HOST: 'localhost', PORT: port }, stdio: 'ignore' }); for (let i = 0; i < 40 && !(await fetch(base + '/en/hobbies/skills').then((r) => r.ok, () => false)); i++) await wait(250)
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
const b = await webkit.launch(), p = await (await b.newContext(devices['iPhone 15'])).newPage()
const pages = () => p.evaluate(async () => (await (await caches.open('skill-tree-1')).keys()).map((r) => new URL(r.url).pathname).filter((n) => n.includes('/hobbies/skills')))
for (const l of ['en', 'ja']) { await p.goto(`${base}/${l}/hobbies/skills/kendama`); for (let i = 0; i < 45 && (await pages().catch(() => [])).filter((n) => n.startsWith('/' + l)).length < 15; i++) await wait(400); await wait(1500) }
const all = await pages(); say('both languages are saved', ['en', 'ja'].every((l) => all.filter((n) => n.startsWith('/' + l)).length === 15), String(all.length))
s.kill(); await wait(400); for (const l of ['en', 'ja']) { await p.goto(`${base}/${l}/hobbies/skills/yoyo`); say(`offline: /${l}`, await p.waitForSelector('[data-stamp]', { timeout: 6000 }).then(() => true, () => false)) }
const sick = createServer((_, r) => { r.statusCode = 502; r.end('Bad gateway') }).listen(port, 'localhost'); await wait(300)
await p.goto(`${base}/en/hobbies/skills/piano`); say('502 from the server: the saved page', await p.waitForSelector('[data-stamp]', { timeout: 6000 }).then(() => true, () => false))
await p.goto(`${base}/en/projects`); say('and its own answer elsewhere', /Bad gateway/.test(await p.evaluate(() => document.body.innerText))); sick.close(); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
