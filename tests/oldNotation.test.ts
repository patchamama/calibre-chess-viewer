import { describe, expect, it } from 'vitest'
import { markOld, settleOld } from '../src/book/markOld'
import { oldLangOf, readOld } from '../src/book/oldNotation'
import { extractProseText } from '../src/chess/proseText'
import { recognizeGames } from '../src/chess/shared'
import { modernise } from '../src/chess/shared/notation/modernise'
import type { Epub } from '../src/server/epub'
import { queryOf } from '../src/shell/library'

const MOVES = [['P - K 4', 'P - K 4'], ['Kt - K B 3', 'Kt - Q B 3'], ['B - Kt 5', 'P - Q R 3'], ['B - R 4', 'Kt - B 3'], ['O - O', 'Kt × P'], ['P - Q 4', 'P - Q Kt 4'], ['B - Kt 3', 'P - Q 4'], ['P × P', 'B - K 3'], ['P - B 3', 'B - K 2'], ['B - K 3', 'O - O'], ['Q Kt - Q 2', 'Kt × Kt'], ['Q × Kt', 'Kt - Q R 4']]
const page = (moves: string[][], from = 1) => new DOMParser().parseFromString(`<html xmlns="http://www.w3.org/1999/xhtml"><body><p>A game.</p><table>${moves.map(([w, b], i) => `<tr><td>${i + from}. <i>${w[0]}</i>${w.slice(1)}</td><td>${b}</td></tr>`).join('')}</table></body></html>`, 'application/xhtml+xml')
const book = (docs: Document[]) => ({ spine: docs.map((_, i) => ({ name: `p${i}` })), files: {}, page: (n: string) => docs[Number(n[1])].cloneNode(true) }) as unknown as Epub
const help = { read: async () => ({ squares: [], sure: 0 }), convert: async (...a: Parameters<typeof modernise>) => modernise(...a), close: () => {} }

describe('a book in the old notation', () => {
  it('is told from a modern one', () => {
    expect(oldLangOf(MOVES.flat().join(' ').repeat(2))).toBe('en')
    expect(oldLangOf('1. P4R P4R 2. C3AR C3AD 3. A5C P3TD 4. A4T C3A '.repeat(4))).toBe('es')
    expect(oldLangOf('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 '.repeat(9))).toBeNull()
    expect(oldLangOf('No moves here.')).toBeNull()
  })

  it('is followed from one page to the next, and still shows what is printed', async () => {
    const docs = [page(MOVES.slice(0, 6)), page(MOVES.slice(6), 7)]
    const old = await readOld(book(docs), () => {}, new AbortController().signal, help)
    expect(old).toMatchObject({ told: 24, left: 0 })
    expect(old.pages.p0[0].after).toMatch(/^rnbqkbnr\/pppppppp\/8\/8\/4P3/)
    const doc = docs[0]
    const before = doc.body.textContent
    markOld(doc.body, old.pages.p0)
    expect(doc.body.textContent).toBe(before)
    const { text, map } = extractProseText(doc.body)
    const [game] = recognizeGames(text)
    expect(game.tree.mainline.map((id) => game.tree.nodes.get(id)!.san).join(' ')).toBe('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5')
    // Each place of the text is one of the page.
    expect(map).toHaveLength(text.length)
    expect(map.every((p) => !p || p.offset < p.node.data.length)).toBe(true)
  })

  it('is written with the modern moves, or left as it was', async () => {
    const doc = page(MOVES)
    const old = await readOld(book([doc]), () => {}, new AbortController().signal, help)
    const [modern, same] = [doc.cloneNode(true) as Document, doc.cloneNode(true) as Document]
    markOld(modern.body, old.pages.p0); markOld(same.body, old.pages.p0)
    settleOld(modern, true); settleOld(same, false)
    expect(modern.body.textContent).toContain('2. ♘f3♘c6')
    expect(same.body.textContent).toBe(doc.body.textContent)
    expect(modern.querySelector('[data-san]')).toBeNull()
  })
})

it('asks the Archive only for books without rights', () => {
  const q = queryOf('lasker "manual" OR title:x', 'de', 2026)
  expect(q).toContain('TO 1930-12-31')
  expect(q).toContain('(title:(lasker) OR creator:(lasker) OR subject:(lasker)) AND (title:(manual)')
  expect(q).toContain('language:(ger')
})

it('follows a game that prints the number again before the move of Black', () => {
  const after = (turn: string) => `8/8/8/8/8/8/8/8 ${turn} - - 0 1`
  const row = (n: number, w: string, b: string) => `<tr><td>${n}. <span data-san="${w}" data-after="${after('b')}">P</span>.</td><td>${n}. <span data-san="${b}" data-after="${after('w')}">P</span>.</td></tr>`
  const body = new DOMParser().parseFromString(`<table>${row(1, 'e4', 'e5')}${row(2, '♘f3', '♘c6')}${row(3, '♗c4', '♗c5')}</table>`, 'text/html').body
  const { text } = extractProseText(body)
  expect(text).toBe('1. e4. 1… e5.\n2. ♘f3. 2… ♘c6.\n3. ♗c4. 3… ♗c5.')
  const [game, ...others] = recognizeGames(text)
  expect(others).toEqual([])
  expect(game.tree.mainline.map((id) => game.tree.nodes.get(id)!.san).filter(Boolean)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'])
})
