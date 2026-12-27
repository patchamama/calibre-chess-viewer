/** The place of a board in a picture, in parts of its width and height. */
export interface Box { x: number; y: number; width: number; height: number }

/** The side in points to which pictures are reduced to look for boards. */
export const HEIGHT = 128
const MOST = 3

/**
 * The boards that a grey picture shows, from left to right. A board is a square of 64 whose corners,
 * some of which the pieces leave free, are light and dark by turns; around it there may be letters, numbers or paper.
 */
export function findBoards(grey: ArrayLike<number>, width: number, height: number): Box[] {
  // Sums of rectangles, so that each place that is tried costs the same whatever its size.
  const sums = new Float64Array((width + 1) * (height + 1))
  for (let y = 0; y < height; y++) {
    let row = 0
    for (let x = 0; x < width; x++) { row += grey[y * width + x]; sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1] + row }
  }
  const sum = (x0: number, y0: number, x1: number, y1: number) => sums[y1 * (width + 1) + x1] - sums[y0 * (width + 1) + x1] - sums[y1 * (width + 1) + x0] + sums[y0 * (width + 1) + x0]
  const values = new Float64Array(64)

  const score = (left: number, top: number, side: number): number => {
    const cell = side / 8
    const near = Math.max(1, Math.round(cell * 0.1))
    const patch = Math.max(1, Math.round(cell * 0.14))
    let light = 0
    let dark = 0
    for (let i = 0; i < 64; i++) {
      const x0 = Math.round(left + (i % 8) * cell) + near
      const y0 = Math.round(top + (i >> 3) * cell) + near
      const x1 = Math.round(left + ((i % 8) + 1) * cell) - near
      const y1 = Math.round(top + ((i >> 3) + 1) * cell) - near
      // A piece may reach some corner of its square: the lightest one is the paper.
      const v = Math.max(sum(x0, y0, x0 + patch, y0 + patch), sum(x1 - patch, y0, x1, y0 + patch), sum(x0, y1 - patch, x0 + patch, y1), sum(x1 - patch, y1 - patch, x1, y1)) / (patch * patch)
      values[i] = v
      if (((i >> 3) + i) % 2) dark += v
      else light += v
    }
    const gap = (light - dark) / 32
    if (gap < 4) return 0
    const middle = (light + dark) / 64
    let good = 0
    // The mean of the distances to the middle breaks the ties: the exact place has the clearest squares.
    let clear = 0
    for (let i = 0; i < 64; i++) { const d = ((i >> 3) + i) % 2 ? middle - values[i] : values[i] - middle; if (d > gap * 0.15) good++; clear += d }
    return good < 54 ? 0 : good + clear / 64 / 256
  }

  const smallest = Math.max(40, Math.min(width, height) * 0.5)
  const found: { left: number; top: number; side: number }[] = []
  const free = (left: number, side: number) => found.every((f) => left >= f.left + f.side * 0.95 || left + side <= f.left + f.side * 0.05)
  while (found.length < MOST) {
    let best = { s: 0, left: 0, top: 0, side: 0 }
    const consider = (left: number, top: number, side: number) => {
      if (left < 0 || top < 0 || left + side > width || top + side > height || !free(left, side)) return
      const s = score(left, top, side)
      if (s > best.s) best = { s, left, top, side }
    }
    for (let side = Math.min(width, height); side >= smallest; side -= 2) for (let top = 0; top + side <= height; top += 2) for (let left = 0; left + side <= width; left += 2) consider(left, top, side)
    if (!best.s) break
    const { left, top, side } = best
    for (let d = -2; d <= 2; d++) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) consider(left + x, top + y, side + d)
    found.push(best)
    if (width < height * 1.5) break
  }
  return found.sort((a, b) => a.left - b.left).map((f) => ({ x: f.left / width, y: f.top / height, width: f.side / width, height: f.side / height }))
}

/** The boards of a picture of the page. None when the browser does not let it be read. */
export function boardsIn(image: HTMLImageElement): Box[] {
  const { naturalWidth: w, naturalHeight: h } = image
  if (w < 60 || h < 60 || w / h < 0.6 || w / h > 4) return []
  const canvas = document.createElement('canvas')
  // Tall pictures too are reduced by their shorter side.
  const scale = HEIGHT / Math.min(w, h)
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const c = canvas.getContext('2d', { willReadFrequently: true })
  if (!c) return []
  try {
    // Transparent pictures are printed on white paper.
    c.fillStyle = '#fff'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.imageSmoothingQuality = 'high'
    c.drawImage(image, 0, 0, canvas.width, canvas.height)
    const { data } = c.getImageData(0, 0, canvas.width, canvas.height)
    const grey = new Float32Array(canvas.width * canvas.height)
    for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11
    return findBoards(grey, canvas.width, canvas.height)
  } catch { return [] }
}
