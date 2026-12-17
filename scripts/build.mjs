import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { headersFile, staticFiles } from './catalog.mjs'

const files = staticFiles()
for (const [route, content] of files) {
  const path = fileURLToPath(new URL('../dist' + route, import.meta.url))
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, content)
}
await writeFile(fileURLToPath(new URL('../dist/_headers', import.meta.url)), headersFile())
console.log(`dist/ · ${files.size + 1} files`)
