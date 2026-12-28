import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { FIRST_MINI, miniFrom, miniSvg, placeOver } from '../src/chess/mini'
import { pgnOf } from '../src/chess/pgnOut'
import { stepsOf } from '../src/chess/san'
import { recognizeGames } from '../src/chess/shared'

const AFTER = 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PP1/RNBQKB1R b KQkq - 0 3'
describe('the small board over a move', () => {
  it('shows the last move, the light of who is to move and what each side took', () => {
    const svg = miniSvg({ fen: AFTER, from: 'g1', to: 'f3' }, FIRST_MINI, (p) => `p:"${p}"`)
    expect(svg).toContain('data-last="g1"')
    expect(svg).toContain('data-last="f3"')
    expect(svg).toContain('data-led="b-on"')
    expect(svg).toContain('data-led="w"')
    // 31 on the board and the pawn that Black took.
    expect(svg.match(/<image/g)).toHaveLength(32)
    expect(svg).toContain('+1')
    expect(svg).toContain('href="p:&quot;K&quot;"')
  })
  it('leaves out what is not wanted and turns with the board', () => {
    const svg = miniSvg({ fen: AFTER, from: 'g1', to: 'f3' }, { ...FIRST_MINI, last: false, led: false, captured: false }, (p) => p, true)
    expect(svg).not.toMatch(/data-l/)
    expect(svg).toContain('viewBox="0 0 320 320"')
    expect(svg).toMatch(/<image href="K" x="120" y="0"/)
  })
  it('keeps only options that are right, and stays on the screen', () => {
    expect(miniFrom({ size: 9000, light: 'red', led: false })).toEqual({ ...FIRST_MINI, led: false })
    expect(placeOver({ left: 0, top: 10, bottom: 30, width: 20 }, 200, 260, 390, 800)).toEqual({ left: 6, top: 38 })
    expect(placeOver({ left: 380, top: 500, bottom: 520, width: 20 }, 200, 260, 390, 800)).toEqual({ left: 184, top: 232 })
  })
  it('knows the position after each move of an engine line', () => {
    expect(stepsOf('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['e2e4', 'e7e5']).map((s) => [s.text, s.from, s.to, s.fen.split(' ')[1]])).toEqual([['1.e4', 'e2', 'e4', 'b'], ['e5', 'e7', 'e5', 'w']])
  })
})

describe('the PGN of a game of the text', () => {
  const text = 'Anna – Bruno\n1 e4 e5 2 Nf3! A natural move that attacks the pawn. 2...Nc6 (2...f6? is weak because of 3 Nxe5 with a strong attack) 3 Bb5 a6 The {main} line of 1923. 4 Ba4 Nf6 and the game goes on.\nAnother paragraph.'
  const [game] = recognizeGames(text, { algorithm: 2 })
  const pgn = pgnOf(game.tree, text, { white: 'Anna', black: 'Bruno "B"' })
  it('has the moves, the variations, the marks and the words of the book', () => {
    expect(pgn).toContain(`[Black "Bruno 'B'"]`)
    expect(pgn).toContain('2. Nf3 $1 {A natural move that attacks the pawn.}')
    expect(pgn).toMatch(/\(2\.\.\. f6 \$2 \{is weak because of\} 3\. Nxe5 \{with a strong attack\}\)/)
    expect(pgn).toContain('{The (main) line of 1923.}')
    expect(pgn).toContain('{and the game goes on.}')
    expect(pgn).not.toContain('Another')
  })
  it('is read by others', () => {
    const chess = new Chess()
    chess.loadPgn(pgn)
    expect(chess.history()).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6'])
  })
})
