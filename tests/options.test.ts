import { describe, expect, it } from 'vitest'
import { capturedOf, castlingOf } from '../src/chess/state'
import { langFrom } from '../src/i18n'
import { scriptOf } from '../src/shell/fresh'
import { FIRST, inScreen, optionsFrom } from '../src/shell/useOptions'

describe('the options of the board', () => {
  it('are the first ones when nothing is kept or it is broken', () => {
    expect(optionsFrom(null)).toEqual(FIRST)
    expect(optionsFrom('{nonsense')).toEqual(FIRST)
    expect(optionsFrom('null')).toEqual(FIRST)
  })
  it('keep what is right and drop what is not', () => {
    expect(optionsFrom(JSON.stringify({ skin: 'win95', depth: 14, split: 9, names: false, light: 'red', dark: '#112233' }))).toMatchObject({ skin: 'win95', depth: 14, split: 0.75, names: false, light: FIRST.light, dark: '#112233' })
    expect(optionsFrom(JSON.stringify({ skin: 'other', depth: 99, bar: 'yes', place: { x: -5, width: 5 } }))).toMatchObject({ skin: 'classic', depth: 20, bar: true, place: { x: 0, width: 260 } })
  })
  it('keep the window on the screen', () => {
    expect(inScreen({ x: 900, y: 900, width: 380, height: 620 }, 800, 600)).toEqual({ x: 420, y: 520, width: 380, height: 600 })
  })
})

describe('the language', () => {
  it('is the chosen one, or else that of the browser', () => {
    expect(langFrom('es', 'en-US')).toBe('es')
    expect(langFrom('en', 'es-ES')).toBe('en')
    expect(langFrom(null, 'es-AR')).toBe('es')
    expect(langFrom('xx', 'de')).toBe('en')
    expect(langFrom('toString', 'en')).toBe('en')
  })
})

describe('captured pieces and castling', () => {
  it('counts what each side has lost', () => {
    expect(capturedOf('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toEqual({ white: [], black: [], ahead: 0 })
    expect(capturedOf('rnb1kbnr/pppp1ppp/8/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1')).toEqual({ white: ['P'], black: ['q', 'p'], ahead: 9 })
  })
  it('does not count a promoted pawn as taken', () => {
    expect(capturedOf('4k3/8/8/8/8/8/PPPPPPP1/RNBQKBNQ w - - 0 1').white).toEqual(['R'])
  })
  it('knows a castling from the moves, and what may still be done from the position', () => {
    const c = castlingOf('r3k2r/8/8/8/8/8/8/R4RK1 b k - 0 1', [{ white: true, san: 'e4' }, { white: false, san: 'e5' }, { white: true, san: 'O-O+' }])
    expect(c).toEqual({ white: { done: 'O-O', short: false, long: false }, black: { done: null, short: true, long: false } })
    expect(castlingOf('8/8/8/8/8/8/8/8 w - - 0 1', [{ white: false, san: 'O-O-O' }]).black.done).toBe('O-O-O')
  })
})

describe('a new version', () => {
  it('is known by the name of the script', () => {
    expect(scriptOf('<script type="module" src="./assets/index-CW4fz-6d.js"></script>')).toBe('assets/index-CW4fz-6d.js')
    expect(scriptOf('http://a/b/assets/index-A_1.js')).toBe('assets/index-A_1.js')
    expect(scriptOf('http://a/src/shell/fresh.ts')).toBeNull()
  })
})
