import { readFile } from 'node:fs/promises'
import { scenarios } from './pack-scenarios.mjs'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { before, after, test } from 'node:test'
import { chromium } from 'playwright-core'
import { patterns, prompt } from '../scripts/catalog.mjs'
import { startSession } from '../scripts/session.mjs'

let browser
let gallery
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CVR_CHROME_PATH, headless: true })
  gallery = await startSession({ picker: false, ids: patterns.map(p => p.id), lang: 'ja' })
})
after(async () => {
  gallery?.close()
  await browser?.close()
})

async function demoPage(t, id, lang) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' })
  t.after(() => page.close())
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  t.after(() => assert.deepEqual(errors, []))
  await page.addInitScript(() => {
    window.measured = []
    document.addEventListener('cvr-pattern', e => window.measured.push(e.detail))
  })
  await page.goto(new URL(`api/v1/${lang}/demo/${id}.html`, gallery.url).href)
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  return page
}
async function assertEvents(page, id, actions) {
  assert.deepEqual(await page.evaluate(() => window.measured), actions.map(action => ({ id, action })))
}

for (const lang of ['ja', 'en']) {
  test(lang + ' calculator reaches zero and the upper bound, then closes stale results', async t => {
    const page = await demoPage(t, '001', lang)
    const range = page.getByRole('slider')
    assert.equal(await page.locator('#hours').innerText(), '4')
    await range.press('Home')
    for (let amount = 0; amount <= 40; amount++) {
      if (amount) await range.press('ArrowRight')
      assert.equal(Number(await page.locator('#hours').innerText()), amount * 24 / 60)
    }
    await page.locator('#inspect').press('Enter')
    assert.match(await page.locator('#formula').innerText(), /40.*4.*6.*16/)
    await page.locator('#cta').press('Enter')
    assert.ok(await page.locator('#guide').isVisible())
    await range.press('Home')
    assert.ok(await page.locator('#breakdown').isHidden())
    await page.locator('#inspect').press('Enter')
    assert.ok(await page.locator('#guide').isHidden())
    await assertEvents(page, '001', ['start', 'complete', 'cta_click'])
  })

  test(lang + ' diagnosis uses all eight answer paths, permits direct access and revision', async t => {
    const page = await demoPage(t, '009', lang)
    const results = new Set()
    const destinations = new Map()
    await page.locator('summary').press('Enter')
    assert.ok(await page.locator('details p').isVisible())
    await assertEvents(page, '009', [])
    for (let mask = 0; mask < 8; mask++) {
      await page.reload()
      assert.ok(await page.locator('#next').isDisabled())
      const labels = []
      for (let step = 0; step < 3; step++) {
        const choice = (mask >> step) & 1
        labels.push(await page.locator('#label' + choice).innerText())
        await page.locator('#option' + choice).press('Space')
        await page.locator('#next').press('Enter')
      }
      results.add(await page.locator('#steps').innerText())
      assert.equal(await page.locator('#reason').innerText(), labels.join(' / '))
      await page.locator('#cta').press('Enter')
      const goal = mask & 1
      const destination = [await page.locator('#cta').innerText(), await page.locator('#guide').innerText()]
      if (destinations.has(goal)) assert.deepEqual(destination, destinations.get(goal))
      destinations.set(goal, destination)
      await page.locator('#back').press('Enter')
      assert.ok(await page.locator('#option' + ((mask >> 2) & 1)).isChecked())
      await page.locator('#option' + (1 - ((mask >> 2) & 1))).press('Space')
      await page.locator('#next').press('Enter')
      assert.notEqual(await page.locator('#reason').innerText(), labels.join(' / '))
      assert.ok(await page.locator('#guide').isHidden())
      await assertEvents(page, '009', ['start', 'complete', 'cta_click'])
    }
    assert.equal(results.size, 8)
    assert.notEqual(destinations.get(0)[0], destinations.get(1)[0], 'CTA must describe the chosen goal')
    assert.notEqual(destinations.get(0)[1], destinations.get(1)[1], 'Each goal must open its own guide')
  })

  test(lang + ' checklist covers every state and retracts readiness on undo', async t => {
    const page = await demoPage(t, '020', lang)
    const boxes = page.getByRole('checkbox')
    // Gray code covers all eight subsets with one real keypress between states.
    let previous = 0
    for (const mask of [0, 1, 3, 2, 6, 7, 5, 4, 0]) {
      if (mask !== previous) await boxes.nth(Math.log2(mask ^ previous)).press('Space')
      const count = mask.toString(2).replaceAll('0', '').length
      assert.equal(await page.locator('progress').evaluate(el => el.value), count)
      assert.equal(await page.locator('#cta').isVisible(), count === 3)
      if (count === 3) {
        await page.locator('#cta').press('Enter')
        assert.ok(await page.locator('#guide').isVisible())
      } else {
        assert.ok(await page.locator('#guide').isHidden())
      }
      previous = mask
    }
    await assertEvents(page, '020', ['start', 'complete', 'cta_click'])
  })
}

test('gallery filters, switches language and copies briefs or a shareable shortlist', async t => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } })
  t.after(() => page.close())
  // Exercise manual copy without touching the system clipboard.
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto(gallery.url.href)
  await page.locator('#choose').press('Enter')
  await page.locator('#family').selectOption('fit')
  assert.match(await page.locator('#name').innerText(), /3問/)
  await page.locator('#choose').press('Enter')
  await page.locator('#language').press('Enter')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.equal(await page.frameLocator('#demo').locator('html').getAttribute('lang'), 'en')
  await page.locator('#memo').fill('Try in onboarding')
  await page.locator('#copy').press('Enter')
  await page.locator('#manual').waitFor({state:'visible'})
  assert.match(await page.locator('#manual').inputValue(), /Implementation note\nTry in onboarding/)
  await page.locator('#share').press('Enter')
  const link = new URL(await page.locator('#manual').inputValue())
  assert.equal(link.searchParams.get('ids'), '001,009')
  assert.equal(link.hash, '')
  assert.ok(!link.href.includes('onboarding'))
  await page.goto(link.href)
  await page.locator('#items button').first().waitFor()
  assert.equal(await page.locator('#items button').count(), 2)
  assert.ok(await page.locator('#send').isHidden())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})

test('pick CLI returns exactly the selected brief and memo from the browser, then exits', {timeout: 30000}, async t => {
  const cli = fileURLToPath(new URL('../scripts/cvr.mjs', import.meta.url))
  const child = spawn(process.execPath, [cli, 'pick', '--ids', '009,020'], { stdio: ['ignore','pipe','pipe'] })
  t.after(() => { if (child.exitCode === null) child.kill() })
  const finished = once(child, 'close')
  let stdout = ''
  child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk })
  const lines = createInterface({ input: child.stderr })
  const [url] = await once(lines, 'line')
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.goto(url)
  await page.locator('#items button').first().waitFor()
  assert.equal(await page.locator('#items button').count(), 2)
  await page.getByRole('button', {name: /020/}).press('Enter')
  await page.locator('#choose').press('Enter')
  await page.locator('#memo').fill('初回設定で使う')
  await page.locator('#send').press('Enter')
  assert.deepEqual(await finished, [0, null])
  assert.equal(stdout, prompt(['020'], 'ja', '初回設定で使う'))
  await page.getByRole('heading', {name: 'CLIに渡しました'}).waitFor()
  assert.match(await page.locator('#feedback').innerText(), /CLI/)
  assert.equal(await page.getByRole('button').count(), 0)
})

for (const [id, exercise] of Object.entries(scenarios)) {
  for (const lang of ['ja', 'en']) {
    test(`${lang} ${id} completes its own interaction and opens a usable next step`, async t => {
      const page = await demoPage(t,id,lang)
      await exercise(page,lang)
      const download = id === '023' ? page.waitForEvent('download') : null
      await page.locator('#cta').press('Enter')
      if (download) {
        const file = await download
        assert.equal(file.suggestedFilename(),'decision-card.txt')
        assert.equal(await readFile(await file.path(),'utf8'),await page.locator('#card').innerText())
        await file.delete()
      }
      assert.ok(await page.locator('#guide').isVisible())
      assert.ok((await page.locator('#guide').innerText()).trim())
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await assertEvents(page,id,['start','complete','cta_click'])
    })
  }
}
