import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { Epub } from '../src/server/epub'
import { renderBook } from '../src/server/render'

/**
 * The same comparison with books of one's own, that are not in the repository:
 * BOOKS=<folder> npx vitest run tests/books.test.ts, where the folder has <name>.epub and <name>.json
 * (scripts/calibre-render.py, then scripts/pack-render.py).
 */
type Any = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const folder = process.env.BOOKS
const names = folder ? readdirSync(folder).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)) : []

const treeOf = (text: string) => JSON.stringify(sorted(JSON.parse(text, (_, v) => (typeof v === 'string' && v.startsWith('{"name": ') ? JSON.stringify(JSON.parse(v)) : v))))
const sorted = (v: any): any => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v) // eslint-disable-line @typescript-eslint/no-explicit-any

it.runIf(names.length > 0).each(names.length ? names : ['none'])('%s', { timeout: 120000 }, (name) => {
  const real: Any = JSON.parse(readFileSync(`${folder}/${name}.json`, 'utf8'))
  const { files, manifest } = renderBook(new Epub(new Uint8Array(readFileSync(`${folder}/${name}.epub`))), { uid: real.link_uid, hash: { size: 1, mtime: '1', hash: '' }, metadata: {} }) as { files: Map<string, string>; manifest: Any }
  const wrong: string[] = []
  let same = 0
  for (const [file, text] of Object.entries<string>(real.texts)) {
    const mine = files.get(file)
    if (mine === undefined) { wrong.push(`${file}: missing`); continue }
    const [a, b] = file.endsWith('.css') ? [mine.replace(/\s+/g, ''), text.replace(/\s+/g, '')] : [treeOf(mine), treeOf(text)]
    if (a === b) { same++; continue }
    let i = 0
    while (a[i] === b[i]) i++
    wrong.push(`${file}\n   ours    …${a.slice(Math.max(0, i - 60), i + 90)}\n   calibre …${b.slice(Math.max(0, i - 60), i + 90)}`)
  }
  for (const key of ['raster_cover_name', 'total_length', 'spine_length']) if (JSON.stringify(manifest[key]) !== JSON.stringify(real[key])) wrong.push(`${key}: ours ${manifest[key]}, calibre ${real[key]}`)
  if (JSON.stringify(manifest.spine) !== JSON.stringify(real.spine)) wrong.push('spine')
  console.log(`${name}: ${same} files the same, ${wrong.length} differences\n${wrong.slice(0, 5).join('\n')}`)
  expect(wrong.length).toBeLessThanOrEqual(Number(process.env.ALLOWED ?? 0))
})
