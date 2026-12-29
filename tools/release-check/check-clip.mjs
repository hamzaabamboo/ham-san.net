// check-clip.mjs <address of the skill trees>: a restricted clip never runs past its moment, and never closes without a reason. YouTube is played by a stand-in. Needs PLAYWRIGHT.
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = process.argv[2], clips = [['thumb-roll', 109, 125], ['wrist-pass', 207, 228]]
let bad = 0; const say = (name, ok, more = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, more) }

/** Loads for `loads` seconds, then plays from `at`. It talks for `talks` seconds and ignores pause and speed when `deaf`, and answers Play `late` seconds later. */
const standIn = ({ at, to, loads = 0, talks = 1e6, mute = false, deaf = false, late = 0 }) => `<script>
  let time = 0, end = ${to}, state = 3, rate = 1, start = ${at}, ready = Date.now() + ${loads * 1000}, heard = 0
  window.log = []
  const tell = (info) => !${mute} && heard && Date.now() - heard < ${talks * 1000} && parent.postMessage(JSON.stringify({ event: 'infoDelivery', info }), '*')
  const be = (next) => { state = next; tell({ playerState: next, currentTime: time }) }
  addEventListener('message', ({ data }) => { const { event, func, args } = JSON.parse(data)
    if (event === 'listening' && !heard) { heard = Date.now(); be(state) }
    if (!func) return
    log.push(func + ' ' + JSON.stringify(args))
    if (func === 'loadVideoById') { start = args[0].startSeconds; end = args[0].endSeconds; time = 0; ready = Date.now() + 400; for (const said of [3, 0, -1, 0, 3]) be(said) }
    if (func === 'seekTo') { time = args[0]; end = 1e6 }
    if (func === 'setPlaybackRate' && !${deaf}) rate = args[0]
    if (func === 'pauseVideo' && !${deaf}) be(2)
    if (func === 'playVideo' && state === 2) setTimeout(() => be(1), ${late * 1000}) })
  setInterval(() => {
    if (state === 3 && Date.now() >= ready) { time = start; be(1) }
    if (state === 1) { time += .1 * rate; if (time >= end) be(0) }
    if (state === 1 || state === 3) tell({ currentTime: time })
    window.max = Math.max(window.max ?? 0, time)
  }, 100)
</script>`

const browser = await webkit.launch(), wait = (ms) => new Promise((done) => setTimeout(done, ms))
await Promise.all(clips.flatMap(([id, from, to]) => {
  const open = async (how) => {
    const context = await browser.newContext({ ...devices['iPhone 15'], serviceWorkers: 'block' }), page = await context.newPage()
    await context.route(/youtube-nocookie\.com\/embed/, (route) => route.fulfill({ contentType: 'text/html', body: standIn({ at: to - 3, to, ...how }) }))
    await page.goto(`${base}/balisong/${id}`); await page.waitForSelector('iframe[src*="youtube"]')
    const inside = () => page.frames().find((frame) => frame.url().includes('youtube'))
    return { page, there: async () => (await page.locator('iframe[src*="youtube"]').count()) === 1, inside, press: (name) => page.getByRole('button', { name, exact: true }).click(), done: () => context.close() }
  }
  return [
    async () => {
      const a = await open({}), address = new URL(await a.page.locator('iframe[src*="youtube"]').getAttribute('src')).searchParams
      say(`${id}: the address ends the clip`, address.get('start') === `${from}` && address.get('end') === `${to}` && address.get('disablekb') === '1' && address.get('controls') === '0')
      say(`${id}: no way to the rest of the video`, !(await a.page.locator('section[aria-label] a[href*="youtu"]').count()))
      await wait(6000); const log = await a.inside().evaluate(() => log)
      say(`${id}: each repeat has its end`, (await a.there()) && log.filter((l) => l.startsWith('loadVideoById')).join() === `loadVideoById ${JSON.stringify([{ videoId: new URL(a.inside().url()).pathname.split('/').pop(), startSeconds: from, endSeconds: to }])}` && !log.some((l) => l.startsWith('seekTo')), log.join(' ').slice(0, 200))
      await a.press('Pause'); await wait(9000); say(`${id}: a confirmed pause stays`, await a.there()); await a.press('Play'); await wait(2000); say(`${id}: and plays on`, (await a.there()) && (await a.inside().evaluate(() => state)) === 1); await a.done()
    },
    async () => { const a = await open({ loads: to - from + 1, at: from }); await wait((to - from + 5) * 1000); say(`${id}: a slow start does not close it`, await a.there()); await a.done() },
    async () => { const a = await open({ mute: true }); await wait(10000); say(`${id}: without any word it waits first`, await a.there()); await wait(22500); say(`${id}: then it closes`, !(await a.there())); await a.done() },
    async () => { const a = await open({ at: from, talks: 1.5 }); await wait(2500); say(`${id}: still there when the silence begins`, await a.there()); await wait(4500); say(`${id}: closes when YouTube falls silent`, !(await a.there())); await a.done() },
    async () => { const a = await open({ at: from, talks: 1.5, deaf: true }); await wait(1000); await a.press('Pause'); await wait(6500); say(`${id}: a pause without an answer closes it`, !(await a.there())); await a.done() },
    async () => { const a = await open({ at: from, talks: 1.5, deaf: true }); await wait(1000); await a.press('Half speed'); await wait(6500); say(`${id}: half speed without an answer closes it`, !(await a.there())); await a.done() },
    async () => { const a = await open({ at: from, late: 3 }); await wait(1000); await a.press('Pause'); await wait(33000); say(`${id}: a long pause stays`, await a.there()); await a.press('Play'); await wait(1500); say(`${id}: Play after it waits for the answer`, await a.there()); await wait(3500); say(`${id}: and plays on`, (await a.there()) && (await a.inside().evaluate(() => state)) === 1); await a.done() },
    async () => { const a = await open({ at: from, deaf: true }); await wait(1000); await a.press('Half speed'); await wait(8000); say(`${id}: half speed while YouTube talks stays`, await a.there()); await a.done() }
  ].map((run) => run().catch((error) => say(`${id}: ran`, false, String(error).slice(0, 160))))
}))
await browser.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0)
