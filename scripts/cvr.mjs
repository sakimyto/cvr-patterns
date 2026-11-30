import { parseArgs } from 'node:util'
import { spawn } from 'node:child_process'
import { patterns, brief, prompt } from './catalog.mjs'
import { startSession } from './session.mjs'

const usage = 'cvr.mjs list | search QUERY | get ID | prompt --ids 001,009 | gallery | pick [--ids 001,009] [--pack starter] [--lang ja|en] [--open] | info'
async function main() {
  const { positionals: [cmd = 'info', ...args], values } = parseArgs({
    allowPositionals: true,
    options: { ids: { type: 'string' }, lang: { type: 'string', default: 'ja' }, pack: { type: 'string', default: 'starter' }, open: { type: 'boolean' } }
  })
  const lang = values.lang
  if (!['ja', 'en'].includes(lang) || values.pack !== 'starter') throw Error('Expected --lang ja|en and --pack starter')
  const ids = values.ids === undefined ? patterns.map(p => p.id) : [...new Set(values.ids.split(',').map(s => s.trim()))]
  if (!ids.every(id => patterns.some(p => p.id === id))) throw Error('Expected known three-digit IDs: ' + patterns.map(p => p.id).join(', '))
  if (cmd === 'info') return console.log('CVR Patterns · starter · ' + patterns.length + ' patterns\n' + usage)
  if (cmd === 'get') {
    const pattern = patterns.find(p => p.id === args[0])
    if (!pattern || args.length !== 1) throw Error('Usage: get ID')
    return process.stdout.write(brief(pattern, lang))
  }
  if (cmd === 'search' || cmd === 'list') {
    const query = args.join(' ').toLowerCase().trim()
    if (cmd === 'search' && !query) throw Error('Usage: search QUERY')
    for (const p of patterns.filter(p => ids.includes(p.id))) {
      if (!query || JSON.stringify(p).toLowerCase().includes(query)) console.log([p.id, p[lang].name, p[lang].problem].join('\t'))
    }
    return
  }
  if (cmd === 'prompt') return process.stdout.write(prompt(ids, lang))
  if (cmd !== 'gallery' && cmd !== 'pick') throw Error(usage)
  const session = await startSession({
    picker: cmd === 'pick', ids, lang,
    onSelection: data => { session.close(); process.stdout.write(prompt(data.ids, data.lang, data.note)) },
    onTimeout: () => { console.error('Selection expired. Run pick again.'); process.exitCode = 1 }
  })
  console.error(session.url.href)
  if (values.open) {
    const commands = { darwin: 'open', linux: 'xdg-open', win32: 'rundll32' }
    const launcher = commands[process.platform]
    if (launcher) {
      const args = process.platform === 'win32' ? ['url.dll,FileProtocolHandler', session.url.href] : [session.url.href]
      const child = spawn(launcher, args, { stdio: 'ignore', detached: true })
      child.on('error', () => console.error('Open the printed URL to continue.'))
      child.unref()
    }
  }
}
main().catch(err => { console.error(err.message); process.exitCode = 1 })
