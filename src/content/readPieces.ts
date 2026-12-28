import model from './reader.json'
import { boardFen } from '../chess/fen'
import type { Box } from './findBoards'

/** A small network that says what is on a square of a printed board (training/train.py). */
export const CELL = 24
interface Tensor { shape: number[]; data: Float32Array }

let weights: Tensor[] | null = null
const load = () => (weights ??= model.weights.map(({ shape, scale, data }) => {
  const bytes = atob(data)
  return { shape, data: Float32Array.from(bytes, (_, i) => ((bytes.charCodeAt(i) << 24) >> 24) * scale) }
}))

/** A 3 × 3 convolution, what is over zero of it, and the largest of each 2 × 2. */
function layer(input: Float32Array, size: number, w: Tensor, bias: Tensor): Float32Array {
  const [outs, ins] = w.shape
  const half = size >> 1
  const out = new Float32Array(outs * half * half)
  const full = new Float32Array(size * size)
  for (let o = 0; o < outs; o++) {
    full.fill(bias.data[o])
    for (let i = 0; i < ins; i++) for (let ky = 0; ky < 3; ky++) for (let kx = 0; kx < 3; kx++) {
      const k = w.data[((o * ins + i) * 3 + ky) * 3 + kx]
      if (!k) continue
      for (let y = Math.max(0, 1 - ky); y < Math.min(size, size + 1 - ky); y++) {
        const from = (i * size + y + ky - 1) * size + kx - 1
        for (let x = Math.max(0, 1 - kx); x < Math.min(size, size + 1 - kx); x++) full[y * size + x] += k * input[from + x]
      }
    }
    for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
      const at = (y * size + x) * 2
      out[(o * half + y) * half + x] = Math.max(0, full[at], full[at + 1], full[at + size], full[at + size + 1])
    }
  }
  return out
}

/** The letter of a square in grey ("." when it is empty) and how sure it is, from 0 to 1. */
export function readSquare(grey: ArrayLike<number>): { letter: string; sure: number } {
  const w = load()
  let low = 255
  let high = 0
  for (let i = 0; i < grey.length; i++) { low = Math.min(low, grey[i]); high = Math.max(high, grey[i]) }
  let x: Float32Array = Float32Array.from(grey, (v) => (v - low) / Math.max(60, high - low))
  for (let i = 0, size = CELL; i < 3; i++, size >>= 1) x = layer(x, size, w[i * 2], w[i * 2 + 1])
  const [matrix, bias] = [w[6], w[7]]
  const said = Array.from(bias.data, (b, o) => x.reduce((sum, v, i) => sum + v * matrix.data[o * x.length + i], b))
  const best = said.indexOf(Math.max(...said))
  return { letter: model.letters[best], sure: 1 / said.reduce((sum, v) => sum + Math.exp(v - said[best]), 0) }
}

export interface Reading { squares: string[]; sure: number }

/** How far from the darkest point of the board, in parts of its contrast, the darkest point of a black piece may be. */
const FAINT = 0.3

/** What a board in grey, of 192 × 192, shows from its upper left corner. */
export function readBoard(grey: ArrayLike<number>): Reading {
  const side = CELL * 8
  const cell = new Float32Array(CELL * CELL)
  let sure = 1
  let low = 255
  let high = 0
  for (let i = 0; i < grey.length; i++) { low = Math.min(low, grey[i]); high = Math.max(high, grey[i]) }
  const squares = Array.from({ length: 64 }, (_, i) => {
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) cell[y * CELL + x] = grey[((i >> 3) * CELL + y) * side + (i % 8) * CELL + x]
    const read = readSquare(cell)
    // The grain of a wooden square can look like a pawn, but it is not black.
    if (/[a-z]/.test(read.letter) && Math.min(...cell) > low + (high - low) * FAINT) return ''
    sure = Math.min(sure, read.sure)
    return read.letter === '.' ? '' : read.letter
  })
  return { squares, sure }
}

/** Reads the board that a picture of the page has in `box`. */
export function readPicture(image: HTMLImageElement, box: Box): Reading | null {
  const grey = greyOf(image, box)
  return grey && readBoard(grey)
}

/** That board in grey, of 192 × 192. */
export function greyOf(image: HTMLImageElement, box: Box): Float32Array | null {
  const side = CELL * 8
  const { naturalWidth: w, naturalHeight: h } = image
  // By halves until it is near, so that no line of the drawing is skipped.
  let canvas = document.createElement('canvas')
  let size = Math.max(side, Math.round(w * box.width))
  canvas.width = canvas.height = size
  let c = canvas.getContext('2d', { willReadFrequently: true })
  if (!c) return null
  try {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, size, size)
    c.drawImage(image, w * box.x, h * box.y, w * box.width, h * box.height, 0, 0, size, size)
    while (size > side) {
      const next = Math.max(side, size >> 1)
      const smaller = document.createElement('canvas')
      smaller.width = smaller.height = next
      const s = smaller.getContext('2d', { willReadFrequently: true })!
      s.imageSmoothingQuality = 'high'
      s.drawImage(canvas, 0, 0, next, next)
      canvas = smaller
      c = s
      size = next
    }
    const { data } = c.getImageData(0, 0, side, side)
    return Float32Array.from({ length: side * side }, (_, i) => data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114)
  } catch { return null }
}

/** The squares as a FEN placement. A board seen from Black's side is turned: its white pawns are above the black ones. */
export function placementOf(squares: string[], turned = seenFromBlack(squares)): string {
  return boardFen(turned ? [...squares].reverse() : squares)
}

export function seenFromBlack(squares: string[]): boolean {
  const row = (piece: string) => { const rows = squares.flatMap((s, i) => (s === piece ? [i >> 3] : [])); return rows.length ? rows.reduce((a, b) => a + b) / rows.length : null }
  const [white, black] = [row('P'), row('p')]
  if (squares.slice(0, 8).some((s) => /p/i.test(s)) || squares.slice(56).some((s) => /p/i.test(s))) return false
  return white !== null && black !== null && squares.filter((s) => /p/i.test(s)).length >= 6 && white + 1 < black
}
