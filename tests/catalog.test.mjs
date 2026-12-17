import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { headersFile, patterns, staticFiles } from '../scripts/catalog.mjs'
import { startSession } from '../scripts/session.mjs'

const cli = fileURLToPath(new URL('../scripts/cvr.mjs', import.meta.url))
function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
}

test('starter pack contains the planned 24 bilingual entries in three groups of eight', () => {
  const ids = Array.from({length: 24}, (_, index) => String(index + 1).padStart(3, '0'))
  assert.deepEqual(patterns.map(p => p.id), ids)
  for (const [index, p] of patterns.entries()) {
    assert.equal(p.family, ['value', 'fit', 'return'][Math.floor(index / 8)])
    for (const key of ['name', 'summary', 'problem', 'request', 'flow', 'measure', 'reconsider', 'guard']) {
      for (const lang of ['ja', 'en']) assert.ok(p[lang][key]?.trim(), p.id + ' ' + lang + ' ' + key)
      assert.notEqual(p.ja[key], p.en[key])
    }
  }
})

test('every catalog ID has the same working reference in the CLI and localized API', () => {
  const files = staticFiles()
  const { patterns: entries } = JSON.parse(files.get('/api/v1/catalog.json'))
  const ids = entries.map(p => p.id)
  assert.equal(new Set(ids).size, entries.length)
  for (const lang of ['ja', 'en']) {
    const rows = files.get('/api/v1/' + lang + '/catalog.tsv').trimEnd().split('\n').slice(1)
    assert.deepEqual(rows.map(row => row.split('\t')[0]), ids)
    for (const pattern of entries) {
      assert.match(pattern.id, /^\d{3}$/)
      const spec = files.get(`/api/v1/${lang}/p/${pattern.id}.txt`)
      for (const key of ['name', 'flow', 'measure', 'reconsider', 'guard']) assert.ok(spec.includes(pattern[lang][key]))
      assert.ok(spec.includes(files.get(`/api/v1/${lang}/demo/${pattern.id}.html`).trimEnd()))
      const result = run('get', pattern.id, '--lang', lang)
      assert.equal(result.status, 0)
      assert.equal(result.stdout, spec)
    }
  }
})

test('CLI lists, searches, preserves selection order and rejects unavailable IDs', () => {
  assert.match(run('info').stdout, /starter/)
  assert.match(run('search', '試運転', '--lang', 'ja').stdout, /020/)
  const list = run('list', '--ids', '009,020').stdout.trim().split('\n')
  assert.deepEqual(list.map(line => line.slice(0, 3)), ['009', '020'])
  assert.deepEqual([...run('prompt', '--ids', '020,001,020').stdout.matchAll(/^# (\d{3})/gm)].map(m => m[1]), ['020', '001'])
  for (const args of [['pick', '--ids', '999'], ['get', '1'], ['list', '--lang', 'xx'], ['list', '--pack', 'unknown']]) {
    const result = run(...args)
    assert.notEqual(result.status, 0)
    assert.equal(result.stdout, '')
  }
})

test('picker accepts a nonempty subset once and keeps the memo intact', async t => {
  const results = []
  const session = await startSession({ picker: true, lang: 'ja', ids: ['009', '020'], onSelection: data => results.push(data) })
  t.after(session.close)
  const { origin, hash } = session.url
  const headers = { Origin: origin, Authorization: 'Bearer ' + new URLSearchParams(hash.slice(1)).get('pick'), 'Content-Type': 'application/json' }
  const submit = (ids, note = '') => fetch(origin + '/selection', { method: 'POST', headers, body: JSON.stringify({ ids, lang: 'ja', note }) })
  for (const invalid of [[], ['001'], ['009', '009']]) assert.equal((await submit(invalid)).status, 400)
  assert.deepEqual(results, [])
  const note = '初回ガイドで試す'
  assert.equal((await submit(['020'], note)).status, 200)
  assert.equal((await submit(['009'])).status, 409)
  assert.deepEqual(results, [{ ids: ['020'], lang: 'ja', note }])
})

test('gallery mode serves every localized resource and does not offer selection delivery', async t => {
  const session = await startSession({ picker: false, ids: patterns.map(p => p.id), lang: 'en' })
  t.after(session.close)
  assert.equal(session.url.hash, '')
  for (const [path, content] of staticFiles()) {
    const response = await fetch(new URL(path, session.url))
    assert.equal(response.status, 200)
    assert.equal(await response.text(), content)
  }
  assert.equal((await fetch(new URL('/selection', session.url), { method: 'POST' })).status, 404)
})

test('the documented skill bundle operates from another project without build or dependencies', async t => {
  const { cp, mkdir, mkdtemp, readFile, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const root = await mkdtemp(join(tmpdir(), 'cvr-skill-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const bundle = join(root, 'skills', 'cvr-patterns')
  await mkdir(bundle, { recursive: true })
  for (const entry of ['SKILL.md', 'scripts', 'assets']) {
    await cp(new URL('../' + entry, import.meta.url), join(bundle, entry), { recursive: true })
  }
  const instructions = await readFile(join(bundle, 'SKILL.md'), 'utf8')
  assert.match(instructions, /^---\nname: cvr-patterns\ndescription: .+\n---/m)
  const output = spawnSync(process.execPath, [join(bundle, 'scripts', 'cvr.mjs'), 'get', '009', '--lang', 'en'], { cwd: root, encoding: 'utf8' })
  assert.equal(output.status, 0)
  assert.equal(output.stdout, staticFiles().get('/api/v1/en/p/009.txt'))
})

test('static output publishes robots.txt, sitemap.xml, and synchronized llms.txt covering all 24 patterns', () => {
  const files = staticFiles()
  const robots = files.get('/robots.txt')
  assert.match(robots, /User-agent: \*\nAllow: \//)
  assert.match(robots, /Sitemap: https:\/\/cvr-patterns\.sakimyto\.com\/sitemap\.xml/)
  const sitemap = files.get('/sitemap.xml')
  assert.match(sitemap, /<loc>https:\/\/cvr-patterns\.sakimyto\.com\/<\/loc>/)
  const llms = files.get('/llms.txt')
  assert.equal(llms, files.get('/.well-known/llms.txt'))
  assert.ok(llms.includes('https://cvr-patterns.sakimyto.com/api/v1/catalog.json'))
  assert.ok(llms.includes('https://sakimyto.com/lab/cvr-patterns'))
  for (const p of patterns) {
    assert.ok(llms.includes(`/api/v1/en/p/${p.id}.txt`), `missing en spec ${p.id}`)
    assert.ok(llms.includes(`/api/v1/ja/p/${p.id}.txt`), `missing ja spec ${p.id}`)
  }
  const html = files.get('/index.html')
  assert.ok(html.includes('href="/llms.txt"'))
  assert.ok(html.includes('property="og:url" content="https://cvr-patterns.sakimyto.com/"'))
  const js = files.get('/gallery.js')
  assert.ok(js.includes("location.hostname === 'cvr-patterns.sakimyto.com'"))
  assert.ok(js.includes("G-S4896C0F2J"))
})

test('Cloudflare _headers hardens gallery responses while allowing same-origin demo iframes', () => {
  const text = headersFile()
  for (const line of text.split('\n')) {
    assert.ok(line.length < 2000, 'header line exceeds Cloudflare 2000-char limit')
  }
  const parseBlocks = (raw) => {
    const blocks = new Map()
    let current = null
    for (const line of raw.split('\n')) {
      if (!line.trim()) continue
      if (!line.startsWith(' ')) {
        current = line.trim()
        blocks.set(current, [])
      } else if (current) {
        blocks.get(current).push(line.trim())
      }
    }
    return blocks
  }
  const blocks = parseBlocks(text)
  const root = blocks.get('/*')
  assert.ok(root, 'missing /* rule')
  assert.ok(root.includes('X-Content-Type-Options: nosniff'))
  assert.ok(root.includes('X-Frame-Options: DENY'))
  assert.ok(root.includes('Referrer-Policy: strict-origin-when-cross-origin'))
  assert.ok(root.some((l) => l.startsWith('Strict-Transport-Security: max-age=31536000')))
  assert.ok(root.some((l) => l.startsWith('Permissions-Policy: camera=(), microphone=(), geolocation=()')))
  const rootCsp = root.find((l) => l.startsWith('Content-Security-Policy: '))
  assert.ok(rootCsp)
  assert.ok(rootCsp.includes("script-src 'self' https://www.googletagmanager.com"))
  assert.ok(!rootCsp.includes("'unsafe-eval'"))
  assert.ok(rootCsp.includes("frame-src 'self'"))
  assert.ok(rootCsp.includes("frame-ancestors 'none'"))
  for (const lang of ['ja', 'en']) {
    const demo = blocks.get(`/api/v1/${lang}/demo/*`)
    assert.ok(demo, `missing ${lang} demo header rule`)
    assert.ok(demo.includes('! X-Frame-Options'))
    assert.ok(demo.includes('X-Frame-Options: SAMEORIGIN'))
    assert.ok(demo.includes('! Content-Security-Policy'))
    const demoCsp = demo.find((l) => l.startsWith('Content-Security-Policy: '))
    assert.ok(demoCsp && demoCsp.includes("frame-ancestors 'self'") && demoCsp.includes("script-src 'self' 'unsafe-inline'"))
  }
})
