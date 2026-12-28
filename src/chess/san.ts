import { Chess } from 'chess.js'

/** The moves of an engine line in letters, from the position it starts in. */
export function sanLine(fen: string, pv: string[], most = 8, numbers = true): string {
  const chess = new Chess(fen)
  const out: string[] = []
  for (const uci of pv.slice(0, most)) {
    const before = !numbers ? '' : chess.turn() === 'w' ? `${chess.moveNumber()}.` : out.length ? '' : `${chess.moveNumber()}…`
    try { out.push(before + chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san) } catch { break }
  }
  return out.join(' ')
}
