import { squaresOf } from '../chess/fen'
import type { DiagramLook } from '../chess/looks'
import type { DiagramStyle, Opinion } from '../chess/protocol'
import { spell, type Letters } from '../chess/notation'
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
export interface Known { box: Box; fen: string; turned: boolean; /** Who is to move is written, or comes from the game. */ sureTurn: boolean; numbered: boolean; /** The book writes the position with the picture, so there is nothing else to keep of it. */ told: boolean; legal: boolean }
/** The boards found in a picture, and those of them whose position is known for sure. It is kept with the book, so it is worked out once. */
export interface Reading { boxes: Box[]; boards: Known[] }
export interface Words { white: string; black: string; maybe: string; also: string; letters?: Letters }
interface Rect { x: number; y: number; width: number; height: number }

const FONT = 14
const LINE = 19
const LINES = 3
/** Around a board there is only its old frame and the names of its squares when the picture ends this near, in boards. */
const NEAR = 0.11

/** Where everything goes in the new picture, in the points in which the old one was shown. `old` is where the old one would be: outside when only its board is left. */
export function layout(width: number, height: number, boxes: Box[], style: Pick<DiagramStyle, 'caption' | 'bar'>, told = false): { width: number; height: number; old: Rect; alone: boolean; boards: Rect[]; bars: Rect[]; captions: Rect[] } {
  const side = Math.max(...boxes.map((b) => b.width)) * width
  const thick = Math.max(7, Math.round(side * 0.04))
  const left = style.bar ? thick + 6 : 0
  const [b0] = boxes
  const alone = boxes.length === 1 && (told || Math.max(b0.x * width, b0.y * height, (1 - b0.x - b0.width) * width, (1 - b0.y - b0.height) * height) <= side * NEAR)
  // The frame that is drawn needs a little room.
  const old = alone ? { x: left + 2 - b0.x * width, y: 2 - b0.y * height, width, height } : { x: left, y: 0, width, height }
  const boards = boxes.map((b) => ({ x: old.x + b.x * width, y: old.y + b.y * height, width: b.width * width, height: b.height * height }))
  const bars = boards.map((b, i) => ({ x: i ? Math.max(boards[i - 1].x + boards[i - 1].width + 1, b.x - thick - 6) : Math.max(0, b.x - thick - 6), y: b.y, width: thick, height: b.height }))
  const full = alone ? boards[0].x + boards[0].width + 2 : left + width
  const bottom = alone ? boards[0].y + boards[0].height + 2 : height
  const captions = boards.map((b, i) => {
    const x = alone ? b.x : i ? b.x : Math.min(b.x, left)
    return { x, y: bottom + 6, width: alone ? b.width : (boards[i + 1]?.x ?? full) - x - (boards[i + 1] ? thick + 8 : 0), height: LINE * LINES }
  })
  return { width: full, height: bottom + (style.caption ? LINE * LINES + 8 : 0), old, alone, boards, bars, captions }
}

/** The words under a diagram: who moves, the score, the best line, and the other good first moves. */
export function captionOf(board: Pick<Known, 'fen' | 'sureTurn' | 'numbered'>, opinion: Opinion | undefined, words: Words): { turn: string; score: string; lines: string[] } {
  const turn = (board.fen.split(' ')[1] === 'b' ? words.black : words.white) + (board.sureTurn ? '' : ` (${words.maybe})`)
  if (!opinion?.lines.length) return { turn, score: '', lines: [] }
  const line = (...a: Parameters<typeof sanLine>) => spell(sanLine(...a), words.letters ?? 'asis')
  const others = opinion.lines.slice(1).map((l) => `${line(board.fen, l.pv, 1, false)} ${l.score}`)
  return { turn, score: opinion.score, lines: [line(board.fen, opinion.lines[0].pv, 5, board.numbered), ...(others.length ? [`${words.also}: ${others.join(', ')}`] : [])] }
}

let pieces: Promise<Record<string, HTMLImageElement>> | null = null
const load = () => (pieces ??= Promise.all(Object.entries(DRAWINGS).map(async ([letter, src]) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return [letter, image] as const
})).then((all) => Object.fromEntries(all)))

/** What is left of an old picture around its boards, as ink on whatever paper there is. A picture in colours stays as it was. */
function inked(old: CanvasImageSource, width: number, height: number, boards: Known[], ink: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.drawImage(old, 0, 0, width, height)
  for (const { box } of boards) {
    // With the old frame of the board.
    const ring = box.width * width * 0.03
    c.clearRect(box.x * width - ring, box.y * height - ring, box.width * width + ring * 2, box.height * height + ring * 2)
  }
  const data = c.getImageData(0, 0, width, height)
  const d = data.data
  let coloured = 0
  let all = 0
  for (let i = 0; i < d.length; i += 64) if (d[i + 3] > 128) { all++; if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 48) coloured++ }
  if (!all || coloured > all * 0.08) return canvas
  c.fillStyle = ink
  const m = /^#(..)(..)(..)$/.exec(c.fillStyle)
  const [r, g, b] = m ? m.slice(1).map((x) => parseInt(x, 16)) : [26, 26, 26]
  for (let i = 0; i < d.length; i += 4) {
    const grey = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255
    d[i + 3] = d[i + 3] * Math.min(1, Math.max(0, (0.86 - grey) / 0.6))
    d[i] = r; d[i + 1] = g; d[i + 2] = b
  }
  c.putImageData(data, 0, 0)
  return canvas
}

type Pen = CanvasRenderingContext2D
/** A line as drawn by hand, always the same for the same place. */
function pencil(c: Pen, x0: number, y0: number, x1: number, y1: number, seed: number) {
  const off = (k: number) => Math.sin(seed * 12.9 + k * 78.2) * 1.4
  c.beginPath()
  c.moveTo(x0 + off(1), y0 + off(2))
  c.bezierCurveTo(x0 + (x1 - x0) / 3 + off(3), y0 + (y1 - y0) / 3 + off(4), x0 + ((x1 - x0) * 2) / 3 + off(5), y0 + ((y1 - y0) * 2) / 3 + off(6), x1 + off(7), y1 + off(8))
  c.stroke()
}
function frame(c: Pen, { x, y, width: w, height: h }: Rect, look: DiagramLook, ink: string) {
  c.save()
  c.lineWidth = 1
  c.strokeStyle = ink
  if (look.frame === 'pencil') {
    c.lineWidth = 1.5
    c.lineCap = 'round'
    for (const n of [0, 1]) for (const [k, [x0, y0, x1, y1]] of [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].entries()) pencil(c, x0, y0, x1, y1, k + n * 5 + 1)
  } else if (look.frame === 'sunken') {
    c.lineWidth = 2
    c.strokeStyle = '#808080'
    c.beginPath(); c.moveTo(x - 1, y + h + 1); c.lineTo(x - 1, y - 1); c.lineTo(x + w + 1, y - 1); c.stroke()
    c.strokeStyle = '#ffffff'
    c.beginPath(); c.moveTo(x + w + 1, y - 1); c.lineTo(x + w + 1, y + h + 1); c.lineTo(x - 1, y + h + 1); c.stroke()
  } else if (look.frame === 'print') {
    c.lineWidth = 1.6
    c.strokeRect(x - 0.8, y - 0.8, w + 1.6, h + 1.6)
  } else if (look.frame === 'line') { c.globalAlpha = 0.55; c.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1) }
  c.restore()
}
/** The words that fit, without squeezing the letters. */
function fitting(c: Pen, line: string, width: number): string {
  const words = line.split(' ')
  while (words.length > 1 && c.measureText(words.join(' ')).width > width) words.pop()
  return words.join(' ').replace(/,$/, '')
}

/** The old picture with its known boards drawn again in the look of the page, on no paper of its own, and the engine's words and bar around them. */
export async function redraw(old: CanvasImageSource, width: number, height: number, boards: Known[], style: DiagramStyle, look: DiagramLook & { ink: string }, opinions: Map<string, Opinion>, words: Words): Promise<Blob | null> {
  const drawings = await load()
  const place = layout(width, height, boards.map((b) => b.box), style, boards.every((b) => b.told))
  const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 1), 2400 / place.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(place.width * scale)
  canvas.height = Math.round(place.height * scale)
  const c = canvas.getContext('2d')
  if (!c) return null
  c.scale(scale, scale)
  if (look.paper) { c.fillStyle = look.paper; c.fillRect(0, 0, place.width, place.height) }
  c.imageSmoothingQuality = 'high'
  if (!place.alone) c.drawImage(inked(old, Math.round(width * scale), Math.round(height * scale), boards, look.ink), place.old.x, place.old.y, width, height)
  // Whole points of the canvas, so that no line shows between two squares.
  const cut = (v: number) => Math.round(v * scale) / scale
  boards.forEach((board, k) => {
    const rect = place.boards[k]
    const { x, y, width: w, height: h } = rect
    const squares = squaresOf(board.fen)
    c.save()
    c.beginPath()
    if (look.frame === 'round') c.roundRect(x, y, w, h, 4)
    else c.rect(cut(x), cut(y), cut(x + w) - cut(x), cut(y + h) - cut(y))
    c.clip()
    c.fillStyle = look.light
    c.fillRect(x, y, w, h)
    for (let i = 0; i < 64; i++) {
      const [col, row] = [i % 8, i >> 3]
      const [x0, y0, x1, y1] = [cut(x + (col * w) / 8), cut(y + (row * h) / 8), cut(x + ((col + 1) * w) / 8), cut(y + ((row + 1) * h) / 8)]
      const dark = (col + row) % 2 === 1
      if (dark) { c.fillStyle = look.dark; c.fillRect(x0, y0, x1 - x0, y1 - y0) }
      if (dark && look.hatch) {
        c.save()
        c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip()
        c.strokeStyle = look.hatch
        c.lineWidth = 0.9
        const step = Math.max(4, w / 72)
        if (look.ruled) {
          // The same number in each square, so that they do not run together at its sides.
          c.lineWidth = Math.max(0.7, w / 400)
          const n = 8
          c.beginPath()
          for (let s = 0.5; s < 2 * n; s++) { const at = (s / n) * (x1 - x0); c.moveTo(x0 + at, y0); c.lineTo(x0 + at - (x1 - x0), y1) }
          c.stroke()
        } else for (let s = step / 2; s < x1 - x0 + y1 - y0; s += step) pencil(c, x0 + s, y0, x0 + s - (y1 - y0), y1, i + s)
        c.restore()
      }
      const size = Math.max(7, w / 34)
      c.font = `700 ${size}px ${look.font || 'system-ui, sans-serif'}`
      c.fillStyle = look.hatch ? '#2b2b2b' : dark ? look.light : look.dark
      // Letters and pieces stand out of the lines on a white edge.
      const write = (s: string, x: number, y: number) => { if (look.ruled) { c.save(); c.strokeStyle = look.light; c.lineWidth = size / 3; c.lineJoin = 'round'; c.strokeText(s, x, y); c.restore() } c.fillText(s, x, y) }
      if (look.names && col === 0) { c.textBaseline = 'top'; c.textAlign = 'left'; write(String(board.turned ? row + 1 : 8 - row), x0 + 1.5, y0 + 1.5) }
      if (look.names && row === 7) { c.textBaseline = 'alphabetic'; c.textAlign = 'right'; write('abcdefgh'[board.turned ? 7 - col : col], x1 - 1.5, y1 - 2) }
      const piece = squares[board.turned ? 63 - i : i]
      if (piece && look.ruled && dark) {
        c.save()
        c.shadowColor = look.light
        c.shadowBlur = Math.max(1.5, (w / 300) * scale)
        for (let n = 0; n < 4; n++) c.drawImage(drawings[piece], x0, y0, x1 - x0, y1 - y0)
        c.restore()
      }
      if (piece) c.drawImage(drawings[piece], x0, y0, x1 - x0, y1 - y0)
    }
    c.restore()
    frame(c, rect, look, look.ink)
    const opinion = opinions.get(board.fen)
    if (style.bar && board.legal) {
      const bar = place.bars[k]
      const white = bar.height * (opinion?.share ?? 0.5)
      c.save()
      c.beginPath()
      if (look.frame === 'round') c.roundRect(bar.x, bar.y, bar.width, bar.height, 3)
      else c.rect(bar.x, bar.y, bar.width, bar.height)
      c.clip()
      c.fillStyle = '#403d39'
      c.fillRect(bar.x, bar.y, bar.width, bar.height)
      c.fillStyle = '#ffffff'
      c.fillRect(bar.x, board.turned ? bar.y : bar.y + bar.height - white, bar.width, white)
      c.restore()
      if (look.frame !== 'round') frame(c, bar, look.frame === 'sunken' ? { ...look, frame: 'line' } : look, look.ink)
      else { c.save(); c.globalAlpha = 0.35; c.strokeStyle = look.ink; c.lineWidth = 0.7; c.beginPath(); c.roundRect(bar.x, bar.y, bar.width, bar.height, 3); c.stroke(); c.restore() }
    }
    if (style.caption && board.legal) {
      const at = place.captions[k]
      const { turn, score, lines } = captionOf(board, opinion, words)
      const font = look.font || 'system-ui, sans-serif'
      c.textAlign = 'left'
      c.textBaseline = 'middle'
      const middle = at.y + LINE / 2
      // The colour of the side to move, and its score at the other end.
      c.fillStyle = board.fen.split(' ')[1] === 'b' ? '#262421' : '#ffffff'
      c.strokeStyle = look.ink
      c.lineWidth = 1
      c.beginPath(); c.arc(at.x + 6, middle, 5, 0, 7); c.fill(); c.stroke()
      c.fillStyle = look.ink
      c.font = `700 ${FONT}px ${font}`
      const wide = c.measureText(score).width
      c.fillText(score, at.x + at.width - wide, middle)
      c.font = `600 ${FONT}px ${font}`
      c.fillText(fitting(c, turn, at.width - wide - 26), at.x + 17, middle)
      lines.forEach((line, n) => {
        c.font = `400 ${n ? FONT - 1 : FONT}px ${font}`
        c.globalAlpha = n ? 0.75 : 1
        c.fillText(fitting(c, line, at.width), at.x, middle + (n + 1) * LINE)
      })
      c.globalAlpha = 1
    }
  })
  return new Promise((done) => canvas.toBlob(done, 'image/png'))
}
