/** What a position shows besides its pieces: what each side has lost, and its castling. */
const FULL: Record<string, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 }
const WORTH: Record<string, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 }

/** The pieces that each side has lost, best first, as FEN letters; `ahead` is White's material over Black's. */
export function capturedOf(fen: string): { white: string[]; black: string[]; ahead: number } {
  const board = fen.split(' ')[0]
  const count = (letter: string) => board.split(letter).length - 1
  const side = (up: boolean) => {
    const has = (p: string) => count(up ? p.toUpperCase() : p)
    // A second queen was a pawn, which nobody took.
    const promoted = ['q', 'r', 'b', 'n'].reduce((n, p) => n + Math.max(0, has(p) - FULL[p]), 0)
    const lost = Object.keys(FULL).flatMap((p) => Array<string>(Math.max(0, FULL[p] - has(p) - (p === 'p' ? promoted : 0))).fill(up ? p.toUpperCase() : p))
    return { lost, worth: Object.keys(FULL).reduce((n, p) => n + has(p) * WORTH[p], 0) }
  }
  const [w, b] = [side(true), side(false)]
  return { white: w.lost, black: b.lost, ahead: w.worth - b.worth }
}

export interface Castling { /** How it castled in the moves that led here. */ done: 'O-O' | 'O-O-O' | null; /** What it may still do. */ short: boolean; long: boolean }
export function castlingOf(fen: string, played: { white: boolean; san: string }[]): { white: Castling; black: Castling } {
  const rights = fen.split(' ')[2] ?? '-'
  const side = (white: boolean): Castling => {
    const move = played.find((m) => m.white === white && /^[O0]-[O0]/.test(m.san))
    return { done: move ? (/^[O0]-[O0]-[O0]/.test(move.san) ? 'O-O-O' : 'O-O') : null, short: rights.includes(white ? 'K' : 'k'), long: rights.includes(white ? 'Q' : 'q') }
  }
  return { white: side(true), black: side(false) }
}
