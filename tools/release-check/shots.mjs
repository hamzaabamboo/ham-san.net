// shots.mjs <base> <name>: the same places on the live and on the new site, phone width
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const [base, name] = process.argv.slice(2)
const places = [
  ['1-sheet', 'ja/hobbies/skills/yoyo/slack-trapeze', 'section[aria-label] ol'],
  ['2-card', 'ja/hobbies/skills/pen-spinning', '[data-stamp]'],
  ['3-exam', 'th/hobbies/skills/kendama/exam/jka', '[data-field] h1'],
  ['4-home', 'ja', 'main'],
  ['5-balisong', 'th/hobbies/skills/balisong/kiss-goodbye', 'section[aria-label] ol'],
  ['6-events', 'ja/events', 'main'], ['7-contact', 'ja/contact', 'main'], ['8-hobbies', 'th/hobbies', 'main'], ['9-progress', 'ja/hobbies/skills/shogi/exam/jsa', '[data-field] h1']
]
const b = await webkit.launch(), c = await b.newContext({ ...devices['iPhone 15'], viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/youtube/, (r) => r.abort())
for (const [id, path, wait] of places) try { await p.goto(`${base}/${path}`, { waitUntil: 'domcontentloaded', timeout: 25000 }); await p.waitForSelector(wait, { timeout: 15000 }); await p.waitForTimeout(1800); if (id === '9-progress' || id === '3-exam') await p.locator('[data-field] ul li').first().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(200); await p.screenshot({ path: `${name}-${id}.png` }); console.log('ok', id, await p.title()) } catch (e) { console.log('FAIL', id, String(e).slice(0, 120)) }
await b.close()
