import { gzipSync, strToU8 } from 'fflate'
import { readFileSync } from 'node:fs'
import { afterEach, expect, describe, it, vi } from 'vitest'
import { Epub } from '../src/server/epub'
import { renderBook } from '../src/server/render'
import { catalogueFrom, numberOf, searchCatalogue } from '../src/shell/gutenberg'
import { addressOf, ByHand, queryOf } from '../src/shell/library'

describe('the search in the Archive', () => {
  it('is of chess unless another subject is asked for', () => {
    expect(queryOf('', '', 2026)).toContain('title:(chess OR ajedrez')
    const novels = queryOf('', 'es', 2026, 'fiction')
    expect(novels).toContain('subject:(fiction OR')
    expect(novels).toContain('language:(spa')
    expect(novels).not.toContain('chess')
    expect(novels).toContain('TO 1930-12-31')
    expect(novels).toContain('-subject:(erotic')
    const any = queryOf('quijote', '', 2026, 'any', 'gutenberg')
    expect(any).not.toMatch(/chess|erotic/)
    expect(any).toContain('collection:gutenberg')
  })
})

describe('the catalogue of Project Gutenberg', () => {
  const rows = ['11\tAlice in Wonderland\tCarroll, Lewis\ten\tbd\tFantasy', '2000\tDon Quijote\tCervantes Saavedra, Miguel de\tes\tbd\t', '30\tNaná\tZola, Émile\tes; fr\tb\t', '40\tA warm tale\tNobody\ten\tbc\t', '5614\tChess Strategy\tLasker, Edward\ten\ta\tChess']
  const c = catalogueFrom(gzipSync(strToU8([JSON.stringify({ made: '2026-12-28', kinds: ['chess', 'fiction', 'erotica', 'classic'], languages: { en: 3, es: 2, fr: 1 }, relay: false }), ...rows].join('\n'))))
  const ids = (...a: [string, string, Parameters<typeof searchCatalogue>[3]]) => searchCatalogue(c, ...a, 0, 24).books.map((b) => b.id)
  it('is searched by subject, language and words, without accents, the classics first', () => {
    expect(ids('', '', 'fiction')).toEqual(['pg11', 'pg2000', 'pg30'])
    expect(ids('', 'es', 'any')).toEqual(['pg2000', 'pg30'])
    expect(ids('emile NANA', '', 'any')).toEqual(['pg30'])
    expect(ids('', 'fr', 'fiction')).toEqual(['pg30'])
    expect(ids('', '', 'chess')).toEqual(['pg5614'])
    expect(ids('hess', '', 'any')).toEqual([])
    expect(ids('warm', '', 'fiction')).toEqual(['pg40'])
  })
  it('gives it by pages', () => {
    expect(searchCatalogue(c, '', '', 'any', 1, 3)).toMatchObject({ total: 4, books: [{ id: 'pg5614', title: 'Chess Strategy', author: 'Lasker, Edward', lang: 'en' }] })
    expect(numberOf({ id: 'pg5614' })).toBe('5614')
    expect(numberOf({ id: 'pg10672', file: 'free/pg10672.epub' })).toBe(null)
  })
})

describe('a book of Project Gutenberg, taken from its copy in the Archive', () => {
  afterEach(() => vi.unstubAllGlobals())
  const archive = (ids: string[], files: string[]) => vi.stubGlobal('fetch', vi.fn(async (u: string) => String(u).startsWith('free/') ? new Response('', { status: 404 })
    : Response.json(String(u).includes('/metadata/') ? { result: files.map((name) => ({ name, size: '7' })) } : { response: { docs: ids.map((identifier) => ({ identifier })) } })))
  const book = { id: 'pg2000', title: 'Don Quijote', author: '', year: '', lang: 'es', cover: '' }
  const ask = () => addressOf(book, new AbortController().signal)
  it('is taken when it has an EPUB', async () => {
    archive(['x32000gut', 'donquijote02000gut'], ['pg2000.epub', 'pg2000-images.epub'])
    expect(await ask()).toMatchObject({ url: 'https://archive.org/cors/donquijote02000gut/pg2000-images.epub', size: 7 })
  })
  it('is the copy beside this page when there is one', async () => {
    vi.stubGlobal('fetch', vi.fn(async (u: string) => u === 'free/books.json' ? Response.json([{ ...book, file: 'free/pg2000.epub' }]) : new Response('', { status: 404 })))
    expect(await ask()).toMatchObject({ url: 'free/pg2000.epub' })
  })
  it('is taken by hand at once when its copy has no EPUB, and not asked for again and again', async () => {
    archive(['donquijote02000gut'], ['pg2000.txt'])
    await expect(ask()).rejects.toBeInstanceOf(ByHand)
    await expect(ask()).rejects.toMatchObject({ link: 'https://www.gutenberg.org/ebooks/2000.epub3.images' })
  })
})

it('sends each page with what is known of its diagrams', () => {
  const book = () => new Epub(new Uint8Array(readFileSync('public/sample.epub')))
  const options = { uid: 'u', hash: { size: 1, mtime: '1', hash: 'h' }, metadata: {} }
  const page = book().spine.map((s) => s.name).find((n) => /<img/.test(book().text(n)))!
  const reading = { boxes: [{ x: 0, y: 0, width: 1, height: 1 }], boards: [] }
  expect(String(renderBook(book(), { ...options, boards: { [page]: [reading] } }).files.get(page))).toContain('"data-boards"')
  expect(String(renderBook(book(), options).files.get(page))).not.toContain('data-boards')
})
