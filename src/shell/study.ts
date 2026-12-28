import { createStockfishWorker } from '../chess/engineWorker'
import type { Opinion } from '../chess/protocol'
import { DEPTH, getOpinion, keepOpinion } from '../server/store'
import { opinionOf } from './useDiagrams'

/** Asks Stockfish for one position after another. What it said before, even another day, is not asked again. */
export function studio(depth = DEPTH): { study: (fen: string) => Promise<Opinion | null>; close: () => void } {
  let worker: Worker | null = null
  const known = new Map<string, Opinion>()
  const ask = (fen: string) => new Promise<Opinion | null>((resolve) => {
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
    })
  return {
    study: async (fen) => {
      const had = known.get(fen) ?? await getOpinion(fen).catch(() => undefined)
      if (had) { known.set(fen, had); return had }
      const o = await ask(fen)
      if (o) await keepOpinion(o).catch(() => {})
      return o
    },
    close: () => worker?.terminate(),
  }
}
