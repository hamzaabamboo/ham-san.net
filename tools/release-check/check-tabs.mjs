/** Which stops of the keyboard are completely hidden behind a bar or outside the map. PLAYWRIGHT is a folder with playwright-core and WebKit, BASE the address of the overview. */
import { createRequire } from 'node:module'
const { webkit } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = process.env.BASE ?? 'http://127.0.0.1:5197', b = await webkit.launch(); let bad = 0
const walk = async ([hobby, view, width, height]) => { const p = await (await b.newContext({ viewport: { width, height } })).newPage()
  for (const key of ['Alt+Tab', 'Shift+Alt+Tab']) { await p.goto(`${base}/${hobby}`); await p.getByRole('button', { name: view, exact: true }).click(); await p.waitForTimeout(400); if (key !== 'Alt+Tab') await p.evaluate(() => [...document.querySelectorAll('main a[href], main button')].filter((e) => e.offsetParent).at(-1).focus())
    const spot = () => p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body || e.closest('astro-dev-toolbar')) return; const r = e.getBoundingClientRect(); let seen = 0; for (const x of [.05, .3, .5, .7, .95]) for (const y of [.08, .5, .92]) { const at = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); if (at && (e.contains(at) || at.contains(e))) seen++ } return { seen, name: (e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 24), x: r.left | 0, y: r.top | 0 } })
    const hidden = []; let n = 0; for (; n < 50; n++) { await p.keyboard.press(key); await p.waitForTimeout(20); let s = await spot(); if (!s) continue; if (!s.seen) { await p.waitForTimeout(450); s = await spot(); if (s && !s.seen) hidden.push(`${s.name} ${s.x},${s.y}`) } }
    bad += hidden.length; console.log(hidden.length ? 'FAIL' : 'ok  ', hobby, view, `${width}x${height}`, key.startsWith('Shift') ? 'back' : 'on', n, 'stops, hidden', hidden.length, hidden.slice(0, 4).join(' ; ')) }
  await p.close() }
const todo = [['kendama', 'Map', 390, 844], ['darts', 'Map', 390, 844], ['kendama', 'Card', 390, 844], ['kendama', 'Map', 844, 390], ['kendama', 'Card', 844, 390], ['yoyo', 'List', 844, 390], ['darts', 'Card', 1360, 850]]
await Promise.all([0, 1, 2].map(async () => { for (let job; (job = todo.shift());) await walk(job) }))
await b.close(); console.log(bad ? `${bad} hidden` : 'all passed'); process.exit(bad ? 1 : 0)
