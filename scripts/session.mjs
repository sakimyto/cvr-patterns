import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { extname } from 'node:path'
import { staticFiles } from './catalog.mjs'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.tsv': 'text/tab-separated-values', '.txt': 'text/plain', '.xml': 'application/xml' }

// Serve only the generated gallery. A pick accepts one explicit selection in this session.
export async function startSession({ picker, ids, lang, onSelection, onTimeout }) {
  const files = staticFiles()
  const key = picker ? randomBytes(32).toString('hex') : null
  let origin
  let delivered = false
  const server = createServer(async (req, res) => {
    const reply = (status, text = '', type = 'text/plain') => {
      res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' })
      res.end(text)
    }
    if ('http://' + req.headers.host !== origin) return reply(403)
    const path = req.url.split('?')[0]
    if (req.method === 'GET') {
      const file = path === '/' ? '/index.html' : path
      return files.has(file) ? reply(200, files.get(file), types[extname(file)]) : reply(404)
    }
    if (!picker || path !== '/selection' || req.method !== 'POST') return reply(404)
    if (req.headers.origin !== origin || req.headers.authorization !== 'Bearer ' + key) return reply(403)
    if (req.headers['content-type'] !== 'application/json') return reply(415)
    const chunks = []
    try {
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 8192) return reply(413)
        chunks.push(chunk)
      }
      const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if (!data || !Array.isArray(data.ids) || !data.ids.length || data.ids.length !== new Set(data.ids).size ||
          !data.ids.every(id => ids.includes(id)) || !['ja', 'en'].includes(data.lang) ||
          typeof data.note !== 'string' || data.note.length > 1000) return reply(400)
      if (delivered) return reply(409)
      delivered = true
      reply(200, 'OK')
      onSelection({ ids: data.ids, lang: data.lang, note: data.note })
    } catch { if (!res.headersSent) reply(400) }
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  origin = 'http://127.0.0.1:' + server.address().port
  const url = new URL(origin)
  url.searchParams.set('lang', lang)
  url.searchParams.set('ids', ids.join(','))
  if (picker) url.hash = 'pick=' + key
  const timer = picker ? setTimeout(() => { close(); onTimeout?.() }, 10 * 60 * 1000) : undefined
  function close() {
    clearTimeout(timer)
    server.close()
  }
  return { url, close }
}
