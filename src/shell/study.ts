import { createStockfishWorker } from '../chess/engineWorker'
import type { Opinion } from '../chess/protocol'
import { opinionOf } from './useDiagrams'

/** Asks Stockfish for one position after another. */
export function studio(depth = 14): { study: (fen: string) => Promise<Opinion | null>; close: () => void } {
  let worker: Worker | null = null
  const known = new Map<string, Opinion>()
  return {
    study: (fen) => known.has(fen) ? Promise.resolve(known.get(fen)!) : new Promise((resolve) => {
      worker ??= createStockfishWorker(new URL('stockfish/stockfish-18-lite-single.js', document.baseURI).href)
      const late = window.setTimeout(() => resolve(null), 20000)
      worker.onmessage = ({ data }) => {
        if (data.fen !== fen || data.type !== 'lines' || !data.final) return
        window.clearTimeout(late)
        const o = data.lines.length ? opinionOf(fen, data.lines) : null
        if (o) known.set(fen, o)
        resolve(o)
      }
      worker.postMessage({ type: 'lines', fen, count: 3, depth })
    }),
    close: () => worker?.terminate(),
  }
}
