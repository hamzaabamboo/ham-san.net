import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = 'http://localhost:5191', b = await webkit.launch(), c = await b.newContext(devices['iPhone 15']), p = await c.newPage()
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
await p.goto(base + '/en/hobbies/skills/kendama'); await p.waitForSelector('[data-stamp=spike]')
const kept = async () => p.evaluate(async () => { const x = await caches.open('skill-tree-1'); return (await x.keys()).map((r) => new URL(r.url).pathname) })
let n = [], still = 0; for (let i = 0; i < 40 && still < 4; i++) { await p.waitForTimeout(500); const m = await kept(); still = m.length > 20 && m.length === n.length ? still + 1 : 0; n = m }
say('kept after the first visit', n.length > 20, `${n.length} files, ${n.filter((x) => x.includes('/hobbies/skills')).length} pages`)
say('the pictures are kept', n.some((x) => x.includes('icons/kendama')), n.filter((x) => x.includes('icons')).length + ' sheets')
process.kill(Number(process.argv[2]))
await p.waitForTimeout(800)
const fails = []; p.on('pageerror', (e) => fails.push(p.url().slice(21) + ' ' + String(e))); p.on('requestfailed', (r) => console.log('     asked:', p.url().slice(21), r.url().slice(0, 120), r.resourceType()))
for (const [path, want] of [['/en/hobbies/skills/kendama/spike', 'Ken grip'], ['/en/hobbies/skills/yoyo/bind', 'bind'], ['/en/hobbies/skills/cube/pll-a', 'A perm'], ['/en/hobbies/skills', 'Rubik'], ['/en/hobbies/skills/', 'Rubik'], ['/en/hobbies/skills/me', 'tricks'], ['/en/hobbies/skills/shogi/exam/jsa', '初段'], ['/en/hobbies/skills/juggling/level/2', 'ascade']]) {
  if (!(await p.goto(base + path).then(() => true, (e) => (say('offline: ' + path, false, String(e).slice(0, 90)), false)))) continue; await p.waitForTimeout(700)
  const text = await p.evaluate(() => document.body.innerText); say('offline: ' + path, text.toLowerCase().includes(want.toLowerCase()))
}
await p.goto(base + '/en/hobbies/skills/kendama/spike'); await p.waitForTimeout(500); await p.getByRole('button', { name: /^Stamp/  }).tap(); await p.reload(); await p.waitForTimeout(500)
say('offline: a mark stays after a reload', await p.getByRole('button', { name: /^Stamp/  }).getAttribute('aria-pressed') === 'true')
await p.goto(base + '/en/projects').then(() => say('offline: the rest of the site is not kept', false), () => say('offline: the rest of the site is not touched', true))
say('no page errors', !fails.length, fails.join(' | ').slice(0, 200)); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
