import { entry } from './specs.mjs'
const value = (id, fields) => entry(id, 'value', fields)
export const valuePatterns = [
  value('002', {
    name: ['利用量連動プラン試算', 'Usage-based plan estimate'],
    summary: [
      '月の使用回数から、2つの料金例を比較する。',
      'Compare two sample bills at your monthly usage.',
    ],
    problem: [
      '基本料金と従量単価だけでは、どちらが自分に合うか分かりにくい。',
      'A base fee and a unit price are hard to compare in isolation.',
    ],
    flow: [
      '月0〜100回を指定し、従量と定額の合計、同額になる境界を確かめる。',
      'Set 0–100 uses and inspect both totals and their break-even point.',
    ],
    complete: ['2つの料金を比較した', 'when both totals are compared'],
    reconsider: [
      '試算後の請求との差や料金問い合わせが増えれば、含む費用を見直す。',
      'Revisit included costs if estimates diverge from bills or pricing questions increase.',
    ],
    guard: [
      '架空の料金例と単位を示し、同額のときに一方へ誘導しない。',
      'Label example rates and units. Show ties without preferring a plan.',
    ],
  }),
  value('003', {
    name: ['条件別ライブ切替デモ', 'Scenario switcher'],
    summary: [
      '同じ依頼が通常時と確認必須時でどこへ届くか、見本を切り替える。',
      'Switch a sample request between direct and reviewed routing.',
    ],
    problem: [
      '例が1種類しかなく、例外処理の動きが分からない。',
      'One happy-path example leaves exception handling unclear.',
    ],
    flow: [
      '確認の有無を選び、受信から完了までの経路と確認役を表示する。',
      'Choose a review policy and show the route and owner from receipt to completion.',
    ],
    complete: ['選んだ経路を表示した', 'when the selected route appears'],
    reconsider: [
      '表示した経路と実運用の例外が一致するか、導入前の質問で確かめる。',
      'Check whether onboarding questions reveal exceptions the sample route misses.',
    ],
    guard: [
      '見本の切替で実際の通知・承認は送らない。',
      'Changing the example must not send a notification or approval request.',
    ],
  }),
  value('004', {
    name: ['悩み別ビフォー・アフター', 'Problem-specific before and after'],
    summary: [
      '困りごとを選び、同じ作業の変更前と変更後を並べて読む。',
      'Select a friction point and compare the same task before and after a change.',
    ],
    problem: [
      '改善後の説明だけでは、今の手順との違いが伝わらない。',
      'An improved workflow alone does not explain what changes for the visitor.',
    ],
    flow: [
      '「探す」「差し戻す」から選ぶと、変更前後の手順が対で入れ替わる。',
      'Choose search or rework to replace both halves of the comparison together.',
    ],
    complete: ['変更前後の対が表示された', 'when the matched comparison is shown'],
    reconsider: [
      '変更前が実態より面倒に描かれていないか、現場の手順と照合する。',
      'Check the before example against real work for exaggerated friction.',
    ],
    guard: [
      '改善例を実績や保証として扱わず、同じ作業で比較する。',
      'Compare the same task and label the change as an example.',
    ],
  }),
  value('005', {
    name: ['現状コスト積算カウンター', 'Current workload counter'],
    summary: [
      '実際に行う作業だけを選び、週の負担を分単位で足し上げる。',
      'Add the weekly minutes spent on tasks you actually do.',
    ],
    problem: [
      '個々の雑務が小さく、改善する順番を決めにくい。',
      'Small recurring tasks hide the total effort and make prioritization hard.',
    ],
    flow: [
      '3項目を任意に選んで合計を更新し、外すとその分を差し引く。',
      'Select any of three tasks to sum their time and deselect to subtract it.',
    ],
    complete: ['現在の合計を確認した', 'when the user reviews the current total'],
    reconsider: [
      '現場の計測値から大きくずれる項目は分数を更新する。',
      'Replace example minutes when observed task times differ.',
    ],
    guard: [
      '未選択は0分。節約できる時間と現状の負担を区別する。',
      'An empty list totals zero. Current effort is not a promise of savings.',
    ],
  }),
  value('006', {
    name: ['10秒ミニサンドボックス', 'Ten-second sandbox'],
    summary: [
      '短い見本リストを編集して、重複を除いた結果をその場で試す。',
      'Edit a short sample list and try removing duplicate entries.',
    ],
    problem: [
      '登録する前に入力と出力の対応を理解したい。',
      'Visitors want to understand input and output before signing up.',
    ],
    flow: [
      '例を編集して実行し、空行と重複を除いた結果を確認する。元の例へ戻せる。',
      'Edit the sample, run it, inspect unique nonempty lines and restore the sample.',
    ],
    complete: ['空でない例を処理した', 'when a nonempty sample is processed'],
    reconsider: [
      '試せても本番の入力形式が想像できない場合は見本を入れ替える。',
      'Replace the sample if visitors still cannot recognize production inputs.',
    ],
    guard: [
      '端末内で処理し、入力は送らない。試用時間を制限しない。',
      'Process locally, keep input out of telemetry and impose no time limit.',
    ],
  }),
  value('007', {
    name: ['重視軸ハイライト比較表', 'Priority comparison table'],
    summary: [
      '比較したい軸を選び、同じ表の該当行を読みやすくする。',
      'Highlight the relevant row in a comparison without hiding alternatives.',
    ],
    problem: [
      '機能表が長く、自分の判断に必要な違いを探せない。',
      'A feature grid makes relevant trade-offs hard to locate.',
    ],
    flow: [
      '重視する条件を選ぶと、対応行に印が付き、その違いが文章でも読める。',
      'Choose a priority to mark its row and read the trade-off in text.',
    ],
    complete: ['該当行と差を表示した', 'when the marked row and trade-off are visible'],
    reconsider: [
      '選ばれない軸や比較後も頻出する質問に合わせて行を改訂する。',
      'Revise rows that are never selected or fail to answer follow-up questions.',
    ],
    guard: [
      '色だけに依存せず、選ばなかった比較項目も残す。',
      'Use a text cue and keep all rows visible.',
    ],
  }),
  value('008', {
    name: ['所要時間の比較バー', 'Elapsed-time comparison'],
    summary: [
      '2つの見本工程を同時に開始し、完了までの差を見る。',
      'Start two sample workflows together and observe their completion times.',
    ],
    problem: [
      '「速くなる」と書かれていても待ち時間の差をつかめない。',
      'A speed claim gives little sense of the actual wait.',
    ],
    flow: [
      '8秒と3秒の見本を同時に再生する。静止表示でも同じ比較結果を確認できる。',
      'Play eight- and three-second examples together, or inspect the same static result.',
    ],
    complete: ['両方の時間を表示し終えた', 'when both final durations are shown'],
    reconsider: [
      '実測で差が再現しない条件を併記し、見本の秒数を調整する。',
      'Document conditions where the difference disappears and update the sample times.',
    ],
    guard: [
      '例示の秒数と明記する。待ち時間を飛ばせるようにする。',
      'Label illustrative times and offer immediate access to the result.',
    ],
  }),
]
