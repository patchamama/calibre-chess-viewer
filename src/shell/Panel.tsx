import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Board, type Arrow, type Move } from '../chess/Board'
import type { FromText } from '../chess/protocol'
import type { RecognizedGame } from '../chess/shared'
import { childrenOf, fenAt, listOf, nextOf, previousOf, START, type Item } from '../chess/tree'
import { useEngine, whiteScore } from '../chess/useEngine'
import { t } from '../i18n'
import { SetUp } from './SetUp'

type Pressed = Extract<FromText, { chessViewer: 'open' | 'square' | 'diagram' }>
export interface Chosen { message: Pressed; onPage: boolean; at: number }

/** Where the board is: a move of a game of the text or a position of its own, and what the reader has played from there. */
interface Place { game: RecognizedGame | null; index: number; node: string | null; fen: string; mine: Move[] }
const NOWHERE: Place = { game: null, index: -1, node: null, fen: START, mine: [] }

/** A FEN with all its parts, from one that may give only the board. */
const whole = (fen: string) => { const [board, turn = 'w', castling = '-', passing = '-', half = '0', move = '1'] = fen.split(' '); return [board, turn, castling, passing, half, move].join(' ') }

interface Props {
  page: Extract<FromText, { chessViewer: 'games' }> | null
  chosen: Chosen | null
  onShow: (game: number, node: string | null) => void
  onHide: () => void
}

/** The moves of an engine line in letters, from the position it starts in. */
export function sanLine(fen: string, pv: string[], most = 8): string {
  const chess = new Chess(fen)
  const out: string[] = []
  for (const uci of pv.slice(0, most)) {
    const before = chess.turn() === 'w' ? `${chess.moveNumber()}.` : out.length ? '' : `${chess.moveNumber()}…`
    try { out.push(before + chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san) } catch { break }
  }
  return out.join(' ')
}

/** The squares of the move that led from one position to the next. */
function squaresOfMove(before: string, san: string | undefined): { from: string; to: string } | null {
  if (!san) return null
  try { const m = new Chess(before).move(san); return { from: m.from, to: m.to } } catch { return null }
}

export function Panel({ page, chosen, onShow, onHide }: Props) {
  const [place, setPlace] = useState<Place>(NOWHERE)
  const [flipped, setFlipped] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [engine, setEngine] = useState(() => localStorage.getItem('engine') !== 'off')
  const [square, setSquare] = useState<string | null>(null)
  const [diagram, setDiagram] = useState<Extract<Pressed, { chessViewer: 'diagram' }> | null>(null)
  const [setting, setSetting] = useState(false)
  const [seen, setSeen] = useState<Chosen | null>(null)

  // Until something is pressed, the board waits at the start of the first game of the page.
  const [arrived, setArrived] = useState<Props['page']>(null)
  if (page && page !== arrived) {
    setArrived(page)
    const first = page.games[0]
    if (first && !chosen && !place.mine.length && !setting) setPlace({ game: first, index: 0, node: null, fen: fenAt(first.tree, null), mine: [] })
  }

  // What was pressed in the text.
  if (chosen && chosen.at !== seen?.at) {
    const m = chosen.message
    const game = page?.games[m.game] ?? null
    setSeen(chosen)
    setPlaying(false)
    setSetting(false)
    setSquare(m.chessViewer === 'square' ? m.square : null)
    setDiagram(m.chessViewer === 'diagram' ? m : null)
    if (m.chessViewer === 'open' && game) setPlace({ game, index: m.game, node: m.node, fen: fenAt(game.tree, m.node), mine: [] })
    if (m.chessViewer === 'diagram') {
      if (m.turned !== flipped) setFlipped(m.turned)
      if (m.fen) setPlace({ ...NOWHERE, fen: whole(m.fen) })
      else if (game) setPlace({ game, index: m.game, node: m.node, fen: fenAt(game.tree, m.node), mine: [] })
      else setSetting(true)
    }
  }

  const { game, node, mine } = place
  const tree = game?.tree ?? null
  const fen = mine.at(-1)?.fen ?? place.fen
  const onPage = game !== null && page?.games[place.index] === game
  const go = (id: string | null) => {
    if (!tree) return
    setPlace({ ...place, node: id, fen: fenAt(tree, id), mine: [] })
    setSquare(null)
    setDiagram(null)
    if (onPage) onShow(place.index, id)
  }
  const back = () => { if (mine.length) setPlace({ ...place, mine: mine.slice(0, -1) }); else if (node) go(previousOf(tree!, node)) }
  const forward = () => { const next = tree && !mine.length ? nextOf(tree, node) : null; if (next) go(next); else setPlaying(false) }
  const end = () => { if (!tree) return; let at = node; for (let n = nextOf(tree, at); n; n = nextOf(tree, at)) at = n; go(at) }
  const onMove = (m: Move) => {
    const known = tree && !mine.length ? childrenOf(tree, node).find((c) => c.fen!.split(' ').slice(0, 2).join() === m.fen.split(' ').slice(0, 2).join()) : null
    setPlaying(false)
    if (known) go(known.id)
    else setPlace({ ...place, mine: [...mine, m] })
  }
  const open = (index: number) => {
    const g = page?.games[index]
    if (!g) return
    setPlace({ game: g, index, node: null, fen: fenAt(g.tree, null), mine: [] })
    setDiagram(null)
    setSetting(false)
    onShow(index, null)
  }

  const step = useRef(forward)
  useEffect(() => { step.current = forward })
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => step.current(), 1100)
    return () => clearInterval(timer)
  }, [playing])

  const keys = useRef({ back, forward })
  useEffect(() => { keys.current = { back, forward } })
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('select, input')) return
      if (e.key === 'ArrowLeft') keys.current.back()
      else if (e.key === 'ArrowRight') keys.current.forward()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [])

  const { evaluation, error } = useEngine(fen, engine && !setting)
  const best = evaluation?.lines[0]
  const score = best ? whiteScore(best, fen) : null
  const last = useMemo(() => {
    if (mine.length) return mine.at(-1)!
    return tree && node ? squaresOfMove(fenAt(tree, previousOf(tree, node)), tree.nodes.get(node)?.san) : null
  }, [mine, tree, node])
  const next = tree && !mine.length ? childrenOf(tree, node) : []
  const arrows: Arrow[] = (evaluation?.lines ?? []).filter((l) => l.pv[0]).slice(0, 2).map((l, i) => ({ from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), kind: i ? 'other' : 'best' }))
  const list = useMemo(() => (tree ? listOf(tree) : []), [tree])

  if (setting) return <aside className="panel"><SetUp fen={fen} picture={diagram?.picture ?? null} flipped={flipped} onCancel={() => setSetting(false)} onDone={(f) => { setPlace({ ...NOWHERE, fen: f }); setSetting(false) }} /></aside>
  return (
    <aside className="panel" aria-label={t.title}>
      <div className="top">
        <select aria-label={t.game} value={onPage ? place.index : ''} onChange={(e) => open(Number(e.target.value))} disabled={!page?.games.length}>
          <option value="" disabled>{page && !page.games.length ? t.noGames : t.pressMove}</option>
          {page?.games.map((g, i) => <option key={i} value={i}>{page.labels[i] || `${t.game} ${i + 1}`}</option>)}
        </select>
        <button type="button" className="hide" onClick={onHide} aria-label={t.hide} title={t.hide}>×</button>
      </div>
      <div className="play">
        <div className="bar" role="img" aria-label={`${t.eval}: ${score?.text ?? '…'}`} data-flipped={flipped || undefined}>{engine && <><i style={{ height: `${(score?.share ?? 0.5) * 100}%` }} /><b className={(score?.share ?? 0.5) >= 0.5 ? 'white' : 'black'}>{score?.text.replace(/^[+−](?=\d)/, '').replace(/(\.\d)\d$/, '$1')}</b></>}</div>
        <Board fen={fen} flipped={flipped} last={last} arrows={engine ? arrows : []} marked={square} onMove={onMove} />
      </div>
      <div className="controls">
        <button type="button" onClick={() => go(null)} disabled={!tree} aria-label={t.start} title={t.start}><Icon d="M6 5v14M19 5l-9 7 9 7z" /></button>
        <button type="button" onClick={back} disabled={!mine.length && !node} aria-label={t.previous} title={t.previous}><Icon d="M16 5l-9 7 9 7z" /></button>
        <button type="button" onClick={() => setPlaying(!playing)} disabled={!next.length && !playing} aria-label={playing ? t.pause : t.play} title={playing ? t.pause : t.play}><Icon d={playing ? 'M7 5v14M17 5v14' : 'M12 4a8 8 0 100 16 8 8 0 000-16zM10 9l5 3-5 3z'} /></button>
        <button type="button" onClick={forward} disabled={!next.length} aria-label={t.next} title={t.next}><Icon d="M8 5l9 7-9 7z" /></button>
        <button type="button" onClick={end} disabled={!next.length} aria-label={t.end} title={t.end}><Icon d="M18 5v14M5 5l9 7-9 7z" /></button>
        <button type="button" onClick={() => setFlipped(!flipped)} aria-label={t.flip} title={t.flip}><Icon d="M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4" /></button>
        <button type="button" onClick={() => { setDiagram(null); setSetting(true) }}>{t.setUp}</button>
      </div>
      {diagram && (
        <div className="diagram">
          {diagram.picture && <img src={diagram.picture} alt={t.diagram} />}
          <p>{diagram.source === 'text' ? t.printed : diagram.source === 'game' ? t.guessed : t.read} <button type="button" onClick={() => setSetting(true)}>{t.setUp}</button></p>
        </div>
      )}
      {next.length > 1 && <div className="branches" role="group" aria-label={t.which}>{next.map((n) => <button key={n.id} type="button" onClick={() => go(n.id)}>{n.color === 'white' ? `${n.moveNumber}.` : `${n.moveNumber}…`}{n.san}</button>)}</div>}
      {mine.length > 0 && <p className="mine"><b>{t.yours}</b> {mine.map((m) => m.san).join(' ')} <button type="button" onClick={() => setPlace({ ...place, mine: [] })}>{t.returnText}</button></p>}
      <section className="engine">
        <label><input type="checkbox" checked={engine} onChange={(e) => { setEngine(e.target.checked); localStorage.setItem('engine', e.target.checked ? 'on' : 'off') }} /> {t.engine}</label>
        {engine && best && <span>Stockfish 18, {t.depth} {best.depth}</span>}
        {engine && (error ? <p role="alert">{error}</p> : evaluation ? <ol>{evaluation.lines.map((l) => <li key={l.idx}><b>{whiteScore(l, fen).text}</b> {sanLine(fen, l.pv)}</li>)}</ol> : <p>{t.thinking}</p>)}
      </section>
      {list.length > 0 && <div className="moves"><Moves items={list} now={mine.length ? null : node} onGo={go} /></div>}
    </aside>
  )
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>

function Moves({ items, now, onGo }: { items: Item[]; now: string | null; onGo: (id: string) => void }) {
  return items.map((item, i) => item.kind === 'line'
    ? <span key={i} className="line">(<Moves items={item.items} now={now} onGo={onGo} />) </span>
    : <span key={item.node.id}><button type="button" aria-current={item.node.id === now || undefined} ref={item.node.id === now ? intoView : undefined} onClick={() => onGo(item.node.id)}>{item.number}{item.node.san}</button> </span>)
}
/** Scrolls only the list of moves, never the page around it. */
function intoView(e: HTMLElement | null) {
  const box = e?.closest<HTMLElement>('.moves')
  if (!e || !box) return
  const [a, b] = [e.getBoundingClientRect(), box.getBoundingClientRect()]
  if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - b.height / 2
}
