import { boardsOf } from '../book/diagrams'
import type { Opinion } from '../chess/protocol'
import { getBoards, getOpinion, keepBoards, openBook } from '../server/store'
import { studio } from './study'

/** How far the diagrams of the whole book are: the part of its pages looked at, the boards read, and those evaluated. */
export interface Ahead { part: number; boards: number; judged: number; ended: boolean }
/** Nobody has touched the book for this long. */
export const QUIET = 6000

/** Waits until nobody has touched the page for a while and it is on the screen. */
export async function quiet(last: () => number, signal: AbortSignal, now = Date.now, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))): Promise<void> {
  for (;;) {
    signal.throwIfAborted()
    const left = document.hidden ? QUIET : last() + QUIET - now()
    if (left <= 0) return
    await wait(Math.max(200, left))
  }
}

/** Reads and evaluates every diagram of a book while it is not touched, and keeps it. What was kept another day is not done again. */
export async function workAhead(id: number, { signal, last, said, progress }: { signal: AbortSignal; last: () => number; said: (o: Opinion) => void; progress: (a: Ahead) => void }): Promise<void> {
  const rest = () => quiet(last, signal)
  await rest()
  const book = await openBook(id)
  if (!book) return
  const kept = await getBoards(id)
  const { epub } = book
  const fens = new Set<string>()
  let boards = 0
  for (const [n, { name }] of epub.spine.entries()) {
    signal.throwIfAborted()
    const pictures = (kept[name] ??= [])
    const before = pictures.filter(Boolean).length
    for await (const { reading } of boardsOf(epub, { name, doc: epub.page(name) }, pictures, signal, rest)) {
      boards += reading.boards.length
      for (const b of reading.boards) if (b.legal) fens.add(b.fen)
    }
    // Page by page: a closed book goes on from here.
    if (pictures.filter(Boolean).length > before) await keepBoards(id, kept)
    progress({ part: (n + 1) / epub.spine.length, boards, judged: 0, ended: false })
  }
  const s = studio()
  let judged = 0
  try {
    for (const fen of fens) {
      signal.throwIfAborted()
      if (!await getOpinion(fen)) {
        await rest()
        const opinion = await s.study(fen)
        if (opinion && !signal.aborted) said(opinion)
      }
      progress({ part: 1, boards: fens.size, judged: ++judged, ended: judged === fens.size })
    }
    if (!fens.size) progress({ part: 1, boards, judged: 0, ended: true })
  } finally { s.close() }
}
