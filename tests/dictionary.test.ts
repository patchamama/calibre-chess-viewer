import { existsSync, readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { findTerms, inLevel, languageOf } from '../src/chess/terms'
import { markTerms, unmark } from '../src/content/terms'
import { entryInHash, findEntries, termsOf, type Book } from '../src/shell/Dictionary'
import { optionsFrom } from '../src/shell/useOptions'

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

describe('the levels of the words that are called', () => {
  const entries = [{ id: 'bishop', part: 'rules' }, { id: 'zugzwang', part: 'endgame' }, { id: 'tal', part: 'champion' }, { id: 'paul-keres', part: 'player' }]
  it.each([['off', []], ['all', ['bishop', 'zugzwang', 'tal', 'paul-keres']], ['advanced', ['zugzwang']], ['players', ['tal', 'paul-keres']]] as const)('%s', (level, ids) => {
    expect(entries.filter((e) => inLevel(level, e)).map((e) => e.id)).toEqual(ids)
  })
  it('understands what was kept when it was yes or no', () => {
    expect(['{"terms":true}', '{"terms":false}', '{"terms":"players"}', '{"terms":"x"}', null].map((s) => optionsFrom(s).terms)).toEqual(['all', 'off', 'players', 'off', 'off'])
  })
})

describe('the cards', () => {
  const book = (l: string) => JSON.parse(readFileSync(`public/dictionary/${l}.json`, 'utf8')) as Book
  it('says each term in four languages, with what the word means to the reader', () => {
    const bishop = book('es').entries.find((e) => e.id === 'bishop')!
    expect(bishop.said!.map((s) => s.language)).toEqual(['en', 'es', 'de', 'fr'])
    expect(bishop.said!.find((s) => s.language === 'fr')).toMatchObject({ names: ['fou'], word: 'fou' })
    expect(bishop.said!.find((s) => s.language === 'es')).not.toHaveProperty('means')
    for (const e of book('de').entries) expect(e.said!.length, e.id).toBe(4)
  })
  it('gives players a photo with its licence, their strength and a whole game', () => {
    const b = book('es')
    const players = b.entries.filter((e) => e.part === 'player' || e.part === 'champion')
    expect(players.length).toBeGreaterThan(100)
    for (const p of players) {
      if (p.photo) { expect(existsSync(`public/dictionary/${p.photo.src}`), p.id).toBe(true); expect(p.photo.licence, p.id).toBeTruthy(); expect(p.photo.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//) }
      if (p.match) expect(p.line!.length, p.id).toBeGreaterThan(20)
    }
    expect(b.entries.find((e) => e.id === 'fischer')!.card).toContainEqual(['Elo máximo', '2785 (julio de 1972)'])
  })
  it('does not call one name two people', () => {
    for (const l of ['en', 'es', 'de']) {
      const seen = new Map<string, string>()
      for (const e of termsOf(book(l), 'players')) for (const n of e.names) { expect(seen.get(n) ?? e.id, n).toBe(e.id); seen.set(n, e.id) }
    }
  })
})
