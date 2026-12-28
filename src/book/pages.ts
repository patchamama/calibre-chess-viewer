import { extractProseText } from '../chess/proseText'
import { DIAGRAM_MARK, PRONUNCIATION, recognizeGames, type Lang, type RecognizedGame } from '../chess/shared'
import { boardsIn } from '../content/findBoards'
import { knownOf, look } from '../content/look'
import { named, type Epub, type TocNode } from '../server/epub'
import { langOf, namesFrom, sentences, type Sentence } from '../voice/api'
import { pictureOf, placeOf } from './diagrams'

/** The book for whoever reads it aloud: its pages as sentences, with what is to be seen at each place of the text. */
export interface Line extends Sentence { para: number; /** Seconds of silence after it. */ pause: number }
export interface Para { start: number; end: number; heading: boolean }
/** From this place of the text on: a position, or a picture of the book. */
export type Sight = { at: number; fen: string; from?: string; to?: string; turned?: boolean } | { at: number; picture: string }
export interface Page { text: string; paras: Para[]; lines: Line[]; sights: Sight[]; pictures: { at: number; name: string }[]; games: RecognizedGame[]; ids: (id: string) => number }

/** The mark of a note is not said in the middle of a sentence. */
const NOTE = /^[\s[(]*[\d*†‡]+[\s\])]*$/
export function readPage(doc: Document, lang: Lang, said: string): Omit<Page, 'pictures'> & { images: { at: number; src: string }[] } {
  const body = named(doc, 'body')[0] ?? doc.documentElement
  for (const s of named(doc, 'sup')) if (NOTE.test(s.textContent ?? '')) s.remove()
  const { text, map } = extractProseText(body)
  const paras: Para[] = []
  for (const m of text.matchAll(/[^\n]+/g)) {
    if (!/[\p{L}\p{N}]/u.test(m[0].replaceAll(DIAGRAM_MARK, ''))) continue
    const first = map.slice(m.index, m.index + m[0].length).find(Boolean)
    paras.push({ start: m.index, end: m.index + m[0].length, heading: /^h[1-6]$/i.test(first?.node.parentElement?.closest('h1,h2,h3,h4,h5,h6')?.localName ?? '') })
  }
  const lines = paras.flatMap((p, para) => {
    const own = sentences(text.slice(p.start, p.end), lang, said, text)
    return own.map((s, i): Line => ({ ...s, start: s.start + p.start, end: s.end + p.start, spans: s.spans.map((x) => ({ ...x, start: x.start + p.start, end: x.end + p.start })), para, pause: i < own.length - 1 ? 0.3 : p.heading ? 1 : 0.65 }))
  })
  const games = recognizeGames(text, { algorithm: 2 })
  const sights: Sight[] = games.flatMap((g) => [...g.tree.nodes.values()].flatMap((n) => (n.san && n.fen && !n.invalid && n.charStart !== undefined ? [{ at: n.charStart, fen: n.fen, from: n.from, to: n.to }] : []))).sort((a, b) => a.at - b.at)
  return {
    text, paras, lines, games, sights,
    images: [...named(body, 'img').map((e) => ({ at: placeOf(map, e), src: e.getAttribute('src') ?? '' })), ...named(body, 'image').map((e) => ({ at: placeOf(map, e), src: e.getAttribute('href') ?? e.getAttribute('xlink:href') ?? '' }))],
    ids: (id) => { const e = [...body.getElementsByTagName('*')].find((x) => x.getAttribute('id') === id); return e ? placeOf(map, e) : 0 },
  }
}

export interface Chapter { title: string; page: number; frag: string }
const flat = (nodes: TocNode[]): TocNode[] => nodes.flatMap((n) => [n, ...flat(n.children)])

export class Told {
  readonly lang: Lang
  readonly chapters: Chapter[]
  private readonly pages = new Map<number, Page>()
  private readonly book: Epub
  private readonly said: string
  constructor(book: Epub, said: string) {
    this.book = book
    this.said = said
    const sample = book.spine.slice(0, 12).map((s) => named(book.page(s.name), 'body')[0]?.textContent ?? '').join(' ').slice(0, 20000)
    this.lang = langOf(book.meta('language')[0]?.slice(0, 2).toLowerCase() ?? '', sample)
    // A part and its chapters are apart; the titles under them are inside.
    const top = book.toc()
    const nodes = top.length < 4 ? flat(top) : top.flatMap((n) => [n, ...n.children])
    const seen = new Set<string>()
    this.chapters = nodes.flatMap((n) => {
      const page = book.spine.findIndex((s) => s.name === n.dest)
      const key = `${page}#${n.frag}`
      if (page < 0 || seen.has(key)) return []
      seen.add(key)
      return [{ title: n.title?.trim() || book.meta('title')[0] || '', page, frag: n.frag }]
    }).sort((a, b) => a.page - b.page)
    if (!this.chapters.length) this.chapters = book.spine.map((_, page) => ({ title: String(page + 1), page, frag: '' }))
    if (this.chapters[0].page > 0) this.chapters.unshift({ title: book.meta('title')[0] ?? '', page: 0, frag: '' })
  }
  get count(): number { return this.book.spine.length }

  page(i: number): Page {
    let p = this.pages.get(i)
    if (!p) {
      const { name } = this.book.spine[i]
      const { images, ...read } = readPage(this.book.page(name), this.lang, this.said)
      p = { ...read, pictures: images.flatMap(({ at, src }) => { let file: string | null = null; try { file = this.book.nameOf(src, name) } catch { /* not of the book */ } return file && this.book.files[file]?.length ? [{ at, name: file }] : [] }) }
      this.pages.set(i, p)
      // A book in one file can be long; a few pages are enough.
      if (this.pages.size > 6) this.pages.delete(this.pages.keys().next().value!)
    }
    return p
  }

  /** What the pictures of a page show: a position when it is known for sure, or the picture itself. */
  async sightsOf(i: number): Promise<Sight[]> {
    const page = this.page(i)
    const out: Sight[] = [...page.sights]
    for (const { at, name } of page.pictures) {
      const picture = await pictureOf(this.book, name)
      if (!picture || picture.naturalWidth < 120 || picture.naturalHeight < 90) continue
      const boxes = boardsIn(picture)
      const known = boxes.length ? knownOf(boxes[0], look(picture, at, boxes[0], page.text, page.games), page.games) : null
      out.push(known ? { at, fen: known.fen, turned: known.turned } : { at, picture: name })
    }
    return out.sort((a, b) => a.at - b.at)
  }

  /** Names and foreign words of the whole book that no table knows, the most used first. */
  async foreign(signal: AbortSignal, part: (n: number) => void): Promise<string[]> {
    const count = new Map<string, number>()
    const known = new Set([...Object.keys(PRONUNCIATION[this.lang]), ...Object.keys(namesFrom(this.said))])
    const small = new Set<string>()
    for (let i = 0; i < this.count; i++) {
      signal.throwIfAborted()
      if (i % 4 === 0) await new Promise((r) => setTimeout(r))
      part((i + 1) / this.count)
      const text = named(this.book.page(this.book.spine[i].name), 'body')[0]?.textContent ?? ''
      for (const [w] of text.matchAll(/(?<![\p{L}\p{N}])\p{Ll}{3,}(?![\p{L}\p{N}])/gu)) small.add(w)
      for (const [w] of text.matchAll(/(?<=[\p{Ll},;(] )\p{Lu}\p{Ll}{2,}(?![\p{L}\p{N}])/gu)) if (!known.has(w)) count.set(w, (count.get(w) ?? 0) + 1)
    }
    // A word that is also written small is of the language.
    return [...count].filter(([w]) => !small.has(w.toLowerCase())).sort((a, b) => b[1] - a[1]).slice(0, 400).map(([w]) => w)
  }

  /** The first sentence of a chapter. */
  startOf(chapter: number): { page: number; line: number } {
    const { page, frag } = this.chapters[chapter]
    const at = frag ? this.page(page).ids(frag) : 0
    const line = this.page(page).lines.findIndex((l) => l.end > at)
    return line < 0 ? { page: page + 1, line: 0 } : { page, line }
  }
  chapterAt(page: number, line: number): number {
    let found = 0
    for (let i = 0; i < this.chapters.length && this.chapters[i].page <= page; i++) {
      if (this.chapters[i].page < page) { found = i; continue }
      const s = this.startOf(i)
      if (s.page === page && s.line <= line) found = i
    }
    return found
  }
  /** Every sentence of a chapter. */
  linesOf(chapter: number): Line[] {
    const from = this.startOf(chapter)
    const to = chapter + 1 < this.chapters.length ? this.startOf(chapter + 1) : { page: this.count, line: 0 }
    const out: Line[] = []
    for (let p = from.page; p < this.count && p <= to.page; p++) out.push(...this.page(p).lines.slice(p === from.page ? from.line : 0, p === to.page ? to.line : undefined))
    return out
  }
}

/** What is seen when the voice is at a place of the text. */
export const sightAt = (sights: Sight[], at: number): Sight | null => sights.findLast((s) => s.at <= at) ?? null
