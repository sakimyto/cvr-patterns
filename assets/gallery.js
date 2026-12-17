const $ = id => document.getElementById(id)
const params = new URL(location.href).searchParams
const pickKey = location.protocol === 'http:' && location.hostname === '127.0.0.1'
  ? new URLSearchParams(location.hash.slice(1)).get('pick')
  : null
let lang = params.get('lang') === 'en' ? 'en' : 'ja'
const t = (ja, en) => lang === 'ja' ? ja : en
const familyNames = () => ({
  value: t('理解・納得', 'Understand value'), fit: t('診断・選別', 'Find a fit'), return: t('報酬・継続', 'Follow through')
})
const requested = params.has('ids') ? params.get('ids').split(',') : null
let candidates = []
let current = null
let family = ''
const chosen = new Set()
let observer
$('demo').onload = () => {
  observer?.disconnect()
  const body = $('demo').contentDocument?.body
  if (!body) return
  observer = new ResizeObserver(() => {
    $('demo').style.height = Math.ceil(body.getBoundingClientRect().height + 4) + 'px'
  })
  observer.observe(body)
}
function resetFeedback() {
  $('manual').hidden = true
  $('feedback').textContent = ''
}
function tray() {
  $('selection').textContent = [...chosen].map(id => '#' + id).join(' · ') || t('選択はまだありません', 'No patterns selected')
  for (const id of ['copy', 'share', 'send']) $(id).disabled = chosen.size === 0
  if (current) {
    $('choose').setAttribute('aria-pressed', String(chosen.has(current.id)))
    $('choose').textContent = chosen.has(current.id) ? t('選択から外す', 'Remove from selection') : t('この仕掛けを選ぶ', 'Select this pattern')
  }
}
function show() {
  const visible = candidates.filter(p => !family || p.family === family)
  if (!visible.includes(current)) current = visible[0]
  $('items').replaceChildren()
  for (const p of visible) {
    const button = document.createElement('button')
    const id = document.createElement('small')
    id.textContent = '#' + p.id
    button.append(id, p[lang].name)
    button.setAttribute('aria-current', String(p === current))
    button.onclick = () => { current = p; show(); $('name').tabIndex = -1; $('name').focus() }
    $('items').append(button)
  }
  $('detail').hidden = !current
  $('empty').hidden = Boolean(current)
  $('empty').textContent = t('該当する仕掛けはありません。', 'No matching patterns.')
  if (current) {
    const p = current[lang]
    $('identity').textContent = `#${current.id}  /  ${familyNames()[current.family]}`
    $('name').textContent = p.name
    $('summary').textContent = p.summary
    const src = `./api/v1/${lang}/demo/${current.id}.html`
    if ($('demo').getAttribute('src') !== src) $('demo').src = src
    $('demo').title = p.name + t('の動作見本', ' live demo')
    $('spec').replaceChildren()
    for (const [label, value] of [[t('解決したい課題', 'Use when'), p.problem], [t('計測する行動', 'Measurement'), p.measure], [t('採用を見直す条件', 'When to reconsider'), p.reconsider], [t('設計上の配慮', 'Safeguards'), p.guard]]) {
      const term = document.createElement('dt')
      const description = document.createElement('dd')
      term.textContent = label
      description.textContent = value
      $('spec').append(term, description)
    }
  }
  tray()
}
function labels() {
  document.documentElement.lang = lang
  $('language').lang = t('en', 'ja')
  const labels = {
    title: t('CVR仕掛け図鑑', 'CVR Patterns'), language: t('English', '日本語'),
    intro: t('LPやSaaSでユーザーが迷う場面から選び、動く見本と移植仕様を持ち帰れます。', 'Find an interaction for a sticking point in your product. Try it, then take its implementation brief.'),
    source: t('GitHub・Skillの使い方', 'GitHub and Skill instructions'), lab: t('sakimyto.com の実験一覧', 'Experiments on sakimyto.com'),
    'index-title': t('仕掛けを探す', 'Browse patterns'), 'filter-label': t('課題の分類', 'Problem family'),
    'tray-title': t('選んだ仕掛け', 'Selected patterns'), 'memo-label': t('移植先へのメモ（任意）', 'Note for implementation (optional)'),
    copy: t('移植プロンプトをコピー', 'Copy implementation prompt'), share: t('候補リンクをコピー', 'Copy shortlist link'),
    send: t('AIに選択を渡す', 'Send selection to agent')
  }
  for (const [id, value] of Object.entries(labels)) $(id).textContent = value
  $('send').hidden = !pickKey
  $('share').hidden = Boolean(pickKey)
  $('family').replaceChildren()
  for (const [key, value] of Object.entries({ '': t('すべての課題', 'All families'), ...familyNames() })) {
    $('family').add(new Option(value, key, false, family === key))
  }
  show()
}
$('language').onclick = () => { lang = t('en', 'ja'); resetFeedback(); labels() }
$('family').onchange = e => { family = e.target.value; show() }
$('choose').onclick = () => {
  if (chosen.has(current.id)) chosen.delete(current.id)
  else chosen.add(current.id)
  resetFeedback()
  tray()
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    $('feedback').textContent = t('コピーしました。', 'Copied.')
  } catch {
    $('manual').hidden = false
    $('manual').value = value
    $('manual').focus()
    $('manual').select()
    $('feedback').textContent = t('選択したテキストをコピーしてください。', 'Copy the selected text.')
  }
}
$('share').onclick = () => {
  const url = new URL(location.href)
  url.search = new URLSearchParams({ ids: [...chosen].join(','), lang })
  url.hash = ''
  resetFeedback()
  copy(url.href)
}
$('copy').onclick = async () => {
  resetFeedback()
  try {
    const briefs = await Promise.all([...chosen].map(async id => {
      const res = await fetch(`./api/v1/${lang}/p/${id}.txt`)
      if (!res.ok) throw new Error()
      return res.text()
    }))
    if ($('memo').value.trim()) briefs.push(t('移植先へのメモ', 'Implementation note') + '\n' + $('memo').value.trim())
    await copy(briefs.join('\n\n'))
  } catch { $('feedback').textContent = t('仕様を読み込めませんでした。もう一度お試しください。', 'Could not load the brief. Please retry.') }
}
$('send').onclick = async () => {
  $('send').disabled = true
  try {
    const res = await fetch('./selection', { method: 'POST', headers: {
      'Content-Type': 'application/json', Authorization: 'Bearer ' + pickKey
    }, body: JSON.stringify({ ids: [...chosen], lang, note: $('memo').value.trim() }) })
    if (!res.ok) throw new Error()
    const receipt = $('feedback')
    const heading = $('title')
    const selection = $('selection')
    heading.textContent = t('CLIに渡しました', 'Delivered to the CLI')
    receipt.textContent = t('選択した仕様をCLIで確認できます。このタブを閉じられます。', 'Your briefs are ready in the CLI. You can close this tab.')
    document.querySelector('main').replaceChildren(heading, selection, receipt)
    $('language').hidden = true
    heading.tabIndex = -1
    heading.focus()
  } catch {
    $('feedback').textContent = t('CLIとの接続を確認して再試行してください。', 'Check the CLI session and retry.')
    $('send').disabled = chosen.size === 0
  }
}
try {
  const res = await fetch('./api/v1/catalog.json')
  if (!res.ok) throw new Error()
  const { patterns } = await res.json()
  candidates = requested ? patterns.filter(p => requested.includes(p.id)) : patterns
  labels()
} catch {
  $('intro').textContent = t('カタログを読み込めませんでした。ページを再読み込みしてください。', 'Could not load the catalog. Reload the page.')
}
if (location.protocol === 'https:' && location.hostname === 'cvr-patterns.sakimyto.com') {
  const gaId = 'G-S4896C0F2J'
  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  gtag('js', new Date())
  gtag('config', gaId)
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
  document.head.append(s)
}
