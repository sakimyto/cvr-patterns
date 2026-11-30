import { readFileSync } from 'node:fs'
import { patterns } from '../assets/patterns.mjs'
import { demo } from '../assets/demos.mjs'

export { patterns }
const asset = name => readFileSync(new URL('../assets/' + name, import.meta.url), 'utf8')
const css = asset('demo.css')
const locales = ['ja', 'en']
const headings = {
  ja: ['依頼', '課題', '状態遷移', '計測', '採用を見直す条件', '設計上の配慮', '移植条件', 'DOM参照実装'],
  en: ['Request', 'Problem', 'States', 'Measurement', 'When to reconsider', 'Safeguards', 'Integration', 'Reference HTML']
}
const integration = {
  ja: '対象画面の既存コンポーネント、CTAの遷移先、計測への同意設定を確認し、見本のCTAを実際の導線に接続する。ネイティブ入力とキーボード操作、狭い画面での折返し、動きを抑える設定を維持する。識別子・入力値・自由記述をイベントへ含めない。',
  en: 'Inspect existing components, CTA destinations and analytics consent. Connect the demo CTA to the real next step. Preserve native inputs, keyboard access, narrow layouts and reduced motion. Exclude user identifiers, inputs and free text from events.'
}
export function brief(pattern, lang) {
  const p = pattern[lang]
  const parts = [p.request, p.problem, p.flow, p.measure, p.reconsider, p.guard, integration[lang], demo(pattern, lang, css)]
  return [`# ${pattern.id} · ${p.name}`, ...parts.map((v, i) => `## ${headings[lang][i]}\n${v}`)].join('\n\n') + '\n'
}
export function prompt(ids, lang, note = '') {
  const parts = ids.map(id => brief(patterns.find(p => p.id === id), lang).trimEnd())
  if (note) parts.push((lang === 'ja' ? '移植先へのメモ' : 'Implementation note') + '\n' + note)
  return parts.join('\n\n') + '\n'
}
export function staticFiles() {
  const files = new Map([
    ['/index.html', asset('index.html')], ['/gallery.css', asset('gallery.css')], ['/gallery.js', asset('gallery.js')],
    ['/api/v1/catalog.json', JSON.stringify({ version: 1, pack: 'starter', patterns }, null, 2) + '\n']
  ])
  for (const lang of locales) {
    const root = '/api/v1/' + lang
    const rows = patterns.map(p => [p.id, p.family, p[lang].name, p[lang].summary])
    files.set(root + '/catalog.tsv', ['id\tfamily\tname\tsummary', ...rows.map(row => row.join('\t'))].join('\n') + '\n')
    for (const p of patterns) {
      files.set(`${root}/p/${p.id}.txt`, brief(p, lang))
      files.set(`${root}/demo/${p.id}.html`, demo(p, lang, css))
    }
  }
  return files
}
