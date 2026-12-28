import { gunzipSync, strFromU8 } from 'fflate'
import type { FreeBook, Kind } from './library'

/** The catalogue of Project Gutenberg, searched here (scripts/gutenberg-catalog.mjs). */
export interface Catalogue { made: string; kinds: string[]; languages: Record<string, number>; /** A script beside this page brings the books. */ relay: boolean; rows: string[]; bare: string[] }
const bareOf = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function catalogueFrom(bytes: Uint8Array): Catalogue {
  // A server may have opened it already.
  const [top, ...rows] = strFromU8(bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes).split('\n')
  return { ...JSON.parse(top) as Omit<Catalogue, 'rows' | 'bare'>, rows, bare: rows.map(bareOf) }
}

let bringing: Promise<Catalogue | null> | null = null
/** Null when whoever put this page there did not take the catalogue. */
export const catalogue = (): Promise<Catalogue | null> => (bringing ??= fetch('free/gutenberg.bin').then(async (r) => (r.ok ? catalogueFrom(new Uint8Array(await r.arrayBuffer())) : null)).catch(() => { bringing = null; return null }))

export function searchCatalogue(c: Catalogue, words: string, lang: string, kind: Kind, page: number, size: number): { total: number; books: FreeBook[] } {
  // Each word asked for begins a word of the book: "lust" is not in "illustrated".
  const asked = (bareOf(words).match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => new RegExp(`(?<![\\p{L}\\p{N}])${w}`, 'u'))
  const sign = (k: string) => String.fromCharCode(97 + c.kinds.indexOf(k))
  const found: [number, number][] = []
  c.rows.forEach((row, i) => {
    if (!asked.every((w) => w.test(c.bare[i]))) return
    const [, title, , language, kinds] = row.split('\t', 5)
    if (kind !== 'any' && !kinds.includes(sign(kind))) return
    if (lang && !language.split('; ').includes(lang)) return
    // It is there for whoever looks for it, not on top of a list of novels.
    if (!asked.length && kinds.includes(sign('erotica'))) return
    const name = asked.length ? bareOf(title) : ''
    found.push([(asked.length && asked.every((w) => w.test(name)) ? 0 : 2) + (kinds.includes(sign('classic')) ? 0 : 1), i])
  })
  found.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  return { total: found.length, books: found.slice(page * size, (page + 1) * size).map(([, i]) => {
    const [id, title, author, language] = c.rows[i].split('\t')
    return { id: `pg${id}`, title, author, year: '', lang: language, cover: `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg` }
  }) }
}
/** The page of a book in the site of the Project, where it can always be taken by hand. */
export const numberOf = (book: Pick<FreeBook, 'id' | 'file'>) => (book.file ? null : /^pg(\d+)$/.exec(book.id)?.[1] ?? null)
export const epubLink = (n: string) => `https://www.gutenberg.org/ebooks/${n}.epub3.images`
