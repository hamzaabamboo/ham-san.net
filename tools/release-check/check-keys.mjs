import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = process.env.BASE ?? 'http://127.0.0.1:5197', b = await webkit.launch()
let bad = 0; const say = (n, ok, m = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, m) }
const errors = []
const make = async (o) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); return p }
const at = (p) => p.evaluate(() => { const e = document.activeElement; return `${e.tagName} ${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40)}` })
const phone = await make(devices['iPhone 15'])
await phone.goto(base + '/kendama'); await phone.waitForSelector('[data-stamp]')
for (const [how, click] of [['card', null], ['map', 'Map']]) {
  if (click) { await phone.getByRole('button', { name: click }).click(); await phone.waitForSelector('[data-skill]') }
  const names = await phone.$$eval('[data-stamp],[data-skill]', (a) => a.map((x) => x.getAttribute('aria-label')))
  say(`${how}: every stamp says its state`, names.length === 63 && names.every((n) => /, (stamped|learning|open|locked, needs .+)$/.test(n)), names.find((n) => /locked/.test(n)))
}
await phone.getByRole('button', { name: 'Card' }).click()
await phone.goto(base + '/kendama/big-cup'); await phone.waitForSelector('iframe'); await phone.waitForTimeout(3500)
const seen = []; for (let i = 0; i < 20; i++) { await phone.keyboard.press('Alt+Tab'); seen.push(await at(phone)) }
const till = seen.findIndex((s) => /Stamp it/.test(s)) + 1
say('sheet: "Stamp it" within 20 stops, never in the frame', till > 0 && !seen.some((s) => /^IFRAME/.test(s)), `${till} stops: ${seen.slice(0, till).join(' | ')}`)
say('phone: nothing behind the sheet can take the focus', await phone.evaluate(() => { const sheet = document.querySelector('section[aria-label]'); return [...document.querySelectorAll('a[href],button,input,select')].filter((e) => !sheet.contains(e) && !e.closest('[inert]') && !e.closest('header.shell-nav, nav, dialog, [data-over]') && e.offsetParent).length }) === 0)
await phone.getByRole('button', { name: 'Pause' }).click(); await phone.waitForTimeout(800)
const time = () => phone.frames().find((f) => /youtube/.test(f.url()))?.evaluate(() => [document.querySelector('video')?.currentTime, document.querySelector('video')?.paused])
const [t1, p1] = await time(); await phone.waitForTimeout(1500); const [t2] = await time()
say('pause holds the video', p1 && t1 === t2, `${t1} ${t2}`); say('button says Play then', await phone.getByRole('button', { name: 'Play', exact: true }).count() === 1)
await phone.getByRole('button', { name: 'Play', exact: true }).click(); await phone.waitForTimeout(1500); const [t3, p3] = await time(); if (t1 > 0) say('play goes on', !p3 && t3 !== t2, String(t3)); else console.log('skip the video never started here, play is not tested')
await phone.keyboard.press('Escape'); await phone.waitForTimeout(400); say('closing frees the page', await phone.evaluate(() => !document.querySelector('[inert]'))); 
await phone.evaluate(() => { const L = (i) => Object.fromEntries(i.split(' ').map((x) => [x, 'learned'])); localStorage['skill-tree:progress'] = JSON.stringify({ kendama: L('grips big-cup small-cup base-cup') }) })
await phone.goto(base + '/kendama/candlestick'); await phone.waitForTimeout(800)
say('status region is there before', await phone.locator('[role=status][data-over]').count() === 1)
await phone.getByRole('button', { name: 'Stamp it' }).click(); await phone.waitForTimeout(6500)
say('level up still there after 6 s, with a real link', await phone.locator('[data-over] a[href$="/progress"]').count() === 1 && await phone.locator('[data-over] a').getAttribute('role') === null, await phone.locator('[data-over]').innerText())
await phone.screenshot({ path: process.env.OUT + '/levelup.png' })
await phone.locator('[data-over] button').click(); say('and closes', await phone.locator('[data-over] a').count() === 0)
const wide = await make({ viewport: { width: 1360, height: 850 } })
await wide.goto(base + '/kendama/spike'); await wide.waitForTimeout(800); say('wide: the page beside the sheet stays usable', await wide.evaluate(() => !document.querySelector('[inert]')))
await wide.goto(base + '/kendama'); await wide.waitForSelector('[data-stamp]'); await wide.locator('[data-stamp=earth-turn]').focus(); await wide.keyboard.press('Enter'); await wide.waitForTimeout(300)
say('slip is said in one region', /Earth turn, .*Needs.*Opens/.test(await wide.locator('[data-field] p[role=status]').first().innerText()), await wide.locator('[data-field] p[role=status]').first().innerText())
await wide.keyboard.press('Escape'); await wide.getByRole('button', { name: /Larger/ }).focus(); await wide.keyboard.press('Enter'); say('+ keeps the focus', /Larger/.test(await at(wide)), await at(wide))
say('no page errors', !errors.length, errors.join(' | ')); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0)
