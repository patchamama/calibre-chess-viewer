/** The board of a FEN: letter of each square, "" when empty, from a8 to h1. */
export const squaresOf = (fen: string): string[] => fen.split(' ')[0].split('/').flatMap((row) => [...row].flatMap((c) => (/\d/.test(c) ? Array<string>(Number(c)).fill('') : [c])))

export const boardFen = (squares: string[]): string => Array.from({ length: 8 }, (_, r) => squares.slice(r * 8, r * 8 + 8).map((s) => s || '1').join('').replace(/1+/g, (ones) => String(ones.length))).join('/')

/** A whole FEN, with the castlings that the places of kings and rooks still allow. */
export function fenOf(squares: string[], turn: 'w' | 'b'): string {
  const can = [['K', 60, 63], ['Q', 60, 56], ['k', 4, 7], ['q', 4, 0]] as const
  const rights = can.filter(([c, king, rook]) => { const white = c < 'a'; return squares[king] === (white ? 'K' : 'k') && squares[rook] === (white ? 'R' : 'r') }).map(([c]) => c).join('')
  return `${boardFen(squares)} ${turn} ${rights || '-'} - 0 1`
}
