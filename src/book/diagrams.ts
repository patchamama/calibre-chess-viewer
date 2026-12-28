import { extractProseText } from '../chess/proseText'
import type { DiagramStyle, Opinion } from '../chess/protocol'
import type { DiagramLook } from '../chess/looks'
import { recognizeGames } from '../chess/shared'
import { boardsIn } from '../content/findBoards'
import { knownOf, look as readBoard } from '../content/look'
import { layout, redraw, type Reading, type Words } from '../content/redraw'
import type { Boards } from '../server/store'
import { settleOld } from './markOld'
import { named, type Epub } from '../server/epub'

/** Points that a board takes on the page. */
const SIDE = 330
export interface Page { name: string; doc: Document; changed: boolean }
export interface Drawn { pages: Page[]; pictures: Map<string, Uint8Array>; done: number; left: number }

/** The way from a file of the book to another. */
export function relative(from: string, to: string): string {
  const a = from.split('/').slice(0, -1)
  const b = to.split('/')
  while (a.length && b.length > 1 && a[0] === b[0]) { a.shift(); b.shift() }
  return [...a.map(() => '..'), ...b].map(encodeURIComponent).join('/')
}

export async function pictureOf(book: Epub, name: string): Promise<HTMLImageElement | null> {
  const url = URL.createObjectURL(new Blob([book.files[name] as BlobPart], { type: book.types.get(name) }))
  const image = new Image()
  image.src = url
  try { await image.decode(); return image } catch { return null } finally { URL.revokeObjectURL(url) }
}

/** How many characters of the text are before an element. */
export function placeOf(map: ReturnType<typeof extractProseText>['map'], e: Element): number {
  let low = 0
  let high = map.length
  while (low < high) {
    const mid = (low + high) >> 1
    let k = mid
    while (k < high && !map[k]) k++
    if (k < high && !(e.compareDocumentPosition(map[k]!.node) & Node.DOCUMENT_POSITION_FOLLOWING)) low = k + 1
    else high = mid
  }
  // As the first letter after it.
  while (low < map.length && !map[low]) low++
  return low
}

/** The pictures of a page with boards in them. What is `kept` of them is not worked out again, and what is new is put there. */
export async function* boardsOf(book: Epub, { name, doc }: Pick<Page, 'name' | 'doc'>, kept: (Reading | null)[], signal: AbortSignal, rest = () => new Promise<void>((r) => setTimeout(r))): AsyncGenerator<{ img: Element; reading: Reading; fresh: boolean }> {
  const images = named(doc, 'img')
  let prose: ReturnType<typeof extractProseText> | null = null
  let games: ReturnType<typeof recognizeGames> | null = null
  for (const [k, img] of images.entries()) {
    signal.throwIfAborted()
    const had = kept[k]
    if (had) { if (had.boxes.length) yield { img, reading: had, fresh: false }; continue }
    // Lets the page of the reader breathe.
    await rest()
    const file = book.nameOf(img.getAttribute('src') ?? '', name)
    const picture = file && book.files[file].length ? await pictureOf(book, file) : null
    const boxes = picture?.naturalWidth ? boardsIn(picture) : []
    const reading: Reading = { boxes, boards: [] }
    if (picture && boxes.length) {
      prose ??= extractProseText(named(doc, 'body')[0] ?? doc.documentElement)
      const { text } = prose
      const found = (games ??= recognizeGames(text, { algorithm: 2 }))
      picture.alt = img.getAttribute('alt') ?? ''
      picture.title = img.getAttribute('title') ?? ''
      const fen = img.getAttribute('data-fen')
      if (fen) picture.dataset.fen = fen
      const at = placeOf(prose.map, img)
      reading.boards = boxes.flatMap((box) => knownOf(box, readBoard(picture, at, box, text, found), found) ?? [])
    }
    kept[k] = reading
    if (boxes.length) yield { img, reading, fresh: true }
  }
}

/** Every page of the book, with its diagrams drawn again as the reader chose. Those not read for sure stay as printed. */
export async function drawBook(book: Epub, style: DiagramStyle, look: DiagramLook, words: Words, study: (fen: string) => Promise<Opinion | null>, progress: (part: number) => void, signal: AbortSignal, modern = false, kept: Boards = {}): Promise<Drawn> {
  const out: Drawn = { pages: [], pictures: new Map(), done: 0, left: 0 }
  const folder = book.opfName.includes('/') ? book.opfName.slice(0, book.opfName.lastIndexOf('/') + 1) : ''
  for (const [n, { name }] of book.spine.entries()) {
    signal.throwIfAborted()
    progress(n / book.spine.length)
    const page: Page = { name, doc: book.page(name), changed: false }
    out.pages.push(page)
    if (!style.redraw) continue
    for await (const { img, reading: { boxes, boards } } of boardsOf(book, page, (kept[name] ??= []), signal)) {
      out.done += boards.length
      out.left += boxes.length - boards.length
      const file = boards.length ? book.nameOf(img.getAttribute('src') ?? '', name) : null
      const picture = file && await pictureOf(book, file)
      if (!picture) continue
      const opinions = new Map<string, Opinion>()
      if (style.bar || style.caption) for (const b of boards) if (b.legal) { const o = await study(b.fen); if (o) opinions.set(b.fen, o) }
      const width = SIDE / Math.max(...boxes.map((b) => b.width))
      const height = (width * picture.naturalHeight) / picture.naturalWidth
      const blob = await redraw(picture, width, height, boards, style, { ...look, paper: '#ffffff', ink: '#1a1a1a' }, opinions, words)
      if (!blob) continue
      const drawn = `${folder}chessreader/board-${out.pictures.size + 1}.png`
      out.pictures.set(drawn, new Uint8Array(await blob.arrayBuffer()))
      img.setAttribute('src', relative(name, drawn))
      for (const a of ['width', 'height', 'srcset']) img.removeAttribute(a)
      img.setAttribute('style', `width:${Math.round(layout(width, height, boards.map((b) => b.box), style, boards.every((b) => b.told)).width)}px;max-width:100%;height:auto`)
      page.changed = true
    }
  }
  // The old notation, as printed or already turned into the modern one.
  for (const p of out.pages) if (settleOld(p.doc, modern) && modern) p.changed = true
  progress(1)
  return out
}
