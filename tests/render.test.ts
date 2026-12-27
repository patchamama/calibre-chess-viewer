import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Epub } from '../src/server/epub'
import { renderBook } from '../src/server/render'

type Any = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

/** The tree of a page; the target of a link, that is JSON inside, without the spaces Python puts. */
const treeOf = (text: string) => JSON.parse(text, (_, v) => (typeof v === 'string' && v.startsWith('{"name": ') ? JSON.stringify(JSON.parse(v)) : v))

const compare = (book: string, reference: string) => {
  const real: Any = JSON.parse(readFileSync(reference, 'utf8'))
  const ours = renderBook(new Epub(new Uint8Array(readFileSync(book))), { uid: real.link_uid, hash: { size: 1, mtime: '1', hash: 'h' }, metadata: {} })
  return { real, ours, manifest: ours.manifest as Any }
}

// What calibre itself writes for the same book (scripts/calibre-render.py).
describe('a book rendered as calibre does', () => {
  const { real, ours, manifest } = compare('public/sample.epub', 'tests/fixtures/sample.calibre-9.5.json')
  it.each(Object.keys(real.texts).filter((n) => n.endsWith('.xhtml')))('gives the same tree for %s', (name) => {
    expect(treeOf(ours.files.get(name) as string)).toEqual(treeOf(real.texts[name]))
  })
  it('gives the same style', () => {
    const plain = (s: string) => s.replace(/\s+/g, '').replace(/1\.66666\d+/, '1.66667')
    expect(plain(ours.files.get('OEBPS/style.css') as string)).toBe(plain(real.texts['OEBPS/style.css']))
  })
  it('gives the same order, lengths and links', () => {
    for (const key of ['version', 'spine', 'is_comic', 'raster_cover_name', 'has_maths', 'total_length', 'spine_length', 'page_progression_direction']) expect([key, manifest[key]]).toEqual([key, real[key]])
    const sorted = (map: Any) => Object.fromEntries(Object.entries(map).map(([n, f]) => [n, Object.fromEntries(Object.entries(f as Any).map(([k, v]) => [k, [...(v as string[])].sort()]))]))
    expect(sorted(manifest.link_to_map)).toEqual(sorted(real.link_to_map))
    for (const [name, f] of Object.entries<Any>(manifest.files)) for (const key of ['is_html', 'mimetype', 'length', 'anchor_map', 'is_virtualized', 'has_maths']) expect([name, key, f[key]]).toEqual([name, key, real.files[name][key]])
  })
  it('gives the same contents', () => {
    const names = (n: Any): unknown => [n.title, n.dest, n.frag || null, n.children.map(names)]
    expect(names(manifest.toc)).toEqual(names(real.toc))
  })
})
