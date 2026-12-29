// check-clip.mjs <address of the skill trees>: a restricted clip never runs past its moment, also when YouTube stops talking. YouTube is played by a stand-in. Needs PLAYWRIGHT.
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = process.argv[2], clips = [['thumb-roll', 109, 125], ['wrist-pass', 207, 228]]
let bad = 0; const say = (name, ok, more = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, more) }

/** Plays from three seconds before the end of the moment and tells the page, for `talks` seconds. */
const standIn = (at, talks) => `<script>
  let time = ${at}, state = 1, rate = 1, heard = 0, count = 0
  const tell = (info) => Date.now() - heard < ${talks * 1000} && parent.postMessage(JSON.stringify({ event: 'infoDelivery', info }), '*')
  addEventListener('message', ({ data }) => { const { event, func, args } = JSON.parse(data)
    if (event === 'listening' && !heard) { heard = Date.now(); tell({ playerState: 1, currentTime: time }) }
    if (func === 'seekTo') { time = args[0]; count++; document.title = 'seeks ' + count }
    if (func === 'pauseVideo') { state = 2; tell({ playerState: 2 }) }
    if (func === 'playVideo' && state !== 1) { state = 1; tell({ playerState: 1 }) } })
  setInterval(() => { if (heard && state === 1) { time += .1 * rate; tell({ currentTime: time }) } }, 100)
</script>`

const browser = await webkit.launch()
await Promise.all(clips.map(async ([id, from, to]) => {
  const open = async (talks) => {
    const context = await browser.newContext({ ...devices['iPhone 15'], serviceWorkers: 'block' }), page = await context.newPage()
    await context.route(/youtube-nocookie\.com\/embed/, (route) => route.fulfill({ contentType: 'text/html', body: standIn(to - 3, talks) }))
    await page.goto(`${base}/balisong/${id}`); await page.waitForSelector('iframe[src*="youtube"]')
    return { page, frame: page.locator('iframe[src*="youtube"]'), seeks: () => page.frames().find((f) => f.url().includes('youtube')).title(), done: () => context.close() }
  }
  const good = await open(1e6), address = new URL(await good.frame.getAttribute('src')).searchParams
  say(`${id}: the address ends the clip`, address.get('start') === `${from}` && address.get('end') === `${to}` && address.get('disablekb') === '1' && address.get('controls') === '0')
  say(`${id}: no way to the rest of the video`, !(await good.page.locator('section[aria-label] a[href*="youtu"]').count()))
  await good.page.waitForTimeout(6000); say(`${id}: repeats the moment`, (await good.frame.count()) === 1 && (await good.seeks()) === 'seeks 1', await good.seeks()); await good.done()
  const silent = await open(1); await silent.page.waitForTimeout(1500); say(`${id}: still plays when the silence begins`, (await silent.frame.count()) === 1)
  await silent.page.waitForTimeout(3000); say(`${id}: closes when YouTube falls silent`, (await silent.frame.count()) === 0); await silent.done()
  const paused = await open(1); await paused.page.waitForTimeout(500); await paused.page.getByRole('button', { name: 'Pause' }).click(); await paused.page.waitForTimeout(5000)
  say(`${id}: a paused clip stays`, (await paused.frame.count()) === 1); await paused.done()
}))
await browser.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0)
