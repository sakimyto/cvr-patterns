import { panel, button, select, checks } from './ui.mjs'

export const valueDemos = {
  '002': {
    view: (t) =>
      panel(
        t('月の料金を比べる', 'Compare monthly bills'),
        `<p>${t('見本料金：従量は1回20円、定額は月1,000円。', 'Example rates: ¥20 per use or ¥1,000 per month.')}</p>
      <label for="uses">${t('月の使用回数', 'Monthly uses')}</label><input id="uses" type="range" min="0" max="100" value="25">
      <output id="bill" for="uses"></output><br>${button('compare', t('条件を比較する', 'Compare plans'))}`,
        t('請求条件を確認する', 'Check billing terms'),
        t(
          '実際の単価、最低料金、対象期間を料金表と照合します。',
          'Verify actual unit rates, minimum charges and billing period.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      const usage = find('uses')
      function update() {
        const total = Number(usage.value) * 20
        find('bill').textContent = t(
          `${usage.value}回：従量 ${total}円 ／ 定額 1,000円`,
          `${usage.value} uses: metered ¥${total} / flat ¥1,000`,
        )
      }
      usage.oninput = () => {
        event('start')
        clear()
        update()
      }
      find('compare').onclick = () => {
        const n = Number(usage.value)
        finish(
          n === 50
            ? t('50回で同額です。', 'Both plans cost the same at 50 uses.')
            : n < 50
              ? t('50回未満では従量が安くなります。', 'Metered costs less below 50 uses.')
              : t('50回を超えると定額が安くなります。', 'Flat costs less above 50 uses.'),
        )
      }
      update()
    },
  },
  '003': {
    view: (t) =>
      panel(
        t('依頼の経路を試す', 'Try a request route'),
        button('direct', t('確認不要', 'Direct')) +
          button('review', t('要確認', 'Review required')) +
          '<ol id="route"></ol>',
        t('担当の割り当て方を見る', 'Inspect ownership'),
        t(
          '各工程に担当を1人割り当て、確認が必要な条件を明記します。',
          'Assign one owner per step and write down the review condition.',
        ),
      ),
    run: ({ find, t, finish }) => {
      for (const mode of ['direct', 'review'])
        find(mode).onclick = () => {
          const steps = [
            t('受信', 'Receive'),
            ...(mode === 'review' ? [t('責任者が確認', 'Owner reviews')] : []),
            t('担当者が処理', 'Operator handles request'),
          ]
          find('route').replaceChildren(
            ...steps.map((text) => {
              const li = document.createElement('li')
              li.textContent = text
              return li
            }),
          )
          for (const id of ['direct', 'review'])
            find(id).setAttribute('aria-pressed', String(id === mode))
          finish(
            mode === 'review'
              ? t('確認後に担当者へ届きます。', 'The operator receives the request after review.')
              : t('担当者に直接届きます。', 'The operator receives the request directly.'),
          )
        }
    },
  },
  '004': {
    view: (t) =>
      panel(
        t('どこで作業が止まりますか？', 'Where does work slow down?'),
        button('search', t('資料を探す', 'Finding files')) +
          button('rework', t('差し戻し', 'Rework')) +
          `<dl id="pair" hidden><dt>${t('変更前', 'Before')}</dt><dd id="before"></dd><dt>${t('変更後の例', 'Example after')}</dt><dd id="after"></dd></dl>`,
        t('自分の手順と照合する', 'Check your workflow'),
        t(
          '同じ作業を1件選び、変更前後で消える工程と増える工程を書き出します。',
          'Choose one job and list steps removed and steps added.',
        ),
      ),
    run: ({ find, t, finish }) => {
      const cases = {
        search: [
          t('依頼文から添付ファイルを探す。', 'Search messages for an attachment.'),
          t('依頼カードから資料を開く。', 'Open the file from the request card.'),
        ],
        rework: [
          t('不足項目を後で聞き直す。', 'Ask for missing details after submission.'),
          t('依頼時に必要項目を確認する。', 'Check required details at intake.'),
        ],
      }
      for (const [id, [before, after]] of Object.entries(cases))
        find(id).onclick = () => {
          find('before').textContent = before
          find('after').textContent = after
          find('pair').hidden = false
          finish(find(id).textContent)
        }
    },
  },
  '005': {
    view: (t) =>
      panel(
        t('今週行う作業を選ぶ', 'Select this week’s tasks'),
        checks([
          t('集計 15分', 'Summarize · 15 min'),
          t('転記 10分', 'Transcribe · 10 min'),
          t('照合 5分', 'Reconcile · 5 min'),
        ]) +
          '<output id="total"></output><br>' +
          button('inspect', t('合計を確認', 'Review total')),
        t('実測の取り方を見る', 'Time an actual task'),
        t(
          '次回の開始・終了時刻を記録し、例の分数を置き換えます。',
          'Record start and end times next time and replace the sample minutes.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      function update() {
        const sum = [15, 10, 5].reduce(
          (n, minutes, i) => n + (find('item' + i).checked ? minutes : 0),
          0,
        )
        find('total').textContent = t(`週 ${sum}分`, `${sum} minutes per week`)
      }
      for (const box of document.querySelectorAll('input'))
        box.onchange = () => {
          event('start')
          clear()
          update()
        }
      find('inspect').onclick = () => finish(find('total').textContent)
      update()
    },
  },
  '006': {
    view: (t) =>
      panel(
        t('重複行を整理する', 'Remove duplicate lines'),
        `<label for="sample">${t('1行に1項目', 'One item per line')}</label><textarea rows="3" id="sample">${t('集計\n転記\n集計', 'Summarize\nTranscribe\nSummarize')}</textarea>
      ${button('run', t('例を処理', 'Run sample'))}${button('reset', t('元の例へ戻す', 'Restore sample'))}<p id="message" role="status"></p><pre id="output"></pre>`,
        t('自分の見本で確かめる', 'Check a sample of your own'),
        t(
          '機密情報を含まない数行で、順序と残る項目を確かめます。',
          'Try a few nonsensitive lines and check order and retained items.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      const field = find('sample')
      function edit() {
        clear()
        find('output').textContent = ''
        find('message').textContent = ''
      }
      field.oninput = () => {
        event('start')
        edit()
      }
      find('reset').onclick = () => {
        field.value = field.defaultValue
        edit()
        field.focus()
      }
      find('run').onclick = () => {
        event('start')
        const rows = [
          ...new Set(
            field.value
              .split(/\r?\n/)
              .map((row) => row.trim())
              .filter(Boolean),
          ),
        ]
        if (!rows.length) {
          edit()
          find('message').textContent = t('1行以上入力してください。', 'Enter at least one line.')
          return
        }
        find('output').textContent = rows.join('\n')
        finish(t(`${rows.length}項目を残しました。`, `Retained ${rows.length} items.`))
      }
    },
  },
  '007': {
    view: (t) =>
      panel(
        t('重視する条件を比べる', 'Compare your priorities'),
        select('priority', t('重視する軸', 'Priority'), [
          ['', t('選択してください', 'Choose a priority')],
          ['load', t('初期設定', 'Setup')],
          ['review', t('確認工程', 'Review')],
        ]) +
          `<table><thead><tr><th>${t('条件', 'Criterion')}</th><th>${t('手動', 'Manual')}</th><th>${t('テンプレート', 'Template')}</th></tr></thead><tbody>
      <tr id="load"><th>${t('初期設定', 'Setup')}</th><td>${t('不要', 'None')}</td><td>${t('初回に登録', 'Configure once')}</td></tr>
      <tr id="review"><th>${t('確認工程', 'Review')}</th><td>${t('毎回記入', 'Write each time')}</td><td>${t('共通欄を確認', 'Check shared fields')}</td></tr></tbody></table>`,
        t('比較条件を決める', 'Choose a comparison task'),
        t(
          '同じ入力を両方式で試し、選んだ条件にかかる作業を記録します。',
          'Try the same input with both approaches and record the effort for your criterion.',
        ),
      ),
    run: ({ find, t, clear, finish }) => {
      find('priority').onchange = (e) => {
        const key = e.target.value
        for (const id of ['load', 'review']) find(id).dataset.active = String(id === key)
        if (!key) {
          clear()
          return
        }
        finish(
          t('選択した行：', 'Selected row: ') +
            [...find(key).cells].map((cell) => cell.textContent).join(' / '),
        )
      }
    },
  },
  '008': {
    view: (t) =>
      panel(
        t('同じ作業の待ち時間', 'Waiting for the same task'),
        `<p>${t('例示用の時間：通常8秒、短縮後3秒。', 'Illustrative times: standard 8 seconds, shortened 3 seconds.')}</p>
      <label>${t('通常', 'Standard')} <progress id="slow" max="8" value="0"></progress></label>
      <label>${t('短縮後', 'Shortened')} <progress id="fast" max="3" value="0"></progress></label>
      ${button('play', t('同時に再生', 'Play both'))}${button('skip', t('すぐ結果を見る', 'Show result now'))}`,
        t('実測と比べる', 'Compare measured times'),
        t(
          '同じ量の作業で開始と終了を計り、差を見本と比較します。',
          'Time equal workloads from start to finish and compare the difference.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      let timer
      function end() {
        clearInterval(timer)
        find('slow').value = 8
        find('fast').value = 3
        finish(t('見本では5秒の差です。', 'The example differs by 5 seconds.'))
      }
      find('skip').onclick = end
      find('play').onclick = () => {
        clearInterval(timer)
        clear()
        event('start')
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          end()
          return
        }
        find('slow').value = 0
        find('fast').value = 0
        const start = performance.now()
        timer = setInterval(() => {
          const elapsed = (performance.now() - start) / 1000
          find('fast').value = Math.min(3, elapsed)
          find('slow').value = Math.min(8, elapsed)
          if (elapsed >= 8) end()
        }, 100)
      }
      window.addEventListener('pagehide', () => clearInterval(timer))
    },
  },
}
