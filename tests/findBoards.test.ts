import { describe, expect, it } from 'vitest'
import { findBoards } from '../src/content/findBoards'

/** A page of paper with boards drawn on it, each square with a round piece in some of them. */
function picture(width: number, height: number, boards: [number, number, number][], dark = 150) {
  const grey = new Float32Array(width * height).fill(250)
  for (const [left, top, side] of boards) for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const [cx, cy] = [(x * 8) / side, (y * 8) / side]
    const [i, j] = [Math.floor(cx), Math.floor(cy)]
    const piece = (i * 3 + j * 5) % 4 === 0 && Math.hypot(cx - i - 0.5, cy - j - 0.5) < 0.36
    grey[(top + y) * width + left + x] = piece ? (i % 2 ? 20 : 245) : (i + j) % 2 ? dark : 250
  }
  return grey
}

describe('the boards of a picture', () => {
  it.each([[0, 0, 128], [40, 6, 112], [90, 10, 100]])('finds one at %i, %i of side %i', (x, y, side) => {
    const [found, ...more] = findBoards(picture(226, 128, [[x, y, side]]), 226, 128)
    expect(more).toEqual([])
    expect(Math.abs(found.x * 226 - x)).toBeLessThanOrEqual(2)
    expect(Math.abs(found.y * 128 - y)).toBeLessThanOrEqual(2)
    expect(Math.abs(found.width * 226 - side)).toBeLessThanOrEqual(3)
  })
  it('finds two side by side', () => expect(findBoards(picture(260, 128, [[4, 8, 112], [140, 8, 112]]), 260, 128)).toHaveLength(2))
  it('finds none in a photograph or a blank page', () => {
    expect(findBoards(new Float32Array(128 * 128).fill(250), 128, 128)).toEqual([])
    expect(findBoards(Float32Array.from({ length: 128 * 128 }, (_, i) => 128 + 100 * Math.sin(i / 97) * Math.cos(i / 1291)), 128, 128)).toEqual([])
  })
})
