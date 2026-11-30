import { entry } from './specs.mjs'
const fit = (id, fields) => entry(id, 'fit', fields)
export const fitPatterns = [
  fit('010', {
    name: ['チェックリスト自己診断', 'Readiness self-assessment'],
    summary: [
      '準備できた項目を数え、次に用意するものを知る。',
      'Count prepared items and identify the next missing prerequisite.',
    ],
    problem: [
      '導入前に何が不足しているか整理できていない。',
      'Prospects cannot identify the missing prerequisites for a trial.',
    ],
    flow: [
      '3項目から該当分を選び、0〜3点と最初の未準備項目を確認する。',
      'Check applicable items and review a score from zero to three with the first missing item.',
    ],
    complete: ['診断結果を開いた', 'when the assessment result is opened'],
    reconsider: [
      '点数と試運転の成否が結び付かない場合は項目を入れ替える。',
      'Revise items if readiness scores do not align with successful trials.',
    ],
    guard: [
      '点数で利用可否を制限しない。0点にも具体的な次の手順を示す。',
      'Keep access open and provide a useful next step even at zero.',
    ],
  }),
  fit('011', {
    name: ['職種別タブ切替', 'Role-based tabs'],
    summary: [
      '同じ導入手順を、担当者と管理者それぞれの視点で読む。',
      'Read onboarding guidance from an operator or administrator perspective.',
    ],
    problem: [
      '自分の役割に関係する説明の場所が分からない。',
      'Visitors cannot locate the guidance relevant to their role.',
    ],
    flow: [
      'タブで役割を切り替え、対応する説明と確認手順を開く。矢印キーでも移動できる。',
      'Switch role tabs and open the relevant checks. Arrow keys navigate between tabs.',
    ],
    complete: ['役割の手順を確認した', 'when the visitor confirms a role-specific guide'],
    reconsider: [
      '想定と異なる役割の手順を読む人が多いときは分類を見直す。',
      'Revisit role labels when most visitors switch away from their apparent role.',
    ],
    guard: [
      '役職を推定せず、どちらの内容も自由に読める。',
      'Avoid inferring a role and keep both views accessible.',
    ],
  }),
  fit('012', {
    name: ['1問ずつ進む段階フォーム', 'One-question-at-a-time form'],
    summary: [
      '用途と規模を順に入力し、確定前に前の回答へ戻る。',
      'Enter a use case and team size one at a time and review before continuing.',
    ],
    problem: [
      '長い入力画面で、何から答えるか迷ってしまう。',
      'A long form makes the first decision hard to find.',
    ],
    flow: [
      '用途を選択 → 人数を入力 → 回答を確認。戻って変更しても他の回答を保つ。',
      'Choose a use case, enter team size and review. Backtracking retains other answers.',
    ],
    complete: ['有効な2回答を確認した', 'when two valid answers are reviewed'],
    reconsider: [
      'ページ分割後に完了時間や戻り操作が増えたら質問のまとめ方を見直す。',
      'Reconsider the split if completion time or backtracking increases.',
    ],
    guard: [
      '全2問と明示し、戻る操作と入力訂正を用意する。回答は送信しない。',
      'Show the two-step length, support edits and keep answers local.',
    ],
  }),
  fit('013', {
    name: ['入力値の即時プレビュー', 'Live input preview'],
    summary: [
      '短い件名と担当名を編集し、完成するカードをその場で読む。',
      'Edit a title and owner and see the resulting card immediately.',
    ],
    problem: [
      '入力した内容が最終的にどう表示されるか想像できない。',
      'People cannot picture the final appearance of form entries.',
    ],
    flow: [
      '入力するたびにカードを更新する。空欄は見本として明示し、件名を入れたら確認できる。',
      'Update the card on input, mark empty placeholders and enable confirmation after a title is entered.',
    ],
    complete: ['件名入りのカードを確認した', 'when a card with a title is confirmed'],
    reconsider: [
      '確定後の手戻りが減らなければ、実際の出力と見本の差を確かめる。',
      'Check preview fidelity if edits after confirmation remain frequent.',
    ],
    guard: [
      '自由入力は文字として表示し、計測や外部送信に使わない。',
      'Render input as text and keep it out of telemetry and remote requests.',
    ],
  }),
  fit('014', {
    name: ['懸念別FAQフィルター', 'Concern-based FAQ filter'],
    summary: [
      '費用やデータ保管などの懸念を選び、対応する回答を開く。',
      'Select a concern such as cost or retention and open the relevant answer.',
    ],
    problem: [
      '契約前の疑問がFAQ一覧に埋もれている。',
      'A specific pre-purchase concern is buried in a long FAQ.',
    ],
    flow: [
      '分類で質問を絞り、質問を開いて判断材料を読む。「すべて」で全件に戻る。',
      'Filter questions, expand an answer and use All to restore the full list.',
    ],
    complete: ['回答を初めて開いた', 'when an answer is first expanded'],
    reconsider: [
      '絞り込み後も問い合わせが繰り返される疑問は、回答の根拠を補う。',
      'Add evidence when support repeatedly receives questions covered by a filter.',
    ],
    guard: [
      '料金や保管条件は見本と明記し、都合の悪い質問も一覧へ残す。',
      'Label example terms and keep difficult questions in the full list.',
    ],
  }),
  fit('015', {
    name: ['導入障壁の解消ウィザード', 'Adoption barrier wizard'],
    summary: [
      '障壁を1つ選び、負担の少ない確かめ方に分解する。',
      'Choose a blocker and turn it into a small verification step.',
    ],
    problem: [
      '不安の中身は分かるが、安全に試す手順を組み立てられない。',
      'A known blocker still lacks a low-risk way to test it.',
    ],
    flow: [
      'データまたは時間の不安を選ぶ → 対応策を確認 → 試す手順を作る。選び直せる。',
      'Choose data or time as the blocker, review the suggested mitigation and build a trial plan; revise freely.',
    ],
    complete: [
      '選んだ対応策の試行手順を表示した',
      'when the trial plan for the chosen mitigation appears',
    ],
    reconsider: [
      '対策後も同じ障壁が残れば、セルフガイドで解ける範囲を見直す。',
      'Review the limits of self-service if the same blocker remains after a trial.',
    ],
    guard: [
      '実データ・権限変更を要求せず、見本で確かめる。',
      'Use sample data and avoid requiring elevated access.',
    ],
  }),
  fit('016', {
    name: ['フォーム完了度メーター', 'Form completion meter'],
    summary: [
      '必要な入力が埋まるごとに、確認までの残りを更新する。',
      'Track how many required fields remain before review.',
    ],
    problem: [
      '未入力箇所が分からず、送信直前に戻される。',
      'People discover missing requirements only at submission time.',
    ],
    flow: [
      '用途と人数の有効な入力数を数え、2件が揃ったら確認できる。任意メモは分母に含めない。',
      'Count a valid purpose and size, enable review at two and exclude the optional note from the denominator.',
    ],
    complete: ['揃った必須項目を確認した', 'when all required fields are reviewed'],
    reconsider: [
      '100%の表示後に入力エラーが出る場合は判定と送信条件を合わせる。',
      'Align validation with submission if errors still appear at 100 percent.',
    ],
    guard: [
      '空白だけの入力は数えず、任意欄を埋めるよう強制しない。',
      'Ignore whitespace-only input and keep optional fields optional.',
    ],
  }),
]
