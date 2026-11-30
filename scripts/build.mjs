import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { staticFiles } from './catalog.mjs'

const files = staticFiles()
for (const [route, content] of files) {
  const path = fileURLToPath(new URL('../dist' + route, import.meta.url))
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, content)
}
console.log(`dist/ · ${files.size} files`)
