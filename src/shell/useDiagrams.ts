import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createStockfishWorker } from '../chess/engineWorker'
import { DEPTH, getOpinion, keepOpinion } from '../server/store'
import type { DiagramStyle, FromText, Opinion, ToText } from '../chess/protocol'
import { whiteScore, type EngineLine } from '../chess/useEngine'
import { lookOf, printLook, type Mode } from '../chess/looks'
import type { Options } from './useOptions'
import { workAhead, type Ahead } from './ahead'
import { t } from '../i18n'

const FIRST: DiagramStyle = { redraw: true, own: false, light: '#f0d9b5', dark: '#b58863', caption: true, bar: true, print: false, ahead: true }
const COLOUR = /^#[0-9a-f]{6}$/i

/** The style kept in this browser; what is missing or broken in it is as at first. */
export function styleFrom(kept: string | null): DiagramStyle {
  let said: Partial<DiagramStyle> = {}
  try { said = JSON.parse(kept ?? '{}') ?? {} } catch { /* as at first */ }
  const colour = (key: 'light' | 'dark') => (COLOUR.test(String(said[key])) ? said[key]! : FIRST[key])
  const yes = (key: 'redraw' | 'own' | 'caption' | 'bar' | 'print' | 'ahead') => (typeof said[key] === 'boolean' ? said[key]! : FIRST[key])
  return { redraw: yes('redraw'), own: yes('own'), light: colour('light'), dark: colour('dark'), caption: yes('caption'), bar: yes('bar'), print: yes('print'), ahead: yes('ahead') }
}

/** The diagrams have the look of the page, unless other squares were chosen for them. */
export const diagramLook = (style: DiagramStyle, o: Options, mode: Mode) => style.print ? printLook(o.names) : lookOf(o.skin, mode, style.own ? style : o.own ? o : null, o.names, o.custom)

export function opinionOf(fen: string, lines: EngineLine[]): Opinion {
  const [best] = lines
  return { fen, score: whiteScore(best, fen).text, share: whiteScore(best, fen).share, lines: lines.map((l) => ({ score: whiteScore(l, fen).text, pv: l.pv.slice(0, 6) })) }
}

export interface Diagrams { style: DiagramStyle; count: { done: number; left: number } | null; /** How far the whole book is, worked out while nobody touches it. */ ahead: Ahead | null; onChange: (change: Partial<DiagramStyle>) => void }

/** The diagrams of the text drawn again: how, and what Stockfish says of each, one after the other. */
export function useDiagrams(id: number, send: (message: ToText) => void, board: boolean, options: Options, mode: Mode): Diagrams & { hear: (m: FromText) => void } {
  const [style, setStyle] = useState(() => styleFrom(localStorage.getItem('diagrams')))
  const [count, setCount] = useState<Diagrams['count']>(null)
  const worker = useRef<Worker | null>(null)
  const queue = useRef<string[]>([])
  const known = useRef(new Map<string, Opinion>())
  const touched = useRef(Date.now())
  const { mini, skinText } = options
  const skin = skinText && !(options.skin === 'classic' && options.mode === 'auto') ? options.skin : null
  const look = useMemo(() => diagramLook(style, options, mode), [style, options, mode])
  const settings = useCallback(() => send({ chessViewer: 'settings', board, across: options.across, halve: options.halve, diagrams: style, skin, mode, custom: options.custom, look, mini, lines: options.lines, main: options.main, marks: options.marks, letters: options.letters, old: options.old, words: { white: t.whiteMoves, black: t.blackMoves, maybe: t.maybe, also: t.also, large: t.seeLarge } }), [send, board, options.custom, options.across, options.halve, style, skin, mode, look, mini, options.lines, options.main, options.marks, options.letters, options.old])
  useEffect(settings, [settings])
  useEffect(() => () => { worker.current?.terminate(); worker.current = null }, [])

  const study = useCallback(() => {
    const fen = queue.current[0]
    if (!fen) return
    if (!worker.current) {
      worker.current = createStockfishWorker(new URL('stockfish/stockfish-18-lite-single.js', document.baseURI).href)
      worker.current.onmessage = ({ data }) => {
        if (data.type !== 'lines' || !data.final) return
        const opinion = opinionOf(data.fen, data.lines)
        known.current.set(data.fen, opinion)
        if (data.lines.length) void keepOpinion(opinion).catch(() => {})
        send({ chessViewer: 'opinion', opinion })
        queue.current = queue.current.filter((f) => f !== data.fen)
        study()
      }
    }
    worker.current.postMessage({ type: 'lines', fen, count: 3, depth: DEPTH })
  }, [send])

  const hear = useCallback((m: FromText) => {
    // A new page: what the last one asked for is not wanted any more.
    if (m.chessViewer === 'games') { queue.current = queue.current.slice(0, 1); setCount(null); settings() }
    if (m.chessViewer === 'redrawn') setCount({ done: m.done, left: m.left })
    if (m.chessViewer === 'busy') touched.current = Date.now()
    if (m.chessViewer !== 'evaluate') return
    const opinion = known.current.get(m.fen)
    if (opinion) send({ chessViewer: 'opinion', opinion })
    // What the engine said another day is not asked again.
    else void getOpinion(m.fen).catch(() => undefined).then((kept) => {
      if (kept) { known.current.set(m.fen, kept); send({ chessViewer: 'opinion', opinion: kept }) }
      else if (!queue.current.includes(m.fen) && queue.current.push(m.fen) === 1) study()
    })
  }, [send, settings, study])

  const onChange = useCallback((change: Partial<DiagramStyle>) => setStyle((old) => {
    const next = { ...old, ...change }
    localStorage.setItem('diagrams', JSON.stringify(next))
    return next
  }), [])
  const [ahead, setAhead] = useState<Ahead | null>(null)
  useEffect(() => {
    if (!style.ahead) { setAhead(null); return }
    const c = new AbortController()
    const touch = () => { touched.current = Date.now() }
    for (const name of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) window.addEventListener(name, touch, { passive: true, capture: true, signal: c.signal })
    workAhead(id, { signal: c.signal, last: () => touched.current, said: (opinion) => { known.current.set(opinion.fen, opinion); send({ chessViewer: 'opinion', opinion }) }, progress: setAhead }).catch((e) => { if (!c.signal.aborted) console.error(e) })
    return () => c.abort()
  }, [id, send, style.ahead])
  return { style, count, ahead, onChange, hear }
}
