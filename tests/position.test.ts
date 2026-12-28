import { describe, expect, it } from 'vitest'
import { squaresOf } from '../src/chess/fen'
import { recognizeGames } from '../src/chess/shared'
import { childrenOf, listOf, nextOf, previousOf, type Item } from '../src/chess/tree'
import { fenOfDiagram, findNode, nameOf, turnIn } from '../src/content/position'
import { placementOf, seenFromBlack } from '../src/content/readPieces'

const text = '1.e4 e5 2.Nf3 d6 3.d4 Bg4\nThe solid move is 3...exd4 4.Nxd4 Nf6.\n4.dxe5 Bxf3 5.Qxf3 dxe5\n'
const games = recognizeGames(text, { algorithm: 2 })
const { tree } = games[0]
const print = (items: Item[]): string => items.map((i) => (i.kind === 'line' ? `(${print(i.items)})` : `${i.number}${i.node.san}`)).join(' ')

describe('the game of a text', () => {
  it('lists the moves with their variations where they leave the line', () => {
    expect(print(listOf(tree))).toBe('1.e4 e5 2.Nf3 d6 3.d4 Bg4 (3…exd4 4.Nxd4 Nf6) 4.dxe5 Bxf3 5.Qxf3 dxe5')
  })
  it('goes forward by the main line and back to the start', () => {
    const first = nextOf(tree, null)!
    expect(tree.nodes.get(first)!.san).toBe('e4')
    expect(previousOf(tree, first)).toBeNull()
    const d4 = [...tree.nodes.values()].find((n) => n.san === 'd4')!
    expect(childrenOf(tree, d4.id).map((n) => n.san)).toEqual(['Bg4', 'exd4'])
  })
})

describe('the position of a diagram', () => {
  const after = (san: string) => [...tree.nodes.values()].find((n) => n.san === san)!
  it('is found in the game, with a badly read square too', () => {
    const squares = squaresOf(after('Bxf3').fen!)
    expect(findNode(games, squares, text.length)?.node).toBe(after('Bxf3').id)
    const bad = squares.map((s, i) => (i === 0 ? 'q' : s))
    expect(findNode(games, bad, text.length)).toBeNull()
    expect(findNode(games, bad, text.length, 1)?.node).toBe(after('Bxf3').id)
  })
  it('takes the side to move from the text next to it', () => {
    expect(turnIn('', '18) Juegan negras: mate en una')).toBe('b')
    expect(turnIn('White to move and win', 'Diagram 3')).toBe('w')
    expect(turnIn('', 'After the exchange')).toBeNull()
    const squares = squaresOf('8/7R/2p5/2P2k2/7p/3nBK1P/2r2P2/8')
    expect(fenOfDiagram(squares, 'b')).toBe('8/7R/2p5/2P2k2/7p/3nBK1P/2r2P2/8 b - - 0 1')
  })
  it('gives the move to the side that is in check when nothing is written', () => {
    expect(fenOfDiagram(squaresOf('4k3/8/8/8/8/8/8/4RK2'), null).split(' ')[1]).toBe('b')
  })
  it('turns a board that is seen from the side of Black', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R'
    const upside = [...squaresOf(fen)].reverse()
    expect(seenFromBlack(squaresOf(fen))).toBe(false)
    expect(seenFromBlack(upside)).toBe(true)
    expect(placementOf(upside)).toBe(fen)
  })
})

describe('the name of a game', () => {
  it('is the line of its players, although the place comes after them', () => {
    expect(nameOf('Some text before it.\n♔ Anderssen – ♚ Dufresne\nBerlin, 1852\nThe position comes from a popular opening. Black is lost.\n')).toBe('Anderssen – Dufresne')
  })
  it('is a short title, and nothing when only prose or moves are before it', () => {
    expect(nameOf('Text.\nThe opera game\n')).toBe('The opera game')
    expect(nameOf('We saw 12. Nf3 – Bg4 here and it was good.\n')).toBe('')
  })
})

describe('the players of a game', () => {
  it('are read from lines of their own, with the place and the year', async () => {
    const { nameOf, playersIn } = await import('../src/content/position')
    const before = 'Some text.\nBlancas: Anderssen\nNegras: Dufresne\nBerlín, 1852\n«La Siempreviva»\nThe position comes from an opening that was popular, after:'
    expect(playersIn(before)).toEqual({ white: 'Anderssen', black: 'Dufresne', place: 'Berlín', year: '1852' })
    expect(nameOf(before)).toBe('Anderssen – Dufresne, 1852')
    expect(playersIn('White: a move\nBlack wins.')).toBeNull()
  })
})
