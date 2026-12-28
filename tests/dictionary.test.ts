import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { findTerms, languageOf } from '../src/chess/terms'
import { markTerms, unmark } from '../src/content/terms'
import { entryInHash, findEntries, type Book } from '../src/shell/Dictionary'

const terms = [{ id: 'pin', names: ['clavada'], short: '' }, { id: 'zugzwang', names: ['zugzwang'], short: '' }, { id: 'tal', names: ['Mijaíl Tal', 'Tal'], short: '' }, { id: 'isolated', names: ['peón aislado', 'peón de dama aislado'], short: '' }]
const found = (s: string) => findTerms(s, terms).map((f) => `${f.id}:${s.slice(f.start, f.end)}`)

describe('the words of the dictionary in a text', () => {
  it('finds the first time of each, in the plural too, with or without its accents', () => {
    expect(found('Hay clavadas y otra clavada. Un PEÓN  aislado llega al zugzwang.')).toEqual(['pin:clavadas', 'isolated:PEÓN  aislado', 'zugzwang:zugzwang'])
  })
  it('does not take a common word for a name', () => {
    expect(found('Tal vez. Es tal cual.')).toEqual([])
    expect(found('Entonces ganó Tal con un sacrificio.')).toEqual(['tal:Tal'])
  })
  it('numbers them in each chapter, leaves links and headings alone, and can take them away', () => {
    const html = '<h1>Uno: la clavada</h1><p>La <b>clavada</b> y el <a href="#x">zugzwang</a>. Un zugzwang.</p><h1>Dos</h1><p>Otra clavada.</p>'
    document.body.innerHTML = html
    expect(markTerms(document.body, terms)).toBe(3)
    expect([...document.querySelectorAll<HTMLElement>('a.cv-term')].map((a) => `${a.dataset.n} ${a.dataset.term} ${a.textContent}`)).toEqual(['1 pin clavada', '2 zugzwang zugzwang', '1 pin clavada'])
    expect(document.body.textContent).toBe('Uno: la clavadaLa clavada y el zugzwang. Un zugzwang.DosOtra clavada.')
    unmark(document.body)
    expect(document.body.innerHTML).toBe(html)
  })
  it('knows the language', () => {
    expect(languageOf('El rey y la dama que están en las casillas del centro para los finales')).toBe('es')
    expect(languageOf('The king and the queen that were in the centre of the board')).toBe('en')
    expect(languageOf('Der König und die Dame, das ist nicht mit den Türmen')).toBe('de')
    expect(languageOf('1.e4 e5 2.Nf3')).toBe(null)
  })
})

describe('the dictionary', () => {
  it('has an address for each entry', () => {
    expect(entryInHash('#dictionary')).toEqual({ id: null, tongue: null })
    expect(entryInHash('#dictionary=zugzwang&lang=es')).toEqual({ id: 'zugzwang', tongue: 'es' })
    expect(entryInHash('#book=3')).toBe(null)
  })
  it.each(['en', 'es', 'de'])('every move of the one in %s can be played', (l) => {
    const book = JSON.parse(readFileSync(`public/dictionary/${l}.json`, 'utf8')) as Book
    expect(book.entries.length).toBeGreaterThan(200)
    for (const e of book.entries) { expect(e.text, e.id).toBeTruthy(); if (e.start) { const c = new Chess(e.start); for (const m of e.line!) c.move(m) } }
    expect(findEntries(book, 'zugzw')[0].id).toBe('zugzwang')
  })
})
