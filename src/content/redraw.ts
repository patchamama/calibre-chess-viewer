import { squaresOf } from '../chess/fen'
import type { DiagramStyle, Opinion } from '../chess/protocol'
import { sanLine } from '../chess/san'
import bB from '../chess/pieces/bB.svg'
import bK from '../chess/pieces/bK.svg'
import bN from '../chess/pieces/bN.svg'
import bP from '../chess/pieces/bP.svg'
import bQ from '../chess/pieces/bQ.svg'
import bR from '../chess/pieces/bR.svg'
import wB from '../chess/pieces/wB.svg'
import wK from '../chess/pieces/wK.svg'
import wN from '../chess/pieces/wN.svg'
import wP from '../chess/pieces/wP.svg'
import wQ from '../chess/pieces/wQ.svg'
import wR from '../chess/pieces/wR.svg'
import type { Box } from './findBoards'

export const DRAWINGS: Record<string, string> = { b: bB, k: bK, n: bN, p: bP, q: bQ, r: bR, B: wB, K: wK, N: wN, P: wP, Q: wQ, R: wR }

/** A board of a picture whose position is known. */
export interface Known { box: Box; fen: string; turned: boolean; /** Who is to move is written, or comes from the game. */ sureTurn: boolean; numbered: boolean; legal: boolean }
export interface Words { white: string; black: string; maybe: string; also: string }
interface Rect { x: number; y: number; width: number; height: number }

const FONT = 13
const LINE = 17
const LINES = 3

/** Where everything goes in the new picture, in the points in which the old one was shown. */
export function layout(width: number, height: number, boxes: Box[], style: Pick<DiagramStyle, 'caption' | 'bar'>): { width: number; height: number; left: number; boards: Rect[]; bars: Rect[]; captions: Rect[] } {
  const side = Math.max(...boxes.map((b) => b.width)) * width
  const thick = Math.max(7, Math.round(side * 0.04))
  const left = style.bar ? thick + 4 : 0
  const boards = boxes.map((b) => ({ x: left + b.x * width, y: b.y * height, width: b.width * width, height: b.height * height }))
  const bars = boards.map((b, i) => ({ x: i ? Math.max(boards[i - 1].x + boards[i - 1].width + 1, b.x - thick - 4) : 0, y: b.y, width: thick, height: b.height }))
  const full = left + width
  const captions = boards.map((b, i) => {
    const x = i ? b.x : 0
    return { x, y: height + 4, width: (boards[i + 1]?.x ?? full) - x - (boards[i + 1] ? thick + 8 : 0), height: LINE * LINES }
  })
  return { width: full, height: height + (style.caption ? LINE * LINES + 6 : 0), left, boards, bars, captions }
}

/** The words under a diagram: who moves, the score with the best line, and the other good first moves. */
export function captionOf(board: Pick<Known, 'fen' | 'sureTurn' | 'numbered'>, opinion: Opinion | undefined, words: Words): string[] {
  const turn = (board.fen.split(' ')[1] === 'b' ? words.black : words.white) + (board.sureTurn ? '' : ` (${words.maybe})`)
  if (!opinion?.lines.length) return [`${turn}. Stockfish…`]
  const others = opinion.lines.slice(1).map((l) => `${sanLine(board.fen, l.pv, 1, false)} ${l.score}`)
  return [`${turn}. ${opinion.score}`, sanLine(board.fen, opinion.lines[0].pv, 5, board.numbered), ...(others.length ? [`${words.also}: ${others.join(', ')}`] : [])]
}

let pieces: Promise<Record<string, HTMLImageElement>> | null = null
const load = () => (pieces ??= Promise.all(Object.entries(DRAWINGS).map(async ([letter, src]) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return [letter, image] as const
})).then((all) => Object.fromEntries(all)))

/** The old picture with its known boards drawn again, and the engine's words and bar around them. */
export async function redraw(old: CanvasImageSource, width: number, height: number, boards: Known[], style: DiagramStyle, opinions: Map<string, Opinion>, words: Words): Promise<Blob | null> {
  const drawings = await load()
  const place = layout(width, height, boards.map((b) => b.box), style)
  const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 1), 2400 / place.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(place.width * scale)
  canvas.height = Math.round(place.height * scale)
  const c = canvas.getContext('2d')
  if (!c) return null
  c.scale(scale, scale)
  c.fillStyle = '#fff'
  c.fillRect(0, 0, place.width, place.height)
  c.imageSmoothingQuality = 'high'
  c.drawImage(old, place.left, 0, width, height)
  boards.forEach((board, k) => {
    const { x, y, width: w, height: h } = place.boards[k]
    const squares = squaresOf(board.fen)
    for (let i = 0; i < 64; i++) {
      const [col, row] = [i % 8, i >> 3]
      // Whole points of the canvas, so that no line shows between two squares.
      const cut = (v: number) => Math.round(v * scale) / scale
      const [x0, y0, x1, y1] = [cut(x + (col * w) / 8), cut(y + (row * h) / 8), cut(x + ((col + 1) * w) / 8), cut(y + ((row + 1) * h) / 8)]
      c.fillStyle = (col + row) % 2 ? style.dark : style.light
      c.fillRect(x0, y0, x1 - x0, y1 - y0)
      const piece = squares[board.turned ? 63 - i : i]
      if (piece) c.drawImage(drawings[piece], x0, y0, x1 - x0, y1 - y0)
    }
    c.strokeStyle = '#333'
    c.lineWidth = 1
    c.strokeRect(x, y, w, h)
    const opinion = opinions.get(board.fen)
    if (style.bar && board.legal) {
      const bar = place.bars[k]
      const white = bar.height * (opinion?.share ?? 0.5)
      c.fillStyle = '#3a3a3a'
      c.fillRect(bar.x, bar.y, bar.width, bar.height)
      c.fillStyle = '#fff'
      c.fillRect(bar.x, board.turned ? bar.y : bar.y + bar.height - white, bar.width, white)
      c.strokeStyle = '#777'
      c.strokeRect(bar.x + 0.5, bar.y + 0.5, bar.width - 1, bar.height - 1)
    }
    if (style.caption && board.legal) {
      const at = place.captions[k]
      c.fillStyle = '#1a1a1a'
      c.textBaseline = 'top'
      captionOf(board, opinion, words).forEach((line, n) => {
        c.font = `${n ? 400 : 700} ${FONT}px system-ui, sans-serif`
        c.fillText(line, at.x, at.y + n * LINE, at.width)
      })
    }
  })
  return new Promise((done) => canvas.toBlob(done, 'image/png'))
}
