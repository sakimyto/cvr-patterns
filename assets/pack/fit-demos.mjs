import { panel, button, select, checks } from './ui.mjs'
export const fitDemos = {
  '010': {
    view: (t) =>
      panel(
        t('試運転の準備度', 'Trial readiness'),
        checks([
          t('見本がある', 'Sample ready'),
          t('成功条件がある', 'Success criterion ready'),
          t('確認役がいる', 'Reviewer available'),
        ]) + button('score', t('結果を見る', 'See score')),
        t('準備の進め方', 'Plan preparation'),
        t(
          '未準備の項目を1つだけ次の作業にします。すべて揃ったらサンプル1件を試します。',
          'Prepare one missing item next. If all are ready, try a single sample.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      const items = [...document.querySelectorAll('input')]
      items.forEach((el) => {
        el.onchange = () => {
          event('start')
          clear()
        }
      })
      find('score').onclick = () => {
        const missing = items.filter((el) => !el.checked)
        finish(
          `${3 - missing.length} / 3 · ` +
            (missing.length
              ? t('次の確認：', 'Next check: ') + missing[0].labels[0].textContent.trim()
              : t('試運転へ進めます。', 'Ready for a trial.')),
        )
      }
    },
  },
  '011': {
    view: (t) =>
      panel(
        t('立場別の導入ガイド', 'Onboarding by role'),
        `<div role="tablist" aria-label="${t('立場', 'Role')}"><button role="tab" id="operator" aria-controls="role-panel">${t('担当者', 'Operator')}</button><button role="tab" id="admin" aria-controls="role-panel">${t('管理者', 'Administrator')}</button></div>
      <div role="tabpanel" id="role-panel"><p id="role-copy"></p>${button('confirm', t('手順を確認', 'Review steps'))}</div>`,
        t('確認項目を開く', 'Open role checks'),
        '',
      ),
    run: ({ find, t, event, clear, finish }) => {
      const tabs = [...document.querySelectorAll('[role=tab]')]
      let active = 0
      function selectRole(i) {
        active = i
        clear()
        tabs.forEach((tab, j) => {
          tab.tabIndex = j === i ? 0 : -1
          tab.setAttribute('aria-selected', String(j === i))
        })
        find('role-panel').setAttribute('aria-labelledby', tabs[i].id)
        find('role-copy').textContent = i
          ? t(
              '管理者は試用範囲と確認役を決めます。',
              'Administrators define the trial scope and reviewer.',
            )
          : t('担当者は見本を1件処理します。', 'Operators process one sample.')
        find('guide').textContent = i
          ? t('試す人数と対象データを記録します。', 'List permitted participants and data.')
          : t(
              '入力と結果を並べ、違いを1行記録します。',
              'Compare input and output and record one difference.',
            )
      }
      tabs.forEach((tab, i) => {
        tab.onclick = () => {
          event('start')
          selectRole(i)
        }
        tab.onkeydown = (e) => {
          const next = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 }[e.key]
          if (next === undefined) return
          e.preventDefault()
          event('start')
          selectRole(next)
          tabs[next].focus()
        }
      })
      find('confirm').onclick = () =>
        finish(tabs[active].textContent + ' · ' + find('role-copy').textContent)
      selectRole(0)
    },
  },
  '012': {
    view: (t) =>
      panel(
        t('試用条件を2問で整理', 'Plan a trial in two steps'),
        `<section id="first"><p>1 / 2</p>${select('purpose', t('用途', 'Purpose'), [
          ['', t('選択してください', 'Choose')],
          ['report', t('週報', 'Weekly report')],
          ['handoff', t('引き継ぎ', 'Handoff')],
        ])}${button('next', t('次へ', 'Continue'))}</section>
      <section id="second" hidden><p>2 / 2</p><label for="people">${t('人数（1〜100人）', 'Team size (1–100)')}</label><input id="people" type="number" min="1" max="100" required>
      ${button('back', t('前の回答へ', 'Back'))}${button('review', t('回答を確認', 'Review answers'))}</section>`,
        t('試用メモを作る', 'Prepare a trial note'),
        t(
          '選んだ用途で誰が1件目を担当するか決めます。',
          'Choose the person who will try the first case for this purpose.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      const purpose = find('purpose'),
        people = find('people')
      find('next').disabled = true
      purpose.onchange = () => {
        event('start')
        clear()
        find('next').disabled = !purpose.value
      }
      find('next').onclick = () => {
        find('first').hidden = true
        find('second').hidden = false
        people.focus()
      }
      find('back').onclick = () => {
        clear()
        find('first').hidden = false
        find('second').hidden = true
        purpose.focus()
      }
      people.oninput = clear
      find('review').onclick = () => {
        if (!people.reportValidity()) return
        finish(purpose.selectedOptions[0].textContent + ' · ' + people.value + t('人', ' people'))
      }
    },
  },
  '013': {
    view: (t) =>
      panel(
        t('依頼カードのプレビュー', 'Preview a request card'),
        `<label for="subject">${t('件名', 'Title')}</label><input id="subject" type="text" maxlength="80"><label for="owner">${t('担当（任意）', 'Owner (optional)')}</label><input id="owner" type="text" maxlength="60">
      <p id="preview" class="card-text" aria-live="polite"></p>${button('confirm', t('カードを確認', 'Confirm card'))}`,
        t('表示を点検する', 'Inspect the card'),
        t(
          '長い件名と未割当の担当が読みやすいか確認します。',
          'Check that a long title and an unassigned owner are readable.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      function render() {
        const title = find('subject').value.trim(),
          owner = find('owner').value.trim()
        find('preview').textContent =
          (title || t('（件名の見本）', '(sample title)')) +
          '\n' +
          t('担当：', 'Owner: ') +
          (owner || t('未割当', 'Unassigned'))
        find('confirm').disabled = !title
      }
      for (const input of document.querySelectorAll('input'))
        input.oninput = () => {
          event('start')
          clear()
          render()
        }
      find('confirm').onclick = () => finish(find('preview').textContent)
      render()
    },
  },
  '014': {
    view: (t) =>
      panel(
        t('気になる条件を確認', 'Explore common concerns'),
        select('filter', t('質問の分類', 'Question category'), [
          ['all', t('すべて', 'All')],
          ['cost', t('費用', 'Cost')],
          ['data', t('データ', 'Data')],
        ]) +
          `<details data-topic="cost"><summary>${t('追加費用はかかる？', 'Are there extra fees?')}</summary><p>${t('この見本は無料です。実際の契約では従量費用の有無を確認します。', 'This example is free. Check for metered fees in a real contract.')}</p></details>
      <details data-topic="data"><summary>${t('入力はどこに残る？', 'Where does input remain?')}</summary><p>${t('この見本は回答を保存しません。導入時は保管場所と削除手順を確認します。', 'This example stores no answers. Check storage location and deletion steps before adoption.')}</p></details>`,
        t('確認リストに加える', 'Add a review item'),
        t(
          '選んだ質問と根拠になる文書を並べて確認します。',
          'Pair the chosen question with the document that supports its answer.',
        ),
      ),
    run: ({ find, event, clear, finish }) => {
      const rows = [...document.querySelectorAll('details')]
      find('filter').onchange = (e) => {
        event('start')
        clear()
        for (const row of rows) {
          row.open = false
          row.hidden = !['all', row.dataset.topic].includes(e.target.value)
        }
      }
      for (const row of rows)
        row.ontoggle = () => {
          if (row.open && !row.hidden) {
            for (const other of rows) if (other !== row) other.open = false
            finish(row.querySelector('summary').textContent)
          } else if (!rows.some((item) => item.open && !item.hidden)) clear()
        }
    },
  },
  '015': {
    view: (t) =>
      panel(
        t('何が試用の障壁ですか？', 'What is blocking a trial?'),
        select('blocker', t('気になる点', 'Blocker'), [
          ['', t('選んでください', 'Choose')],
          ['data', t('データを用意できない', 'No suitable data')],
          ['time', t('時間を確保できない', 'Limited time')],
        ]) +
          `<div id="mitigation" hidden><p id="plan"></p>${button('try', t('この方法で試す', 'Try this approach'))}</div>`,
        t('最初の確認手順', 'First verification step'),
        '',
      ),
    run: ({ find, t, event, clear, finish }) => {
      const plans = {
        data: [
          t('架空の入力を1件だけ用意します。', 'Prepare one synthetic input.'),
          t(
            '個人情報を含まない短い例を作り、期待する結果と照合します。',
            'Create one nonpersonal example and check its expected output.',
          ),
        ],
        time: [
          t('5分で終わる1工程に絞ります。', 'Limit the trial to one five-minute step.'),
          t(
            '開始と終了を記録し、残りの確認は次回に回します。',
            'Record start and finish and defer other checks to another session.',
          ),
        ],
      }
      find('blocker').onchange = (e) => {
        event('start')
        clear()
        const plan = plans[e.target.value]
        find('mitigation').hidden = !plan
        if (plan) {
          find('plan').textContent = plan[0]
          find('guide').textContent = plan[1]
        }
      }
      find('try').onclick = () => finish(find('plan').textContent)
    },
  },
  '016': {
    view: (t) =>
      panel(
        t('入力の準備状況', 'Form readiness'),
        `<label for="purpose">${t('用途（必須）', 'Purpose (required)')}</label><input type="text" id="purpose" required maxlength="80">
      <label for="size">${t('人数（1〜100、必須）', 'Team size (1–100, required)')}</label><input id="size" required type="number" min="1" max="100">
      <label for="note">${t('メモ（任意）', 'Note (optional)')}</label><input type="text" id="note" maxlength="80">
      <output id="count"></output><progress id="progress" max="2" value="0" aria-label="${t('入力済み', 'Completed fields')}"></progress>${button('review', t('入力を確認', 'Review fields'))}`,
        t('確認手順を見る', 'View review steps'),
        t(
          '入力した用途と人数が試したい条件に合うか確かめます。',
          'Check that the purpose and team size match your trial.',
        ),
      ),
    run: ({ find, t, event, clear, finish }) => {
      function update() {
        const count = Number(Boolean(find('purpose').value.trim())) + Number(find('size').validity.valid)
        find('count').textContent = t(
          `必須 ${count}/2（${count * 50}%）`,
          `Required ${count}/2 (${count * 50}%)`,
        )
        find('progress').value = count
        find('review').disabled = count !== 2
      }
      for (const input of document.querySelectorAll('input'))
        input.oninput = () => {
          event('start')
          clear()
          update()
        }
      find('review').onclick = () =>
        finish(find('purpose').value.trim() + ' · ' + find('size').value + t('人', ' people'))
      update()
    },
  },
}
