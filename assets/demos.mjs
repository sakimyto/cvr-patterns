import { valueDemos } from './pack/value-demos.mjs'
import { fitDemos } from './pack/fit-demos.mjs'
import { returnDemos } from './pack/return-demos.mjs'

const extraDemos = { ...valueDemos, ...fitDemos, ...returnDemos }

// These functions run inside the exported, standalone HTML documents.
function calculator({ find, event, t }) {
  const amount = find('amount')
  const show = () => {
    const tasks = Number(amount.value)
    find('tasks').textContent = tasks
    find('hours').textContent = String(tasks * 24 / 60)
    find('formula').textContent = t(
      `${tasks}件 × 4週 × 6分 ÷ 60 = ${tasks * 24 / 60}時間`,
      `${tasks} tasks × 4 weeks × 6 minutes ÷ 60 = ${tasks * 24 / 60} hours`
    )
  }
  amount.oninput = () => {
    event('start')
    find('breakdown').hidden = true
    find('guide').hidden = true
    show()
  }
  find('inspect').onclick = () => {
    event('start')
    event('complete')
    find('breakdown').hidden = false
    find('formula').focus()
  }
  show()
}

function diagnosis({ find, event, t }) {
  const questions = [
    [t('何を試したいですか？', 'What would you like to try?'), [t('定型作業の短縮', 'Save time'), t('引き継ぎの改善', 'Improve handoffs')]],
    [t('誰と試しますか？', 'Who is trying it?'), [t('ひとり', 'Just me'), t('チーム', 'My team')]],
    [t('どれくらい時間がありますか？', 'How much time do you have?'), [t('5分', '5 minutes'), t('30分', '30 minutes')]]
  ]
  const answers = [null, null, null]
  let step = 0
  function render() {
    const done = step === questions.length
    find('question').hidden = done
    find('result').hidden = !done
    find('guide').hidden = true
    find('back').hidden = step === 0
    if (done) {
      const path = [
        [t('繰り返す作業を1つ選ぶ。', 'Choose one recurring task.'), t('引き継ぎたい成果物を1つ選ぶ。', 'Choose one deliverable to hand over.')],
        [t('自分用の見本を用意する。', 'Prepare a sample for yourself.'), t('確認役を1人決める。', 'Choose a teammate to check the result.')],
        [t('サンプル1件で手順をなぞる。', 'Walk through one sample.'), t('3件で試して違いを記録する。', 'Try three cases and record the differences.')]
      ]
      find('steps').textContent = path.map((choices, i) => choices[answers[i]]).join(' ')
      const guides = [
        [t('時間の比較表を作る', 'Build a timing comparison'),
          t('普段の手順と新しい手順の所要時間を同じ入力で計り、差を分単位で記録します。', 'Time the old and new workflows with the same input. Record the difference in minutes.')],
        [t('引き継ぎメモを作る', 'Draft a handoff note'),
          t('成果物の場所、判断した理由、次に確認することを1行ずつ書き、読み手が作業を再開できるか確かめます。', 'Write one line each for the deliverable location, the decision and the next check. Confirm the reader can resume the task.')]
      ]
      const [label, guide] = guides[answers[0]]
      find('cta').textContent = label
      find('guide').textContent = guide
      find('reason').textContent = answers.map((a, i) => questions[i][1][a]).join(' / ')
      event('complete')
      find('reason').focus()
      return
    }
    find('position').textContent = `${step + 1} / 3`
    find('legend').textContent = questions[step][0]
    for (const [i, label] of questions[step][1].entries()) {
      find('label' + i).textContent = label
      find('option' + i).checked = answers[step] === i
    }
    find('next').disabled = answers[step] === null
  }
  for (const i of [0, 1]) {
    find('option' + i).onchange = () => {
      event('start')
      answers[step] = i
      find('next').disabled = false
    }
  }
  find('next').onclick = () => {
    step++
    render()
    if (step < questions.length) find('option' + (answers[step] ?? 0)).focus()
  }
  find('back').onclick = () => {
    step--
    render()
    find('option' + (answers[step] ?? 0)).focus()
  }
  render()
}

function checklist({ find, event, t }) {
  const boxes = [...document.querySelectorAll('input[type=checkbox]')]
  function update() {
    const count = boxes.filter(box => box.checked).length
    find('count').textContent = t(`${count} / 3 件完了`, `${count} / 3 complete`)
    find('progress').value = count
    find('ready').hidden = count !== 3
    if (count !== 3) find('guide').hidden = true
    if (count === 3) event('complete')
  }
  boxes.forEach(box => {
    box.onchange = () => {
      event('start')
      update()
    }
  })
  update()
}

function mount(id, lang, setup) {
  const find = key => document.getElementById(key)
  const t = (ja, en) => lang === 'ja' ? ja : en
  const sent = new Set()
  function event(action) {
    if (action !== 'cta_click' && sent.has(action)) return
    sent.add(action)
    document.dispatchEvent(new CustomEvent('cvr-pattern', { detail: { id, action } }))
  }
  find('cta').onclick = () => {
    if (find('guide').hidden) event('cta_click')
    find('guide').hidden = false
    find('guide').focus()
  }
  function clear() {
    find('result').hidden = true
    find('guide').hidden = true
  }
  function show(message) {
    find('answer').textContent = message
    find('result').hidden = false
    find('guide').hidden = true
  }
  function finish(message) {
    event('start')
    show(message)
    event('complete')
  }
  setup({ find, event, t, clear, show, finish })
}

export function demo(pattern, lang, css) {
  const t = (ja, en) => lang === 'ja' ? ja : en
  const follow = (button, body) => `<button id="cta" class="primary">${button}</button>
    <p id="guide" tabindex="-1" hidden>${body}</p>`
  const examples = {
    '001': [calculator, `<h1>${t('月に戻ってくる時間', 'Estimated monthly savings')}</h1>
      <strong class="value"><output id="hours" for="amount"></output> <small>${t('時間', 'hours')}</small></strong>
      <label for="amount">${t('週あたりの作業件数', 'Tasks per week')} · <output for="amount" id="tasks"></output></label>
      <input id="amount" type="range" min="0" max="40" value="10">
      <p class="hint">${t('1か月を4週、1件あたりの短縮を6分とした試算です。', 'Estimate based on a four-week month and six minutes saved per task.')}</p>
      <button id="inspect">${t('計算の内訳を見る', 'Show calculation')}</button>
      <div id="breakdown" hidden><p id="formula" tabindex="-1"></p>${follow(t('自分の条件で比較する', 'Compare with your workflow'), t('同じ作業を導入前後に1件ずつ計り、実測の差を6分の代わりに使って比較します。', 'Time the same task before and after adoption. Replace six minutes with the observed difference.'))}</div>`],
    '009': [diagnosis, `<div id="question"><small id="position"></small><fieldset><legend id="legend"></legend>
      ${[0, 1].map(i => `<label class="choice"><input type="radio" name="answer" id="option${i}"> <span id="label${i}"></span></label>`).join('')}</fieldset>
      <button id="next" class="primary" disabled>${t('次へ', 'Continue')}</button></div>
      <div id="result" hidden><h1>${t('選んだ条件での試し方', 'Your trial plan')}</h1><p id="reason" tabindex="-1"></p><p id="steps"></p>
      ${follow('', '')}</div>
      <button id="back" hidden>${t('前の質問へ', 'Previous question')}</button>
      <details><summary>${t('共通ガイドを読む', 'Read the general guide')}</summary><p>${t('作業を1つ選び、普段の手順と新しい手順で同じ入力を試して結果を比べます。', 'Pick one task. Try the same input with the old and new workflows and compare the results.')}</p></details>`],
    '020': [checklist, `<h1>${t('最初の試運転を準備する', 'Prepare your first run')}</h1><output id="count"></output>
      <progress id="progress" max="3" aria-label="${t('準備の進み具合', 'Setup progress')}"></progress>
      ${[t('見本データを選んだ', 'Choose sample data'), t('期待する結果を決めた', 'Define the expected result'), t('確認する人を決めた', 'Choose a reviewer')].map(item => `<label class="choice"><input type="checkbox"> ${item}</label>`).join('')}
      <p class="hint">${t('自由な順番で確認できます。進捗はこの画面の間だけ保持します。', 'Check in any order. Progress lasts for this view.')}</p><div id="ready" hidden>
      ${follow(t('試運転の手順を見る', 'View the first-run guide'), t('見本データで1回実行し、期待した結果と実際の結果を確認役と照合します。', 'Run the sample once and compare expected and actual results with the reviewer.'))}</div>`]
  }
  const extra = extraDemos[pattern.id]
  const [setup, body] = extra ? [extra.run, extra.view(t)] : examples[pattern.id]
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pattern[lang].name}</title><style>${css}</style><main>${body}</main>
<script>(${mount.toString()})(${JSON.stringify(pattern.id)},${JSON.stringify(lang)},${setup.toString()})</script></html>\n`
}
