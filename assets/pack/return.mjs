import { entry } from './specs.mjs'
const followUp = (id, fields) => entry(id, 'return', fields)
export const returnPatterns = [
  followUp('017', {
    name: ['スクラッチ特典カード', 'Scratch-to-reveal resource'],
    summary: [
      'カードをこするかボタンを押すと、見本チェックシートの内容が現れる。',
      'Scratch the cover or press a button to reveal a sample checklist.',
    ],
    problem: [
      '試用後に使える特典の中身を見落としやすい。',
      'Visitors overlook a practical resource available after a trial.',
    ],
    flow: [
      'カードの4区画をこするか「すぐ開く」を押し、全員に同じ見本を表示する。',
      'Scratch four cells or choose immediate reveal to display the same resource for everyone.',
    ],
    complete: ['特典の中身が開いた', 'when the resource is revealed'],
    reconsider: [
      '直接表示した場合より資料の利用が減るなら開封操作を省く。',
      'Remove the reveal interaction if direct display produces more resource use.',
    ],
    guard: [
      '抽選・希少性・個人情報入力を使わず、キーボードでも即時に開ける。',
      'Offer instant keyboard access without chance, scarcity claims or data collection.',
    ],
  }),
  followUp('018', {
    name: ['理解ステップの追加例', 'Comprehension checkpoint'],
    summary: [
      '短い説明を読んで答え、理由と追加の練習例を開く。',
      'Answer a short comprehension check to see reasoning and a practice example.',
    ],
    problem: [
      '読んだだけでは、説明を自分で使えるか確かめにくい。',
      'Reading an explanation gives little evidence of understanding.',
    ],
    flow: [
      '説明を読む → 答えを選ぶ → 再挑戦または練習例を開く。基本手順は常に表示する。',
      'Read the rule, choose an answer, then retry or open a practice example. Keep core instructions visible.',
    ],
    complete: ['理由を理解して正しい例を選んだ', 'when the correct example is selected'],
    reconsider: [
      '正解しても実作業で誤りが多い場合は、問いと実作業の対応を見直す。',
      'Replace the question if correct answers fail to translate into accurate real work.',
    ],
    guard: [
      '誤答に理由を添え、必須機能を正解の報酬にしない。',
      'Explain incorrect answers and keep essential features available.',
    ],
  }),
  followUp('019', {
    name: ['目標進捗バー', 'Goal progress tracker'],
    summary: [
      '自分で決めた目標件数に対し、実施数と残数を確かめる。',
      'Set a target and track completed and remaining work.',
    ],
    problem: [
      'どこまで試せば評価できるかの区切りがない。',
      'A trial lacks a clear stopping point for evaluation.',
    ],
    flow: [
      '目標を決め、試した数を増減。到達時に振り返りを開ける。目標を変えても実績を保つ。',
      'Set a target and adjust completed trials. At the target, review the outcome. Changing the target keeps the work count.',
    ],
    complete: ['初めて自分の目標に達した', 'when the personal target is first reached'],
    reconsider: [
      '件数の達成が成果の質を損なっていないか、振り返りの内容を見る。',
      'Check reflection quality for signs that hitting a count displaces meaningful work.',
    ],
    guard: [
      '達成数は取り消せる。目標未達を失敗と扱わない。',
      'Support undo without treating an unfinished target as failure.',
    ],
  }),
  followUp('021', {
    name: ['次の一手を1案引く', 'Draw one next step'],
    summary: [
      '小さな候補から1案だけ引き、選び直すか試し方を読む。',
      'Draw one small action, redraw or inspect its instructions.',
    ],
    problem: [
      '同じくらい良さそうな候補から最初の1つを選べない。',
      'Several reasonable choices make it hard to begin.',
    ],
    flow: [
      '1案を引く → 試し方を読む、または前と異なる案を引く。全候補も確認できる。',
      'Draw one action, inspect its instructions or draw a different suggestion. Keep all options available.',
    ],
    complete: ['最初の案を表示した', 'when the first suggestion appears'],
    reconsider: [
      '引き直しばかりで実行につながらない場合は候補を絞り直す。',
      'Refine the pool when repeated redraws rarely lead to an action.',
    ],
    guard: [
      '推薦順位や効果を装わず、いつでも別の案を選べる。',
      'Label the draw as a suggestion and allow a different choice.',
    ],
  }),
  followUp('022', {
    name: ['離脱前の任意1問', 'Optional exit question'],
    summary: [
      '自分で終了を選んだときだけ、保留の理由に応じた手順を案内する。',
      'Offer optional help after a visitor explicitly chooses to finish.',
    ],
    problem: [
      'あとで検討したい人に、再開の手がかりが残らない。',
      'Visitors who pause have no clear way to resume.',
    ],
    flow: [
      '終了を選ぶ → 任意の理由を1つ選んで手順を見る、または未回答で終了。再開もできる。',
      'Choose to finish, optionally select one reason for guidance, or leave unanswered. Allow restarting.',
    ],
    complete: ['選んだ理由の手順を表示した', 'when guidance for a selected reason appears'],
    reconsider: [
      '終了に要する時間や不満が増えたら質問を取り除く。',
      'Remove the question if it slows departure or increases complaints.',
    ],
    guard: [
      '戻る・閉じる操作を横取りしない。回答を記録・送信しない。',
      'Never intercept browser back or close. Do not store or transmit the answer.',
    ],
  }),
  followUp('023', {
    name: ['持ち帰り診断結果カード', 'Takeaway decision card'],
    summary: [
      '選んだ課題と次の確認事項を、社内で読めるテキストにする。',
      'Create a text card with the selected issue and the next check for colleagues.',
    ],
    problem: [
      '診断後、判断材料を別の人と確認できない。',
      'A stakeholder cannot easily review the result after the session.',
    ],
    flow: [
      '課題を選ぶ → 要点をカードで確認 → 内容をローカルのテキストファイルへ保存。',
      'Select a concern, inspect the decision card and download the same content as a text file.',
    ],
    complete: ['持ち帰るカードを生成した', 'when the decision card is generated'],
    reconsider: [
      '保存数に比べて再検討が少ないなら、次の判断に必要な項目を聞く。',
      'If saved cards seldom lead to further review, identify the missing decision details.',
    ],
    guard: [
      '外部共有を自動実行せず、保存する文面を先に見せる。',
      'Preview the exact text and let the user decide whether to share it.',
    ],
  }),
  followUp('024', {
    name: ['復帰できるスタンプ帳', 'Return-friendly stamp log'],
    summary: [
      '今日の実践を記録し、間が空いた後も過去の記録から再開する。',
      'Record a practice day and resume with previous stamps intact after a break.',
    ],
    problem: [
      '連続日数が途切れると、それまでの記録まで無意味に感じる。',
      'Breaking a streak can make previous effort feel wasted.',
    ],
    flow: [
      '当日分を1回記録する → 再訪して日付一覧を確認 → 次の実践を決める。当日分を取り消せる。',
      'Stamp today once, return to review saved dates and plan another practice. Today’s stamp can be undone.',
    ],
    complete: ['当日分を新しく記録した', 'when a new stamp is added for today'],
    reconsider: [
      '記録数だけが増えて実践を振り返れないなら、スタンプを見直す。',
      'Revisit the log if stamp counts increase without supporting reflection.',
    ],
    guard: [
      'この端末に日付だけを保存する。休んだ日で過去のスタンプを消さない。',
      'Store only local dates on this device and preserve stamps after missed days.',
    ],
  }),
]
