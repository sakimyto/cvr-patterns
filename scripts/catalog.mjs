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
const SITE_ORIGIN = 'https://cvr-patterns.sakimyto.com'

function robotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: Claude-User',
    'Allow: /',
    '',
    'User-agent: Perplexity-User',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n')
}

function sitemapXml() {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${SITE_ORIGIN}/</loc>`,
    '  </url>',
    '</urlset>',
    '',
  ].join('\n')
}

function llmsTxt() {
  const lines = [
    '# CVR Patterns (CVR仕掛け図鑑)',
    '',
    '> 24 interactive conversion-rate UI patterns in Japanese and English, each paired with its problem statement, state transitions, measurement events, reconsideration triggers, safeguards, and standalone reference HTML.',
    '',
    '## Machine-Readable Catalog & Agent Skill',
    `- [Full catalog JSON](${SITE_ORIGIN}/api/v1/catalog.json): All 24 bilingual pattern definitions`,
    `- [Japanese catalog TSV](${SITE_ORIGIN}/api/v1/ja/catalog.tsv): Tab-separated index (Japanese)`,
    `- [English catalog TSV](${SITE_ORIGIN}/api/v1/en/catalog.tsv): Tab-separated index (English)`,
    `- [Sitemap](${SITE_ORIGIN}/sitemap.xml)`,
    '- [GitHub repository & Agent Skill](https://github.com/sakimyto/cvr-patterns): Installable Agent Skill and CLI (`cvr.mjs`)',
    '- [Lab record on sakimyto.com](https://sakimyto.com/lab/cvr-patterns): Background and author lab ledger',
    '',
    '## Patterns (English specs)',
    ...patterns.map(
      (p) => `- [${p.id} · ${p.en.name}](${SITE_ORIGIN}/api/v1/en/p/${p.id}.txt) (${p.family}): ${p.en.summary}`,
    ),
    '',
    '## Patterns (Japanese specs)',
    ...patterns.map(
      (p) => `- [${p.id} · ${p.ja.name}](${SITE_ORIGIN}/api/v1/ja/p/${p.id}.txt) (${p.family}): ${p.ja.summary}`,
    ),
    '',
  ]
  return lines.join('\n')
}

export function headersFile() {
  const galleryCsp = [
    "default-src 'self'",
    "script-src 'self' https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    "font-src 'self'",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://www.google.com/g/collect",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
  const demoCsp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ')
  const demoRule = (lang) => [
    `/api/v1/${lang}/demo/*`,
    '  ! X-Frame-Options',
    '  X-Frame-Options: SAMEORIGIN',
    '  ! Content-Security-Policy',
    `  Content-Security-Policy: ${demoCsp}`,
  ]
  return [
    '/*',
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), display-capture=(), serial=(), hid=()',
    `  Content-Security-Policy: ${galleryCsp}`,
    '',
    ...demoRule('ja'),
    '',
    ...demoRule('en'),
    '',
  ].join('\n')
}

export function staticFiles() {
  const llms = llmsTxt()
  const files = new Map([
    ['/index.html', asset('index.html')], ['/gallery.css', asset('gallery.css')], ['/gallery.js', asset('gallery.js')],
    ['/robots.txt', robotsTxt()],
    ['/sitemap.xml', sitemapXml()],
    ['/llms.txt', llms],
    ['/.well-known/llms.txt', llms],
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
