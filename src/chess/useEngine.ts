import { useEffect, useRef, useState } from 'react'
import { createStockfishWorker } from './engineWorker'
import { engineSafeFen } from './safeFen'

export interface EngineLine { idx: number; pv: string[]; depth: number; scoreCp?: number; mate?: number }
export interface Evaluation { fen: string; lines: EngineLine[]; final: boolean }

/** Stockfish on the position shown, in a worker of this page. Null while it is off or has said nothing. */
export function useEngine(fen: string, on: boolean, count = 3, depth = 20): { evaluation: Evaluation | null; error: string | null } {
  const worker = useRef<Worker | null>(null)
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!on) return
    const w = createStockfishWorker(new URL('stockfish/stockfish-18-lite-single.js', document.baseURI).href)
    worker.current = w
    w.onmessage = ({ data }) => {
      if (data.type === 'lines') setEvaluation({ fen: data.fen, lines: data.lines, final: data.final })
      if (data.type === 'error') setError(data.message)
    }
    w.onerror = () => setError('The engine could not start')
    return () => { w.terminate(); worker.current = null }
  }, [on])
  useEffect(() => {
    if (!on || !engineSafeFen(fen)) return
    // Going quickly through the moves does not start a search for each one.
    const t = setTimeout(() => worker.current?.postMessage({ type: 'lines', fen, count, depth }), 120)
    return () => clearTimeout(t)
  }, [fen, on, count, depth])
  return { evaluation: on && evaluation?.fen === fen ? evaluation : null, error: on ? error : null }
}

/** The score seen by White, in pawns or as a mate, and the part of the bar that is White's. */
export function whiteScore(line: Pick<EngineLine, 'scoreCp' | 'mate'>, fen: string): { text: string; share: number } {
  const sign = fen.split(' ')[1] === 'b' ? -1 : 1
  if (line.mate !== undefined) {
    const winning = line.mate === 0 ? -sign : line.mate * sign
    return { text: line.mate === 0 ? '#' : `${winning > 0 ? '' : '−'}#${Math.abs(line.mate)}`, share: winning > 0 ? 1 : 0 }
  }
  const cp = (line.scoreCp ?? 0) * sign
  return { text: `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${(Math.abs(cp) / 100).toFixed(2)}`, share: 1 / (1 + Math.exp(-0.00368208 * cp)) }
}
