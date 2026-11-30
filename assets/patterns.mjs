import { valuePatterns } from './pack/value.mjs'
import { fitPatterns } from './pack/fit.mjs'
import { returnPatterns } from './pack/return.mjs'

// Each locale uses the same IDs, measurement contract and working demo.
const pilot = [
  {
    id: '001', family: 'value',
    ja: {
      name: '節約時間の試算器', summary: '週あたりの作業件数から、月に何時間戻ってくるかを試算する。',
      problem: '導入すると何が変わるか、自分の業務量で判断できない。',
      request: '既存の料金セクションに、週の件数を変えると月間の節約時間が分かる試算器を追加してください。',
      flow: '初期値は週10件。0〜40件で調整 → 月の時間を即時に再計算 → 計算の内訳を確認 → 自社の条件で比較する手順へ。再調整すると内訳と次の手順を閉じる。',
      measure: 'start は件数の初操作か初回の内訳確認、complete は内訳の初回表示、cta_click は比較手順を開いたとき。',
      reconsider: '内訳を見た人の次の行動や導入後の実測と比べる。試算が一貫して過大なら係数と用途を見直す。',
      guard: '週4回換算・1件6分という仮定を表示する。0件も入力可能にし、削減時間を保証しない。'
    },
    en: {
      name: 'Time savings calculator', summary: 'Turn weekly workload into an estimate of hours saved per month.',
      problem: 'Visitors cannot relate a benefit claim to their own workload.',
      request: 'Add a workload slider to the existing pricing section so visitors can estimate monthly time savings.',
      flow: 'Start at 10 tasks per week. Adjust from 0 to 40 → recalculate immediately → inspect the calculation → open instructions for a comparison. Editing closes both follow-ups.',
      measure: 'Emit start on first input or first breakdown, complete on first breakdown, and cta_click when opening the comparison guide.',
      reconsider: 'Compare follow-through and actual time saved after adoption. Revisit the coefficient if estimates consistently exceed observed savings.',
      guard: 'Show the four-week month and six minutes per task assumptions. Accept zero. Present savings as an estimate.'
    }
  },
  {
    id: '009', family: 'fit',
    ja: {
      name: '3問で選ぶ導入ガイド', summary: '目的・体制・使える時間を選び、自分に合う試し方を見つける。',
      problem: '選択肢が多く、自分はどの導入手順から始めればよいか分からない。',
      request: '既存の導入ガイドに3問の任意診断を追加し、回答の理由が分かる手順に案内してください。',
      flow: '目的・体制・時間を1問ずつ選ぶ → 3つの回答が反映された手順を見る → 目的に応じて時間の比較表か引き継ぎメモのガイドを開く。前の質問に戻って修正できる。',
      measure: 'start は最初の回答、complete は初回の結果表示、cta_click は診断結果のガイドを開いたとき。',
      reconsider: 'ガイド直接訪問と比べて到達数や有用度が下がる、または途中離脱が多い質問がある場合は質問を減らす。',
      guard: '選択の初期値を置かず、理由を表示する。診断をスキップして共通ガイドも読める。'
    },
    en: {
      name: 'Three-question setup guide', summary: 'Choose a goal, team size and time budget to find a starting point.',
      problem: 'Visitors see several onboarding paths and cannot choose where to start.',
      request: 'Add an optional three-question guide to onboarding. Explain why the suggested first step fits the answers.',
      flow: 'Choose goal, team and time, one at a time → read a plan reflecting all three answers → open the timing comparison or handoff note guide according to the chosen goal. Go back to revise any answer.',
      measure: 'Emit start on the first answer, complete on the first result, and cta_click when opening the suggested guide.',
      reconsider: 'Compare guide arrivals and usefulness against direct access. Shorten questions with high abandonment.',
      guard: 'Leave answers unselected. Explain the recommendation and offer direct access to a general guide.'
    }
  },
  {
    id: '020', family: 'return',
    ja: {
      name: '初期設定チェックリスト', summary: '初回の試運転を3つの作業に分け、完了した項目と次の一手を示す。',
      problem: '設定に手を付けても、試運転までに残っている作業が分からない。',
      request: '初期設定画面に取り消せる3項目のチェックリストを移植し、試運転前に確認する項目を示してください。',
      flow: '0/3から任意の順でチェック → 件数と残作業を更新 → 3/3で試運転の案内 → 確認手順を表示。チェックを外すと未完了に戻る。',
      measure: 'start は最初の変更、complete は初めて3/3になった時点、cta_click は試運転手順を開いたとき。',
      reconsider: '全項目をチェックした割合と、実際の初回試運転の成功率を突き合わせる。差が広がれば項目を見直す。',
      guard: '戻す操作で作業を失わせない。実サービスの基本操作を進捗でロックしない。サンプルの進捗は画面を離れると消える。'
    },
    en: {
      name: 'First-run checklist', summary: 'Break setup into three reversible tasks and make the remaining work visible.',
      problem: 'People start setup but lose track of what remains before a first run.',
      request: 'Add three reversible checklist items to the existing setup screen and show the checks for a first run.',
      flow: 'Start at 0/3 → check tasks in any order → offer the run guide at 3/3 → open verification steps. Unchecking returns the list to incomplete.',
      measure: 'Emit start on the first change, complete the first time all three are checked, and cta_click when opening the run guide.',
      reconsider: 'Compare checklist completion with successful first runs. Revisit the tasks when these rates diverge.',
      guard: 'Allow undo without losing work. Keep core product actions available independently. Demo progress ends when leaving the view.'
    }
  }
]

export const patterns = [...pilot, ...valuePatterns, ...fitPatterns, ...returnPatterns].sort((a, b) => a.id.localeCompare(b.id))
