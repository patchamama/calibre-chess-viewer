import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { Chess, type Square } from 'chess.js'

const PIECES = import.meta.glob<string>('./pieces/*.svg', { eager: true, query: '?url', import: 'default' })
export const pieceUrl = (fenLetter: string) => PIECES[`./pieces/${fenLetter === fenLetter.toUpperCase() ? 'w' : 'b'}${fenLetter.toUpperCase()}.svg`]
const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

export interface Arrow { from: string; to: string; kind: 'best' | 'other' | 'next' }
export interface Move { from: string; to: string; san: string; fen: string }

interface Props {
  fen: string
  flipped?: boolean
  last?: { from: string; to: string } | null
  arrows?: Arrow[]
  marked?: string | null
  onMove?: (move: Move) => void
  /** Setting up a position: every square answers, and no rule is asked for. */
  onSquare?: (square: string) => void
}

/** The board of a FEN: letter of each square, "" when empty, from a8 to h1. */
export const squaresOf = (fen: string) => fen.split(' ')[0].split('/').flatMap((row) => [...row].flatMap((c) => (/\d/.test(c) ? Array<string>(Number(c)).fill('') : [c])))
const nameOf = (i: number) => `${'abcdefgh'[i % 8]}${8 - (i >> 3)}`

export function Board({ fen, flipped = false, last, arrows = [], marked, onMove, onSquare }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<{ fen: string; square: string } | null>(null)
  const [drag, setDrag] = useState<{ square: string; x: number; y: number } | null>(null)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)
  const chess = useMemo(() => { try { return new Chess(fen) } catch { return null } }, [fen])
  const letters = squaresOf(fen)
  const from = picked?.fen === fen ? picked.square : null
  const targets = useMemo(() => (from && chess ? new Set(chess.moves({ square: from as Square, verbose: true }).map((m) => m.to as string)) : new Set<string>()), [from, chess])
  const place = (square: string) => { const x = square.charCodeAt(0) - 97; const y = 8 - Number(square[1]); return flipped ? { x: 7 - x, y: 7 - y } : { x, y } }

  const play = (a: string, b: string, piece?: string) => {
    if (!chess || !onMove) return
    const options = chess.moves({ square: a as Square, verbose: true }).filter((m) => m.to === b)
    if (!options.length) return
    if (options.length > 1 && !piece) { setPromotion({ from: a, to: b }); return }
    const m = options.find((o) => !o.promotion || o.promotion === piece) ?? options[0]
    setPicked(null)
    setPromotion(null)
    onMove({ from: a, to: b, san: m.san, fen: m.after })
  }
  const press = (square: string) => {
    if (onSquare) { onSquare(square); return }
    if (from && targets.has(square)) { play(from, square); return }
    const piece = chess?.get(square as Square)
    setPicked(piece && piece.color === chess?.turn() && from !== square ? { fen, square } : null)
  }
  const squareAt = (e: PointerEvent) => {
    const box = root.current!.getBoundingClientRect()
    const x = Math.floor(((e.clientX - box.left) / box.width) * 8)
    const y = Math.floor(((e.clientY - box.top) / box.height) * 8)
    if (x < 0 || y < 0 || x > 7 || y > 7) return null
    return nameOf(flipped ? 63 - (y * 8 + x) : y * 8 + x)
  }
  const down = (e: PointerEvent, square: string) => {
    if (onSquare || !onMove) return
    const piece = chess?.get(square as Square)
    if (!piece || piece.color !== chess?.turn()) return
    root.current!.setPointerCapture(e.pointerId)
    setDrag({ square, x: e.clientX, y: e.clientY })
  }
  const up = (e: PointerEvent) => {
    if (!drag) return
    const to = squareAt(e)
    const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6
    if (to && moved && to !== drag.square) play(drag.square, to)
    else press(drag.square)
    setDrag(null)
  }

  return (
    <div ref={root} className="board" role="grid" aria-label="Chess board" onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      {Array.from({ length: 64 }, (_, k) => {
        const i = flipped ? 63 - k : k
        const square = nameOf(i)
        const letter = letters[i]
        const dark = ((i >> 3) + (i % 8)) % 2 === 1
        const state = [dark ? 'dark' : 'light', (last?.from === square || last?.to === square) && 'last', from === square && 'picked', targets.has(square) && (letter ? 'take' : 'to'), marked === square && 'marked'].filter(Boolean).join(' ')
        return (
          <button key={square} type="button" tabIndex={onMove || onSquare ? 0 : -1} className={state} data-square={square} aria-label={`${square}${letter ? `, ${letter === letter.toUpperCase() ? 'white' : 'black'} ${NAMES[letter.toLowerCase()]}` : ''}`}
            onPointerDown={(e) => down(e, square)}
            // A press on a piece of the side to move is answered when it is let go; this is for the others and for the keyboard.
            onClick={(e) => { const own = !onSquare && onMove && chess?.get(square as Square)?.color === chess?.turn(); if (!own || e.detail === 0) press(square) }}>
            {letter && <img src={pieceUrl(letter)} alt="" draggable={false} />}
            {k % 8 === 0 && <span className="rank">{square[1]}</span>}
            {k >= 56 && <span className="file">{square[0]}</span>}
          </button>
        )
      })}
      <svg viewBox="0 0 8 8" className="arrows" aria-hidden="true">
        {arrows.map((a) => {
          const s = place(a.from)
          const t = place(a.to)
          const length = Math.hypot(t.x - s.x, t.y - s.y) || 1
          const ux = (t.x - s.x) / length
          const uy = (t.y - s.y) / length
          const [x1, y1, x2, y2] = [s.x + 0.5, s.y + 0.5, t.x + 0.5 - ux * 0.38, t.y + 0.5 - uy * 0.38]
          return (
            <g key={`${a.from}${a.to}${a.kind}`} className={a.kind}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <polygon points={`${t.x + 0.5 - ux * 0.08},${t.y + 0.5 - uy * 0.08} ${x2 - uy * 0.2},${y2 + ux * 0.2} ${x2 + uy * 0.2},${y2 - ux * 0.2}`} />
            </g>
          )
        })}
      </svg>
      {promotion && (
        <div className="promotion" role="dialog" aria-label="Promote to">
          {['q', 'r', 'b', 'n'].map((p) => <button key={p} type="button" aria-label={NAMES[p]} onClick={() => play(promotion.from, promotion.to, p)}><img src={pieceUrl(chess?.turn() === 'w' ? p.toUpperCase() : p)} alt="" /></button>)}
        </div>
      )}
    </div>
  )
}
