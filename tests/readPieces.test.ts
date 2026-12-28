import { describe, expect, it } from 'vitest'
import { CELL, readBoard, readSquare } from '../src/content/readPieces'

const SIDE = CELL * 8
/** A plain pawn: a head, a body and a base. */
const pawn = (x: number, y: number) => Math.hypot(x - 11.5, y - 7) < 3.5 || (y > 9 && y < 18 && Math.abs(x - 11.5) < 1.5 + (y - 9) * 0.35) || (y >= 18 && y < 21 && Math.abs(x - 11.5) < 6.5)

/** A board whose squares are grey 150 and 220, with pawns painted on squares counted from the upper left corner. */
function board(pawns: Record<number, number>): Float32Array {
  return Float32Array.from({ length: SIDE * SIDE }, (_, i) => {
    const [x, y] = [i % SIDE, Math.floor(i / SIDE)]
    const [file, rank] = [Math.floor(x / CELL), Math.floor(y / CELL)]
    const ink = pawns[rank * 8 + file]
    return ink !== undefined && pawn(x % CELL, y % CELL) ? ink : (file + rank) % 2 ? 150 : 220
  })
}

describe('readBoard', () => {
  it('reads a black pawn', () => {
    expect(readBoard(board({ 11: 0 })).squares[11]).toBe('p')
  })

  it('does not take a faint shape of the wood for a black pawn', () => {
    const grey = board({ 11: 0, 51: 95 })
    const cell = Float32Array.from({ length: CELL * CELL }, (_, i) => grey[(6 * CELL + Math.floor(i / CELL)) * SIDE + 3 * CELL + (i % CELL)])
    expect(readSquare(cell).letter).toBe('p')
    const { squares } = readBoard(grey)
    expect(squares[11]).toBe('p')
    expect(squares[51]).toBe('')
  })
})
