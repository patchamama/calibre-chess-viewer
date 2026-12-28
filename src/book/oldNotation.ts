import { Chess } from 'chess.js'
import { squaresOf } from '../chess/fen'
import { extractProseText } from '../chess/proseText'
import { oldMoves, type OldLang } from '../chess/shared/notation/descriptive'
import type { Modernised, ModerniseOptions } from '../chess/shared/notation/modernise'
import { boardsIn } from '../content/findBoards'
import { FEN } from '../content/look'
import { fenOfDiagram, turnIn } from '../content/position'
import { greyOf, placementOf, type Reading } from '../content/readPieces'
import { named, type Epub } from '../server/epub'
import type { Task } from './oldWorker'
import type { OldMove } from './markOld'
import { pictureOf, placeOf } from './diagrams'

/** The moves of a book in the old notation ("P-K4", "P4R"), by page, with the modern ones. No pages: the book does not use it. */
export interface Old { version: number; pages: Record<string, OldMove[]>; told: number; left: number }
export const VERSION = 8

const PIECES: Record<string, string> = { '♔': 'K', '♕': 'Q', '♖': 'R', '♗': 'B', '♘': 'N' }
function after(fen: string | undefined, figurine: string): string | undefined {
  if (!fen) return undefined
  try { return new Chess(fen).move(figurine.trim().replace(/[♔-♙]/g, (f) => PIECES[f] ?? '').replace(/[!?]+$/, '')).after } catch { return undefined }
}

const MODERN = /(?<![\p{L}\d])[KQRBNTDACSL♔-♟]?[a-h]?[1-8]?[x×:]?[a-h][1-8](?![\p{L}\d])/gu
/** The language of the old notation of a text, or null when it is not written in it. */
export function oldLangOf(text: string): OldLang | null {
  const count = (lang: OldLang) => text.match(oldMoves(lang))?.length ?? 0
  const [es, en] = [count('es'), count('en')]
  return Math.max(es, en) >= 20 && Math.max(es, en) > (text.match(MODERN)?.length ?? 0) ? (es > en ? 'es' : 'en') : null
}

/** What takes long: reading the diagrams and following the moves. */
export interface Helpers { read: (board: Float32Array) => Promise<Reading>; convert: (text: string, lang: OldLang, options: ModerniseOptions) => Promise<Modernised>; close: () => void }
/** In threads of their own, so that the page goes on. */
function threads(signal: AbortSignal): Helpers {
  const all = Array.from({ length: Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) }, () => ({ worker: new Worker(new URL('./oldWorker.ts', import.meta.url), { type: 'module' }), last: Promise.resolve() as Promise<unknown> }))
  let turn = 0
  const ask = <T>(task: Task): Promise<T> => {
    const one = all[turn++ % all.length]
    const mine = one.last.catch(() => {}).then(() => new Promise<T>((resolve, reject) => {
      signal.throwIfAborted()
      const stop = () => reject(signal.reason)
      signal.addEventListener('abort', stop, { once: true })
      one.worker.onmessage = (e: MessageEvent<T>) => { signal.removeEventListener('abort', stop); resolve(e.data) }
      one.worker.onerror = (e) => reject(new Error(e.message))
      one.worker.postMessage(task)
    }))
    one.last = mine
    return mine
  }
  return { read: (board) => ask({ board }), convert: (text, lang, options) => ask({ text, lang, options }), close: () => all.forEach((a) => a.worker.terminate()) }
}

/** Reads the whole book at once: a game can go on in the next page, and an ending starts at its diagram. */
export async function readOld(book: Epub, progress: (part: number) => void, signal: AbortSignal, helpers?: Helpers): Promise<Old> {
  const pages = book.spine.map(({ name }) => {
    const doc = book.page(name)
    return { name, doc, ...extractProseText(named(doc, 'body')[0] ?? doc.documentElement), from: 0 }
  })
  let whole = ''
  for (const p of pages) { p.from = whole.length; whole += `${p.text}\n` }
  const lang = oldLangOf(whole)
  if (!lang) return { version: VERSION, pages: {}, told: 0, left: 0 }
  progress(0.02)
  const help = helpers ?? threads(signal)
  try {
    const images = pages.flatMap((p) => named(p.doc, 'img').map((img) => ({ img, p })))
    const readings = new Map<string, Promise<Reading | null>>()
    let done = 0
    const found = await Promise.all(images.map(async ({ img, p }) => {
      const at = placeOf(p.map, img)
      const said = FEN.exec(img.getAttribute('data-fen') ?? '')?.[0] ?? FEN.exec(img.getAttribute('alt') ?? '')?.[0]
      const file = said ? null : book.nameOf(img.getAttribute('src') ?? '', p.name)
      if (file && book.files[file].length && !readings.has(file)) readings.set(file, (async () => {
        const picture = await pictureOf(book, file)
        const box = picture?.naturalWidth ? boardsIn(picture)[0] : null
        const grey = box && greyOf(picture!, box)
        return grey ? help.read(grey) : null
      })())
      const read = file ? await readings.get(file) ?? null : null
      signal.throwIfAborted()
      progress(0.02 + (0.58 * ++done) / images.length)
      const fen = said ?? (read && fenOfDiagram(squaresOf(placementOf(read.squares)), turnIn(p.text.slice(0, at), p.text.slice(at))))
      if (!fen) return []
      const position = / /.test(fen) ? fen : `${fen} w - - 0 1`
      try { new Chess(position) } catch { return [] }
      // Read from an old print, it can have a piece wrong: only a line that can be played from it counts.
      return [{ at: p.from + at, fen: position, sure: !!said || read!.sure > 0.9 }]
    }))
    const positions = found.flat()
    let { changes, left } = await help.convert(whole, lang, { positions })
    // A scanned book has each page in one paragraph: its games are looked for inside the text.
    if (changes.length * 3 < left.length) { const again = await help.convert(whole, lang, { positions, unbroken: true }); if (again.changes.length > changes.length) ({ changes, left } = again) }
    progress(1)
    const out: Old = { version: VERSION, pages: {}, told: changes.length, left: left.length }
    for (const c of changes) {
      const p = pages.findLast((x) => x.from <= c.start)!
      if (c.end - p.from <= p.text.length) (out.pages[p.name] ??= []).push({ start: c.start - p.from, end: c.end - p.from, san: c.correct, after: after(c.fen, c.correct) })
    }
    return out
  } finally { if (!helpers) help.close() }
}
