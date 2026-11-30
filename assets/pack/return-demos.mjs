import { panel, button, select } from './ui.mjs'
export const returnDemos = {
  '017': {
    view: (t) =>
      panel(
        t('試用チェックシートを開く', 'Reveal a trial checklist'),
        `<p>${t('4マスをこするか、ボタンで同じシートを開けます。', 'Scratch four cells or open the same sheet with the button.')}</p>
      <div class="scratch" id="cover" aria-hidden="true">${'<span></span>'.repeat(12)}</div>${button('reveal', t('すぐ開く', 'Reveal now'))}`,
        t('シートの使い方', 'Use the checklist'),
        t(
          '各項目を1行ずつ記入し、試運転の後で期待値と結果を比べます。',
          'Fill one line per item and compare expected and actual outcomes after the trial.',
        ),
      ),
    run: ({ find, t, event, finish }) => {
      const cover = find('cover'),
        opened = new Set()
      function reveal() {
        cover.hidden = true
        find('reveal').hidden = true
        finish(
          t(
            'チェックシート：見本データ／期待した結果／実際の結果',
            'Checklist: sample data / expected result / actual result',
          ),
        )
        find('cta').focus()
      }
      function scratch(e) {
        const cell = document.elementFromPoint(e.clientX, e.clientY)
        if (cell?.parentElement !== cover) return
        event('start')
        opened.add(cell)
        cell.classList.add('open')
        if (opened.size >= 4) reveal()
      }
      cover.onpointerdown = (e) => {
        cover.setPointerCapture(e.pointerId)
        scratch(e)
      }
      cover.onpointermove = (e) => {
        if (cover.hasPointerCapture(e.pointerId)) scratch(e)
      }
      find('reveal').onclick = reveal
    },
  },
  '018': {
    view: (t) =>
      panel(
        t('公平に比べるには？', 'What makes a fair comparison?'),
        `<p>${t('基本手順：同じ入力で2つの手順を試し、結果を比べます。', 'Core steps: try both workflows with the same input and compare results.')}</p>
      ${button('different', t('別の入力で試す', 'Use different inputs'))}${button('same', t('同じ入力で試す', 'Use the same input'))}<p id="feedback" role="status"></p>`,
        t('追加の練習例を見る', 'Open the practice example'),
        t(
          '同じ週報を手入力とテンプレートで作り、誤りと所要時間を比べます。',
          'Prepare the same report manually and with a template; compare errors and time.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      find('different').onclick = () => {
        event('start')
        clear()
        find('feedback').textContent = t(
          '入力も変えると、手順による差を切り分けられません。もう一度選べます。',
          'Changing the input obscures the workflow difference. Try again.',
        )
      }
      find('same').onclick = () => {
        find('feedback').textContent = ''
        finish(
          t(
            '同じ入力なら手順の差を確認できます。',
            'The same input makes workflow differences easier to see.',
          ),
        )
      }
    },
  },
  '019': {
    view: (t) =>
      panel(
        t('試す件数を決める', 'Set a trial target'),
        select('goal', t('目標件数', 'Trial target'), [
          ['3', '3'],
          ['5', '5'],
        ]) +
          `<output id="count"></output><progress id="progress" max="3" value="0" aria-label="${t('目標達成度', 'Goal progress')}"></progress>
      ${button('add', t('1件試した', 'Add one trial'))}${button('undo', t('1件戻す', 'Undo one trial'))}`,
        t('試行を振り返る', 'Review the trials'),
        t(
          'できた点と気になる点を1つずつ書き、次の検証を決めます。',
          'Write one success and one concern, then choose the next check.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      let count = 0
      function update() {
        const goal = Number(find('goal').value)
        find('progress').max = goal
        find('progress').value = Math.min(count, goal)
        find('count').textContent = t(
          `実施 ${count}件 ／ 残り ${Math.max(0, goal - count)}件`,
          `${count} completed / ${Math.max(0, goal - count)} remaining`,
        )
        find('undo').disabled = count === 0
        if (count >= goal) finish(t('目標に達しました。', 'Target reached.'))
        else clear()
      }
      find('add').onclick = () => {
        event('start')
        count++
        update()
      }
      find('undo').onclick = () => {
        count--
        update()
      }
      find('goal').onchange = () => {
        event('start')
        update()
      }
      update()
    },
  },
  '021': {
    view: (t) =>
      panel(
        t('次に試すことを1つ選ぶ', 'Choose one thing to try'),
        button('draw', t('1案を引く', 'Draw an idea')) +
          `<details><summary>${t('全3案から選ぶ', 'Choose from all three')}</summary>
      ${button('idea0', t('見本を用意', 'Prepare a sample'))}${button('idea1', t('時間を計る', 'Time one task'))}${button('idea2', t('違いを記録', 'Record a difference'))}</details>`,
        t('この案を試す', 'Try this idea'),
        '',
      ),
    run: ({ find, t, finish }) => {
      const steps = [
        t('個人情報を含まない見本を1件作ります。', 'Prepare one nonpersonal sample.'),
        t('作業1件の開始・終了時刻を記録します。', 'Record the start and end of one task.'),
        t(
          '期待と実際の結果の違いを1行書きます。',
          'Write one difference between the expected and actual outcome.',
        ),
      ]
      let previous = -1
      function choose(i) {
        previous = i
        find('guide').textContent = steps[i]
        finish(find('idea' + i).textContent)
      }
      find('draw').onclick = () => {
        const pool = [0, 1, 2].filter((i) => i !== previous)
        choose(pool[Math.floor(Math.random() * pool.length)])
      }
      steps.forEach((_, i) => {
        find('idea' + i).onclick = () => choose(i)
      })
    },
  },
  '022': {
    view: (t) =>
      panel(
        t('今回の検討を終える', 'Finish this review'),
        button('leave', t('今日はここまで', 'Finish for today')) +
          `<div id="question" hidden><p>${t('保留の理由があれば、次に読む手順を選べます。', 'Optionally choose a reason to see a next step.')}</p>
      ${button('cost', t('費用を確認したい', 'Check cost'))}${button('team', t('チームと相談したい', 'Ask my team'))}${button('skip', t('回答せず終了', 'Finish without answering'))}</div>
      <p id="status" role="status"></p><button id="resume" hidden>${t('再開する', 'Resume')}</button>`,
        t('次回の手順を見る', 'See the next step'),
        '',
      ),
    run: ({ find, t, event, clear, finish }) => {
      find('leave').onclick = () => {
        event('start')
        find('leave').hidden = true
        find('question').hidden = false
        find('cost').focus()
      }
      const routes = {
        cost: t(
          '利用量をメモし、料金表の対象プランで試算します。',
          'Note expected usage and check the relevant rate.',
        ),
        team: t(
          '判断に必要な条件を1つ選び、相談相手と確認します。',
          'Agree on one decision criterion with a teammate.',
        ),
      }
      for (const [id, guide] of Object.entries(routes))
        find(id).onclick = () => {
          find('guide').textContent = guide
          finish(find(id).textContent)
        }
      find('skip').onclick = () => {
        clear()
        find('question').hidden = true
        find('resume').hidden = false
        find('status').textContent = t(
          '終了しました。回答は保存していません。',
          'Finished. No answer was saved.',
        )
        find('resume').focus()
      }
      find('resume').onclick = () => {
        find('status').textContent = ''
        find('resume').hidden = true
        find('leave').hidden = false
        find('leave').focus()
      }
    },
  },
  '023': {
    view: (t) =>
      panel(
        t('判断材料を持ち帰る', 'Take a decision card with you'),
        select('concern', t('次に確認したい課題', 'Issue to review'), [
          ['time', t('作業時間', 'Time spent')],
          ['quality', t('成果の品質', 'Output quality')],
        ]) +
          button('make', t('カードを作る', 'Build card')) +
          '<pre id="card"></pre>',
        t('テキストを保存', 'Download text'),
        t('表示したカードをテキストファイルにしました。', 'The displayed card is ready as a text file.'),
      ),
    run: ({ find, t, event, clear, finish }) => {
      const concern = find('concern')
      concern.onchange = () => {
        event('start')
        clear()
        find('card').textContent = ''
      }
      find('make').onclick = () => {
        const step =
          concern.value === 'time'
            ? t('同じ入力の所要時間を計る。', 'Time the same input.')
            : t('同じ見本で誤りの数を比べる。', 'Compare error counts on the same sample.')
        find('card').textContent =
          t('検討カード', 'Decision card') + '\n' + concern.selectedOptions[0].textContent + '\n' + step
        finish(t('この内容を保存します。', 'The file will contain the text above.'))
      }
      find('cta').onclick = () => {
        const url = URL.createObjectURL(
          new Blob([find('card').textContent], { type: 'text/plain;charset=utf-8' }),
        )
        const link = document.createElement('a')
        link.href = url
        link.download = 'decision-card.txt'
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        event('cta_click')
        find('guide').hidden = false
        find('guide').focus()
      }
    },
  },
  '024': {
    view: (t) =>
      panel(
        t('実践した日を残す', 'Keep your practice days'),
        `<p>${t('記録するのはこの端末の日付だけです。休んでも過去の記録は残ります。', 'Only dates are saved on this device. Missed days do not erase previous stamps.')}</p>
      <p id="days"></p>${button('stamp', t('今日の分を記録', 'Stamp today'))}${button('undo', t('今日の分を取り消す', 'Undo today'))}<p id="storage" role="status"></p>`,
        t('次の実践を決める', 'Plan another practice'),
        t(
          '次に試す小さな作業を1つ選びます。日付は自由に決められます。',
          'Choose one small task and any date for your next practice.',
        ),
      ),
    run: ({ find, t, event, clear, finish, show }) => {
      const key = 'cvr-patterns:024:days:v1'
      let days = []
      const localOnly = () => {
        find('storage').textContent = t(
          '端末に保存できないため、この画面の間だけ記録します。',
          'Device storage is unavailable. Stamps last for this view only.',
        )
      }
      const validDays = (value) =>
        Array.isArray(value)
          ? [
              ...new Set(value.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))),
            ].sort()
          : []
      function load() {
        try {
          days = validDays(JSON.parse(localStorage.getItem(key) || '[]'))
        } catch {
          localOnly()
        }
      }
      function today() {
        const d = new Date()
        return [
          d.getFullYear(),
          String(d.getMonth() + 1).padStart(2, '0'),
          String(d.getDate()).padStart(2, '0'),
        ].join('-')
      }
      function render() {
        const stamped = days.includes(today())
        find('days').textContent = days.join(' · ') || t('記録はまだありません。', 'No stamps yet.')
        find('stamp').disabled = stamped
        find('undo').disabled = !stamped
        if (stamped) show(t('今日の分を記録済みです。', 'Today is stamped.'))
        else clear()
      }
      function save() {
        try {
          localStorage.setItem(key, JSON.stringify(days))
        } catch {
          localOnly()
        }
        render()
      }
      find('stamp').onclick = () => {
        const date = today()
        if (days.includes(date)) return
        days.push(date)
        days.sort()
        save()
        finish(t('今日の分を記録しました。', 'Today’s stamp was added.'))
      }
      find('undo').onclick = () => {
        event('start')
        days = days.filter((d) => d !== today())
        save()
      }
      window.addEventListener('storage', (e) => {
        if (e.key === key || e.key === null) {
          load()
          render()
        }
      })
      window.addEventListener('focus', render)
      load()
      render()
    },
  },
}
