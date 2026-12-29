import { ConvertOld } from './Choose'
import { spell, type Letters } from '../chess/notation'
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Chess } from 'chess.js'
import { Board, pieceUrl, type Arrow, type Move } from '../chess/Board'
import type { FromText } from '../chess/protocol'
import { watchMoves } from '../chess/mini'
import { stepsOf } from '../chess/san'
import { capturedOf, castlingOf, type Castling } from '../chess/state'
import type { RecognizedGame } from '../chess/shared'
import { childrenOf, fenAt, listOf, nextOf, numberOf, previousOf, START, stepFrom, type Item } from '../chess/tree'
import { useEngine, whiteScore } from '../chess/useEngine'
import { t } from '../i18n'
import { DiagramOptions } from './DiagramOptions'
import { SetUp } from './SetUp'
import { held } from './held'
import type { Diagrams } from './useDiagrams'
import { inScreen, type Change, type Options } from './useOptions'

type Pressed = Extract<FromText, { chessViewer: 'open' | 'square' | 'diagram' }>
/** What the keys pressed in the text do on the board. */
export interface Steer { step: (game: number, node: string | null, by: 1 | -1) => void; choose: (key: string) => void }
export interface Chosen { message: Pressed; onPage: boolean; at: number }

/** Where the board is: a move of a game of the text or a position of its own, and what the reader has played from there. */
interface Place { game: RecognizedGame | null; index: number; node: string | null; fen: string; mine: Move[] }
const NOWHERE: Place = { game: null, index: -1, node: null, fen: START, mine: [] }

/** A FEN with all its parts, from one that may give only the board. */
const whole = (fen: string) => { const [board, turn = 'w', castling = '-', passing = '-', half = '0', move = '1'] = fen.split(' '); return [board, turn, castling, passing, half, move].join(' ') }

interface Props {
  /** On a phone. */
  small: boolean
  steer: RefObject<Steer | null>
  /** The first moves of the lines to choose, and the one that is marked; none when there is no question. */
  onAsking: (lines: string[], pick: number) => void
  page: Extract<FromText, { chessViewer: 'games' }> | null
  chosen: Chosen | null
  diagrams: Diagrams
  options: Options
  onOptions: Change
  onSettings: () => void
  onGames: (first: number) => void
  onShow: (game: number, node: string | null) => void
  onHide: () => void
}

/** The squares of the move that led from one position to the next. */
function squaresOfMove(before: string, san: string | undefined): { from: string; to: string } | null {
  if (!san) return null
  try { const m = new Chess(before).move(san); return { from: m.from, to: m.to } } catch { return null }
}

export function Panel({ small, steer, onAsking, page, chosen, diagrams, options, onOptions, onSettings, onGames, onShow, onHide }: Props) {
  const [place, setPlace] = useState<Place>(NOWHERE)
  const [flipped, setFlipped] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [engine, setEngine] = useState(() => localStorage.getItem('engine') !== 'off')
  const [square, setSquare] = useState<string | null>(null)
  const [diagram, setDiagram] = useState<Extract<Pressed, { chessViewer: 'diagram' }> | null>(null)
  const [setting, setSetting] = useState(false)
  const [asking, setAsking] = useState<{ index: number; at: string | null; pick: number } | null>(null)
  /** The variations already followed, to tell them in the question. */
  const [followed, setFollowed] = useState<ReadonlySet<string>>(new Set())
  const [seen, setSeen] = useState<Chosen | null>(null)

  // Until something is pressed, the board waits at the start of the first game of the page.
  const [arrived, setArrived] = useState<Props['page']>(null)
  if (page && page !== arrived) {
    setArrived(page)
    setAsking(null)
    setFollowed(new Set())
    const first = page.games[0]
    if (first && !chosen && !place.mine.length && !setting) setPlace({ game: first, index: 0, node: null, fen: fenAt(first.tree, null), mine: [] })
  }

  // What was pressed in the text.
  if (chosen && chosen.at !== seen?.at) {
    const m = chosen.message
    const game = page?.games[m.game] ?? null
    setSeen(chosen)
    setAsking(null)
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
    setAsking(null)
    setSquare(null)
    setDiagram(null)
    if (onPage) onShow(place.index, id)
  }
  const back = () => { if (mine.length) setPlace({ ...place, mine: mine.slice(0, -1) }); else if (node) go(previousOf(tree!, node)) }
  const forward = () => { const next = tree && !mine.length ? nextOf(tree, node) : null; if (next) go(next); else setPlaying(false) }
  /** From a move of a game of the page: on, back, or the question of which line. */
  const walk = (index: number, from: string | null, by: 1 | -1) => {
    const g = index === place.index && game ? game : page?.games[index]
    if (!g) return
    const next = stepFrom(g.tree, from, by)
    setPlaying(false)
    const at = next.to === 'move' ? next.node : from
    setPlace({ game: g, index, node: at, fen: fenAt(g.tree, at), mine: [] })
    setDiagram(null)
    setSetting(false)
    setAsking(next.to === 'ask' ? { index, at: from, pick: 0 } : null)
    if (page?.games[index] === g) onShow(index, at)
  }
  const question = asking && tree && !mine.length && asking.index === place.index && asking.at === node ? { ...asking, lines: childrenOf(tree, node) } : null
  const take = (i: number) => {
    const line = question?.lines[i]
    if (!line) return
    setFollowed(new Set([...followed, `${place.index}:${line.id}`]))
    go(line.id)
  }
  const choose = (key: string) => {
    if (!question) return
    const n = question.lines.length
    if (key.startsWith('#')) take(Number(key.slice(1)))
    else if (key === 'ArrowRight' || key === 'Enter') take(question.pick)
    else if (key === 'ArrowDown' || key === 'ArrowUp') setAsking({ ...asking!, pick: (question.pick + (key === 'ArrowDown' ? 1 : n - 1)) % n })
    else setAsking(null)
  }
  const onward = () => { if (question) take(question.pick); else if (game && !mine.length) walk(place.index, node, 1) }
  useEffect(() => { steer.current = { step: walk, choose } })
  const isAsked = question !== null
  const offered = question?.lines.map((n) => numberOf(n, true) + spell(n.san, options.letters)).join('\n') ?? ''
  const pick = question?.pick ?? 0
  useEffect(() => onAsking(offered ? offered.split('\n') : [], pick), [offered, pick, onAsking])
  useEffect(() => () => onAsking([], 0), [onAsking])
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

  const keys = useRef({ back, onward, choose, open: isAsked })
  useEffect(() => { keys.current = { back, onward, choose, open: isAsked } })
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('select, input')) return
      const k = keys.current
      // Enter on a button presses that button.
      if (k.open && (/^(Arrow(Up|Down|Left|Right)|Escape)$/.test(e.key) || (e.key === 'Enter' && !(e.target as HTMLElement).closest('button, a')))) k.choose(e.key)
      else if (e.key === 'ArrowLeft') k.back()
      else if (e.key === 'ArrowRight') k.onward()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [])

  // The small boards over the moves of the engine and of the list.
  const tiny = useRef({ mini: options.mini, turned: flipped })
  useEffect(() => { tiny.current = { mini: options.mini, turned: flipped } })
  useEffect(() => watchMoves(document, '[data-fen]', (e) => ({ fen: e.dataset.fen!, from: e.dataset.from, to: e.dataset.to }), pieceUrl, () => tiny.current), [])

  const { evaluation, error } = useEngine(fen, engine && !setting && (options.bar || options.best), 3, options.depth)
  const best = evaluation?.lines[0]
  const score = best ? whiteScore(best, fen) : null
  const last = useMemo(() => {
    if (mine.length) return mine.at(-1)!
    return tree && node ? squaresOfMove(fenAt(tree, previousOf(tree, node)), tree.nodes.get(node)?.san) : null
  }, [mine, tree, node])
  const next = tree && !mine.length ? childrenOf(tree, node) : []
  const arrows: Arrow[] = !options.best ? [] : (evaluation?.lines ?? []).filter((l) => l.pv[0]).slice(0, 2).map((l, i) => ({ from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), kind: i ? 'other' : 'best' }))
  // The moves that led to this position, for the castling of each side.
  const played = useMemo(() => {
    const out = mine.map((m) => ({ white: m.fen.split(' ')[1] === 'b', san: m.san }))
    for (let at = node; tree && at; at = previousOf(tree, at)) { const n = tree.nodes.get(at); if (n) out.unshift({ white: n.color === 'white', san: n.san }) }
    return out
  }, [mine, node, tree])
  const sides = useMemo(() => ({ lost: capturedOf(fen), castling: castlingOf(fen, played) }), [fen, played])
  const side = (white: boolean) => (options.captured || options.castling) && <Side white={white} options={options} lost={white ? sides.lost.black : sides.lost.white} ahead={white ? sides.lost.ahead : -sides.lost.ahead} castling={white ? sides.castling.white : sides.castling.black} />
  const list = useMemo(() => (tree ? listOf(tree) : []), [tree])

  // On a phone it is in the bar of the board, to leave more room to it.
  const games = (
      <div className="top">
        <select aria-label={t.game} value={onPage ? place.index : ''} onChange={(e) => open(Number(e.target.value))} disabled={!page?.games.length}>
          <option value="" disabled>{page && !page.games.length ? t.noGames : t.pressMove}</option>
          {page?.games.map((g, i) => <option key={i} value={i}>{page.labels[i] || `${t.game} ${i + 1}`}</option>)}
        </select>
        {!!page?.games.length && <button type="button" onClick={() => onGames(onPage ? place.index : 0)} title={t.pgnTitle}>PGN</button>}
      </div>
  )
  /** What is asked or was played goes there too, so that the board is neither covered nor made smaller. */
  const inBar = question ? (
    <div className="which" role="group" aria-label={t.whichLine}>
      {question.lines.map((n, i) => <button key={n.id} type="button" aria-current={i === question.pick || undefined} onClick={() => take(i)}>{numberOf(n, true)}{spell(n.san, options.letters)}{i > 0 && followed.has(`${place.index}:${n.id}`) && ' ✓'}</button>)}
    </div>
  ) : mine.length ? (
    <p className="mine"><button type="button" onClick={() => setPlace({ ...place, mine: [] })}>{t.returnText}</button> <span>{spell(mine.map((m) => m.san).join(' '), options.letters)}</span></p>
  ) : games
    const frame = (children: ReactNode) => (
    <Window title={small && !setting ? inBar : <h2>{t.board}</h2>} floating={options.floating && !small} place={options.place} onPlace={(place) => onOptions({ place })} buttons={<>
      {!small && <button type="button" onClick={() => onOptions({ floating: !options.floating })} aria-label={options.floating ? t.toSide : t.toWindow} title={options.floating ? t.toSide : t.toWindow}><Icon d={options.floating ? 'M4 5h16v14H4zM14 5v14' : 'M9 4h11v11H9zM15 15v5H4V9h5'} /></button>}
      <button type="button" onClick={onSettings} aria-label={t.settings} title={t.settings}><Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" /></button>
      <button type="button" onClick={onHide} aria-label={t.hide} title={t.hide}><Icon d="M6 6l12 12M18 6L6 18" /></button>
    </>}>{children}</Window>
  )
  if (setting) return frame(<SetUp fen={fen} picture={diagram?.picture ?? null} flipped={flipped} onCancel={() => setSetting(false)} onDone={(f) => { setPlace({ ...NOWHERE, fen: f }); setSetting(false) }} />)
  return frame(
    <>
      {!small && games}
      <ConvertOld options={options} onChange={onOptions} />
      {small ? (options.captured || options.castling) && <div className="sides">{side(flipped)}{side(!flipped)}</div> : side(flipped)}
      <div className={options.bar ? 'play' : 'play bare'}>
        {options.bar && <div className="bar" role="img" aria-label={`${t.eval}: ${score?.text ?? '…'}`} data-flipped={flipped || undefined}>{engine && <><i style={{ height: `${(score?.share ?? 0.5) * 100}%` }} /><b className={(score?.share ?? 0.5) >= 0.5 ? 'white' : 'black'}>{score?.text.replace(/^[+−](?=\d)/, '').replace(/(\.\d)\d$/, '$1')}</b></>}</div>}
        <Board names={options.names} fen={fen} flipped={flipped} last={last} arrows={engine ? arrows : []} marked={square} onMove={onMove} />
      </div>
      {!small && side(!flipped)}
      {!small && question && (
        <div className="question" role="group" aria-label={t.whichLine}>
          <p>{t.whichLine}</p>
          {question.lines.map((n, i) => (
            <button key={n.id} type="button" className="to" aria-current={i === question.pick || undefined} onClick={() => take(i)} data-fen={n.fen} data-from={n.from} data-to={n.to}>
              <small>{i ? t.variation(i) : t.sameLine}{i && followed.has(`${place.index}:${n.id}`) ? ` ✓` : ''}</small> <b>{numberOf(n, true)}{spell(n.san, options.letters)}</b> {spell(aheadOf(tree!, n.id), options.letters)}
            </button>
          ))}
          <p className="hint">{t.whichKeys}</p>
        </div>
      )}
      <div className="controls">
        <button type="button" onClick={() => go(null)} disabled={!tree} aria-label={t.start} title={t.start}><Icon d="M6 5v14M19 5l-9 7 9 7z" /></button>
        <button type="button" onClick={back} disabled={!mine.length && !node} aria-label={t.previous} title={t.previous}><Icon d="M16 5l-9 7 9 7z" /></button>
        <button type="button" onClick={() => setPlaying(!playing)} disabled={!next.length && !playing} aria-label={playing ? t.pause : t.play} title={playing ? t.pause : t.play}><Icon d={playing ? 'M7 5v14M17 5v14' : 'M12 4a8 8 0 100 16 8 8 0 000-16zM10 9l5 3-5 3z'} /></button>
        <button type="button" onClick={onward} disabled={!tree || mine.length > 0 || stepFrom(tree, node, 1).to === 'end'} aria-label={t.next} title={t.next}><Icon d="M8 5l9 7-9 7z" /></button>
        <button type="button" onClick={end} disabled={!next.length} aria-label={t.end} title={t.end}><Icon d="M18 5v14M5 5l9 7-9 7z" /></button>
        <button type="button" onClick={() => setFlipped(!flipped)} aria-label={t.flip} title={t.flip}><Icon d="M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4" /></button>
        <button type="button" onClick={() => { setDiagram(null); setSetting(true) }} aria-label={t.setUp} title={t.setUp}>{small ? <Icon d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3" /> : t.setUp}</button>
      </div>
      {diagram && (
        <div className="diagram">
          {diagram.picture && <img src={diagram.picture} alt={t.diagram} />}
          <p>{diagram.source === 'text' ? t.printed : diagram.source === 'game' ? t.guessed : t.read} <button type="button" onClick={() => setSetting(true)}>{t.setUp}</button></p>
        </div>
      )}
      {next.length > 1 && !question && <div className="branches" role="group" aria-label={t.which}>{next.map((n) => <button key={n.id} type="button" onClick={() => go(n.id)}>{n.color === 'white' ? `${n.moveNumber}.` : `${n.moveNumber}…`}{spell(n.san, options.letters)}</button>)}</div>}
      {!small && mine.length > 0 && <p className="mine"><b>{t.yours}</b> {spell(mine.map((m) => m.san).join(' '), options.letters)} <button type="button" onClick={() => setPlace({ ...place, mine: [] })}>{t.returnText}</button></p>}
      <section className="engine">
        <label><input type="checkbox" checked={engine} onChange={(e) => { setEngine(e.target.checked); localStorage.setItem('engine', e.target.checked ? 'on' : 'off') }} /> {t.engine}</label>
        {engine && best && <span>Stockfish 18, {t.depth} {best.depth}</span>}
        {engine && (error ? <p role="alert">{error}</p> : !options.best ? null : evaluation ? <ol>{evaluation.lines.map((l) => <li key={l.idx}><b>{whiteScore(l, fen).text}</b> <Line letters={options.letters} fen={fen} pv={l.pv} onPlay={(moves) => { setPlaying(false); setPlace({ ...place, mine: [...mine, ...moves] }) }} /></li>)}</ol> : <p>{t.thinking}</p>)}
      </section>
      <details className="redraw"><summary>{t.diagrams}</summary><DiagramOptions {...diagrams} /><p>{t.keys}</p></details>
      {list.length > 0 && <div className="moves"><Moves letters={options.letters} items={list} now={mine.length ? null : node} onGo={go} /></div>}
    </>,
  )
}

/** The board beside the text, or in a window that is dragged by its bar, moved with the arrow keys and resized by its corner. */
function Window({ title, floating, place, onPlace, buttons, children }: { title: ReactNode; floating: boolean; place: Options['place']; onPlace: (p: Options['place']) => void; buttons: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLElement>(null)
  const from = useRef<{ x: number; y: number } | null>(null)
  const [, redraw] = useState(0)
  useEffect(() => {
    if (!floating) return
    const again = () => redraw((n) => n + 1)
    window.addEventListener('resize', again)
    return () => window.removeEventListener('resize', again)
  }, [floating])
  const at = floating ? inScreen(place, window.innerWidth, window.innerHeight) : null
  const sized = () => ({ width: box.current!.offsetWidth, height: box.current!.offsetHeight })
  const to = (x: number, y: number) => onPlace(inScreen({ x, y, ...sized() }, window.innerWidth, window.innerHeight))
  return (
    <aside ref={box} className={floating ? 'panel floating' : 'panel'} aria-label={t.title} style={at ? { left: at.x, top: at.y, width: at.width, height: at.height } : undefined}
      // The corner that the browser gives has changed the size.
      onPointerUp={() => { const s = floating && box.current && sized(); if (at && s && (Math.abs(s.width - at.width) > 1 || Math.abs(s.height - at.height) > 1)) onPlace({ ...at, ...s }) }}>
      <div className="grip" tabIndex={floating ? 0 : undefined} role={floating ? 'group' : undefined} aria-label={floating ? t.moveWindow : undefined}
        onPointerDown={(e) => { if (!at || (e.target as HTMLElement).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); held(true); from.current = { x: e.clientX - at.x, y: e.clientY - at.y } }}
        onPointerMove={(e) => { if (from.current) to(e.clientX - from.current.x, e.clientY - from.current.y) }}
        onPointerUp={() => { held(false); from.current = null }} onPointerCancel={() => { held(false); from.current = null }}
        onKeyDown={(e) => {
          const by = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]
          if (!at || !by || e.target !== e.currentTarget) return
          e.preventDefault()
          e.stopPropagation()
          to(at.x + by[0], at.y + by[1])
        }}>
        {title}{buttons}
      </div>
      {children}
    </aside>
  )
}

/** What one side has taken and its castling, next to its edge of the board. */
function Side({ white, options, lost, ahead, castling }: { white: boolean; options: Options; lost: string[]; ahead: number; castling: Castling }) {
  const name = white ? t.white : t.black
  const said = castling.done ? t.castled(castling.done) : castling.short || castling.long ? t.mayCastle(castling.short, castling.long) : t.cannotCastle
  return (
    <div className="side">
      <span>{name}</span>
      {options.captured && lost.length > 0 && <span className="lost" role="img" aria-label={`${t.taken} ${(white ? t.black : t.white).toLowerCase()}: ${lost.length}`}>{lost.map((p, i) => <img key={i} src={pieceUrl(p)} alt="" />)}{ahead > 0 && <b>+{ahead}</b>}</span>}
      {options.castling && <span className="castling">{said}</span>}
    </div>
  )
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>

/** The moves that follow, for the question. */
function aheadOf(tree: NonNullable<RecognizedGame['tree']>, id: string): string {
  const out: string[] = []
  for (let at = nextOf(tree, id); at && out.length < 5; at = nextOf(tree, at)) { const n = tree.nodes.get(at)!; out.push(numberOf(n, false) + n.san) }
  return out.join(' ') + (out.length === 5 ? '…' : '')
}

/** An engine line; each move of it can be pressed to go there. */
function Line({ fen, pv, letters, onPlay }: { fen: string; letters: Letters; pv: string[]; onPlay: (moves: Move[]) => void }) {
  const steps = stepsOf(fen, pv)
  return steps.map((s, i) => <span key={i}><button type="button" className="step" data-fen={s.fen} data-from={s.from} data-to={s.to} onClick={() => onPlay(steps.slice(0, i + 1))}>{spell(s.text, letters)}</button> </span>)
}

function Moves({ items, now, letters, onGo }: { letters: Letters; items: Item[]; now: string | null; onGo: (id: string) => void }) {
  return items.map((item, i) => item.kind === 'line'
    ? <span key={i} className="line">(<Moves letters={letters} items={item.items} now={now} onGo={onGo} />) </span>
    : <span key={item.node.id}><button type="button" data-fen={item.node.fen} data-from={item.node.from} data-to={item.node.to} aria-current={item.node.id === now || undefined} ref={item.node.id === now ? intoView : undefined} onClick={() => onGo(item.node.id)}>{item.number}{spell(item.node.san, letters)}</button> </span>)
}
/** Scrolls only the list of moves, never the page around it. */
function intoView(e: HTMLElement | null) {
  const box = e?.closest<HTMLElement>('.moves')
  if (!e || !box) return
  const [a, b] = [e.getBoundingClientRect(), box.getBoundingClientRect()]
  if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - b.height / 2
}
