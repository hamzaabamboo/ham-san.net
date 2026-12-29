// check-views.mjs <base>: opens every sheet, the card, the whole map and the exams of all translated hobbies in Japanese and Thai at 390 px. Needs PLAYWRIGHT, writes pictures to OUT.
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire(process.env.PLAYWRIGHT)('playwright-core')
const base = process.argv[2], out = process.env.OUT
const sheets = { shogi: 53, kendama: 63, yoyo: 59, 'pen-spinning': 55, 'jump-rope': 58, juggling: 50, cube: 63, darts: 49, typing: 48, cardistry: 50, piano: 58, photography: 59, balisong: 34 }
const todo = ['ja', 'th'].flatMap((lang) => Object.keys(sheets).map((hobby) => [lang, hobby])), errors = []
let bad = 0, seen = 0, exams = 0
const look = (...what) => { bad++; console.log('FAIL', ...what) }

const oneLetterLines = () => [...document.querySelectorAll('[data-stamp]')].flatMap((stamp) => {
  const name = [...stamp.querySelectorAll('span[lang]')].find((e) => !e.parentElement.closest('span[lang]') && e.textContent.trim()), lines = []
  if (!name) return []
  let end = Infinity
  const range = document.createRange(), walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT)
  for (let text; (text = walk.nextNode());) for (let i = 0; i < text.length; i++) {
    range.setStart(text, i); range.setEnd(text, i + 1)
    const { left, right, width } = range.getBoundingClientRect()
    if (!width) continue
    if (left < end - 4) lines.push('')
    lines[lines.length - 1] += text.data[i]; end = right
  }
  return name.closest('[lang]').lang === 'ja' && lines.length > 1 && lines.some((line) => line.trim().length === 1) ? [lines.join('/')] : []
})
const collisions = () => {
  const all = [...document.querySelectorAll('[data-map-text]')].map((e) => { const range = document.createRange(); range.selectNodeContents(e); const { left, right, top, bottom } = range.getBoundingClientRect(); return { text: e.textContent, left, right, top, bottom } })
  return all.flatMap((a, i) => [...(a.right > 390 || a.left < 0 ? [`outside ${a.text}`] : []), ...all.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 3 && b.top < a.bottom - 3).map((b) => `${a.text} x ${b.text}`)])
}
const readSheet = () => {
  const sheet = document.querySelector('section[aria-label]')
  return { at: location.pathname, page: document.documentElement.scrollWidth, langs: [...new Set([...sheet.querySelectorAll('ol[lang],h2~p[lang]')].map((e) => e.lang))].join(), out: [...sheet.querySelectorAll('p,li,span,a,h1,h2,button')].filter((e) => { const { width, right } = e.getBoundingClientRect(); return width && right > 390.5 }).map((e) => e.textContent.slice(0, 30)) }
}

const readExam = () => ({ page: document.documentElement.scrollWidth, title: document.querySelector('[data-field] h1')?.textContent, rules: [...document.querySelectorAll('[data-field] ul li > span[lang]')].map((e) => e.lang) })

const browser = await webkit.launch()
await Promise.all([1, 2, 3].map(async () => {
  const context = await browser.newContext({ ...devices['iPhone 15'], viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await context.route(/youtube|ytimg/, (route) => route.abort())
  const page = await context.newPage(); page.on('pageerror', (error) => errors.push(`${page.url()} ${String(error).slice(0, 160)}`))
  for (let next; (next = todo.shift());) {
    const [lang, hobby] = next, home = `${base}/${lang}/hobbies/skills/${hobby}`
    try {
      await page.addInitScript(() => localStorage.removeItem('skill-tree:view')); await page.goto(home); await page.waitForSelector('[data-stamp]')
      const ids = await page.$$eval('[data-stamp]', (all) => [...new Set(all.map((e) => e.getAttribute('data-stamp')))])
      if (ids.length !== sheets[hobby]) look(lang, hobby, `${ids.length} sheets on the card instead of ${sheets[hobby]}`)
      const short = await page.evaluate(oneLetterLines); if (short.length) look(lang, hobby, 'a line of one letter on the card:', short.join(', '))
      await page.screenshot({ path: `${out}/card-${lang}-${hobby}.png` })
      for (const id of ids) {
        await page.evaluate((to) => { history.pushState(null, '', to); dispatchEvent(new PopStateEvent('popstate')) }, `/${lang}/hobbies/skills/${hobby}/${id}`); await page.waitForSelector('section[aria-label] ol'); await page.waitForTimeout(60)
        const sheet = await page.evaluate(readSheet); seen++
        if (sheet.langs !== lang || sheet.out.length || sheet.page > 390 || !sheet.at.endsWith(`/${id}`)) look(lang, hobby, id, JSON.stringify(sheet))
      }
      await page.goto(`${home}/progress`); await page.waitForSelector('[data-field] h1')
      const addresses = await page.$$eval('[data-field] a[href*="/exam/"]', (all) => [...new Set(all.map((e) => e.pathname.split('/').slice(0, 7).join('/')))])
      if (!addresses.length && !['cardistry', 'balisong'].includes(hobby)) look(lang, hobby, 'no exam on the progress page')
      for (const address of addresses) for (const grade of [false, true]) {
        if (grade) await page.locator(`[data-field] a[href^="${address}/"]`).first().click(); else await page.goto(base + address)
        await page.waitForSelector('[data-field] ul li > span[lang]'); await page.waitForTimeout(200)
        const exam = await page.evaluate(readExam); exams++
        if (exam.page > 390 || exam.rules.some((l) => l !== lang) || (lang === 'th' && /[\u3040-\u30ff\u3400-\u9fff]/.test(exam.title))) look(page.url(), JSON.stringify(exam))
      }
      const map = await context.newPage(); await map.addInitScript(() => { localStorage['skill-tree:view'] = 'map' }); await map.goto(home); await map.waitForSelector('[data-map-text]'); await map.waitForTimeout(500)
      await map.locator('header button[aria-label], [data-tree] button[aria-label]').first().click(); await map.waitForTimeout(800)
      const hit = await map.evaluate(collisions); if (hit.length) look(lang, hobby, 'map:', hit.join(' | '))
      if (!(await map.locator('[data-whole]').count())) look(lang, hobby, 'the whole map did not open')
      await map.screenshot({ path: `${out}/map-${lang}-${hobby}.png` }); await map.close(); console.log('ok  ', lang, hobby, ids.length)
    } catch (error) { look(lang, hobby, String(error).slice(0, 200)) }
  }
}))
if (errors.length) look('page errors', errors.slice(0, 5).join(' | '))
await browser.close(); console.log(`${seen} sheets and ${exams} exam pages opened`); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0)
