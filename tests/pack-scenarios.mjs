import assert from 'node:assert/strict'

const press = (page, id) => page.locator('#' + id).press('Enter')
const text = (page, id) => page.locator('#' + id).innerText()
const hidden = (page, id) => page.locator('#' + id).isHidden()
export const scenarios = {
  '002': async (p) => {
    const slider = p.getByRole('slider')
    for (const [value, expected] of [
      ['0', 0],
      ['50', 1000],
      ['100', 2000],
    ]) {
      await slider.fill(value)
      assert.ok(await hidden(p, 'result'))
      assert.match(await text(p, 'bill'), new RegExp(String(expected)))
      await press(p, 'compare')
      assert.ok((await text(p, 'answer')).length > 2)
      if (value === '50') assert.match(await text(p, 'answer'), /同額|same/)
    }
  },
  '003': async (p) => {
    await press(p, 'direct')
    assert.equal(await p.locator('#route li').count(), 2)
    await press(p, 'review')
    assert.equal(await p.locator('#route li').count(), 3)
    assert.equal(await p.locator('#review').getAttribute('aria-pressed'), 'true')
  },
  '004': async (p) => {
    await press(p, 'search')
    const pair = await text(p, 'pair')
    await press(p, 'rework')
    assert.notEqual(await text(p, 'pair'), pair)
    assert.match(await text(p, 'after'), /必要項目|required details/)
  },
  '005': async (p) => {
    await press(p, 'inspect')
    assert.match(await text(p, 'answer'), /0/)
    await p.locator('#item0').check()
    await p.locator('#item1').check()
    assert.match(await text(p, 'total'), /25/)
    await p.locator('#item0').uncheck()
    assert.match(await text(p, 'total'), /10/)
    await press(p, 'inspect')
  },
  '006': async (p) => {
    await p.locator('#sample').fill('  \n')
    await press(p, 'run')
    assert.ok(await hidden(p, 'result'))
    await p.locator('#sample').fill('A\n B\nA\n')
    await press(p, 'run')
    assert.equal(await text(p, 'output'), 'A\nB')
    await press(p, 'reset')
    assert.ok(await hidden(p, 'result'))
    await press(p, 'run')
    assert.match(await text(p, 'answer'), /2/)
  },
  '007': async (p) => {
    const select = p.getByRole('combobox')
    await select.selectOption('review')
    assert.equal(await p.locator('#review').getAttribute('data-active'), 'true')
    await select.selectOption('load')
    assert.equal(await p.locator('#review').getAttribute('data-active'), 'false')
    assert.equal(await p.locator('tbody tr:visible').count(), 2)
    assert.match(await text(p, 'answer'), /初期設定|Setup/)
  },
  '008': async (p) => {
    await press(p, 'play')
    assert.equal(await p.locator('#slow').evaluate((el) => el.value), 8)
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.clock.install()
    await press(p, 'play')
    assert.ok(await hidden(p, 'result'))
    await p.clock.runFor(3100)
    assert.equal(await p.locator('#fast').evaluate((el) => el.value), 3)
    assert.ok(await hidden(p, 'result'))
    await p.clock.fastForward(5000)
    assert.match(await text(p, 'answer'), /5/)
    await press(p, 'skip')
  },
  '010': async (p) => {
    await press(p, 'score')
    assert.match(await text(p, 'answer'), /0 \/ 3/)
    for (const box of await p.getByRole('checkbox').all()) await box.check()
    assert.ok(await hidden(p, 'result'))
    await press(p, 'score')
    assert.match(await text(p, 'answer'), /3 \/ 3/)
  },
  '011': async (p) => {
    const tabs = p.getByRole('tab')
    await tabs.first().press('ArrowRight')
    assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true')
    await press(p, 'confirm')
    assert.match(await text(p, 'answer'), /管理者|Administrator/)
    await tabs.nth(1).press('Home')
    assert.ok(await hidden(p, 'result'))
    await press(p, 'confirm')
    assert.match(await text(p, 'answer'), /担当者|Operator/)
  },
  '012': async (p) => {
    assert.ok(await p.locator('#next').isDisabled())
    await p.locator('#purpose').selectOption('report')
    await press(p, 'next')
    await press(p, 'review')
    assert.ok(await hidden(p, 'result'))
    await p.locator('#people').fill('101')
    await press(p, 'review')
    assert.ok(await hidden(p, 'result'))
    await p.locator('#people').fill('5')
    await press(p, 'back')
    await p.locator('#purpose').selectOption('handoff')
    await press(p, 'next')
    assert.equal(await p.locator('#people').inputValue(), '5')
    await press(p, 'review')
    assert.match(await text(p, 'answer'), /5/)
  },
  '013': async (p) => {
    assert.ok(await p.locator('#confirm').isDisabled())
    await p.locator('#subject').fill('<draft>')
    await p.locator('#owner').fill('A')
    assert.match(await text(p, 'preview'), /<draft>/)
    await press(p, 'confirm')
    assert.match(await text(p, 'answer'), /<draft>/)
    await p.locator('#subject').fill('  ')
    assert.ok(await hidden(p, 'result'))
    assert.ok(await p.locator('#confirm').isDisabled())
    await p.locator('#subject').fill('B')
    await press(p, 'confirm')
  },
  '014': async (p) => {
    await p.locator('#filter').selectOption('cost')
    assert.equal(await p.locator('details:visible').count(), 1)
    await p.locator('details:visible summary').press('Enter')
    await p.locator('#result').waitFor()
    await p.locator('#filter').selectOption('all')
    assert.equal(await p.locator('details:visible').count(), 2)
    await p.locator('[data-topic=data] summary').press('Enter')
    await p.locator('#result').waitFor()
    assert.match(await text(p, 'answer'), /入力|input/)
  },
  '015': async (p) => {
    await p.locator('#blocker').selectOption('time')
    await press(p, 'try')
    assert.match(await text(p, 'answer'), /5|five/)
    await p.locator('#blocker').selectOption('data')
    assert.ok(await hidden(p, 'result'))
    await press(p, 'try')
    assert.match(await text(p, 'answer'), /架空|synthetic/)
  },
  '016': async (p) => {
    await p.locator('#note').fill('optional')
    assert.match(await text(p, 'count'), /0\/2/)
    await p.locator('#purpose').fill('   ')
    await p.locator('#size').fill('101')
    assert.match(await text(p, 'count'), /0\/2/)
    await p.locator('#purpose').fill('demo')
    await p.locator('#size').fill('2')
    assert.match(await text(p, 'count'), /100%/)
    await press(p, 'review')
    assert.match(await text(p, 'answer'), /demo/)
    await p.locator('#size').fill('')
    assert.ok(await hidden(p, 'result'))
    assert.ok(await p.locator('#review').isDisabled())
    await p.locator('#size').fill('1')
    await press(p, 'review')
  },
  '017': async (p, lang) => {
    if (lang === 'en') await press(p, 'reveal')
    else {
      const cells = p.locator('#cover span')
      for (const i of [0, 1, 2, 3]) {
        const box = await cells.nth(i).boundingBox()
        await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        if (i === 0) await p.mouse.down()
      }
      await p.mouse.up()
    }
    assert.ok(await hidden(p, 'cover'))
    assert.match(await text(p, 'answer'), /期待した結果|expected result/)
  },
  '018': async (p) => {
    await press(p, 'different')
    assert.ok(await hidden(p, 'result'))
    assert.ok((await text(p, 'feedback')).length)
    await press(p, 'same')
    assert.ok(await p.locator('#result').isVisible())
  },
  '019': async (p) => {
    for (let i = 0; i < 3; i++) await press(p, 'add')
    assert.ok(await p.locator('#result').isVisible())
    await p.locator('#goal').selectOption('5')
    assert.ok(await hidden(p, 'result'))
    assert.match(await text(p, 'count'), /3.*2/)
    await press(p, 'undo')
    await p.locator('#goal').selectOption('3')
    await press(p, 'add')
    assert.ok(await p.locator('#result').isVisible())
  },
  '021': async (p) => {
    let previous = ''
    for (let i = 0; i < 8; i++) {
      await press(p, 'draw')
      const next = await text(p, 'answer')
      assert.notEqual(next, previous)
      previous = next
    }
    await p.locator('summary').press('Enter')
    await press(p, 'idea1')
    assert.match(await text(p, 'answer'), /時間|Time/)
  },
  '022': async (p) => {
    await press(p, 'leave')
    await press(p, 'skip')
    assert.ok(await hidden(p, 'result'))
    assert.ok(await hidden(p, 'question'))
    await press(p, 'resume')
    await press(p, 'leave')
    await press(p, 'team')
    assert.match(await text(p, 'answer'), /チーム|team/)
  },
  '023': async (p) => {
    await press(p, 'make')
    const old = await text(p, 'card')
    await p.locator('#concern').selectOption('quality')
    assert.ok(await hidden(p, 'result'))
    await press(p, 'make')
    assert.notEqual(await text(p, 'card'), old)
  },
  '024': async (p) => {
    const key = 'cvr-patterns:024:days:v1'
    await p.evaluate((key) => localStorage.setItem(key, JSON.stringify(['2020-01-01'])), key)
    await p.reload()
    await press(p, 'stamp')
    assert.ok(await p.locator('#stamp').isDisabled())
    await p.reload()
    assert.ok(await p.locator('#stamp').isDisabled())
    assert.match(await text(p, 'days'), /2020-01-01/)
    assert.deepEqual(await p.evaluate(() => window.measured), [])
    await press(p, 'undo')
    assert.equal(await text(p, 'days'), '2020-01-01')
    await press(p, 'stamp')
  },
}
