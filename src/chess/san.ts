import { Chess } from 'chess.js'

export interface Step { text: string; san: string; from: string; to: string; fen: string }
/** The moves of an engine line in letters, each with the position it leads to. */
export function stepsOf(fen: string, pv: string[], most = 8, numbers = true): Step[] {
  const chess = new Chess(fen)
  const out: Step[] = []
  for (const uci of pv.slice(0, most)) {
    const before = !numbers ? '' : chess.turn() === 'w' ? `${chess.moveNumber()}.` : out.length ? '' : `${chess.moveNumber()}…`
    try { const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); out.push({ text: before + m.san, san: m.san, from: m.from, to: m.to, fen: m.after }) } catch { break }
  }
  return out
}
export const sanLine = (fen: string, pv: string[], most?: number, numbers?: boolean): string => stepsOf(fen, pv, most, numbers).map((s) => s.text).join(' ')
