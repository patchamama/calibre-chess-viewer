import type { Epub, TocNode } from '../server/epub'

/** The book as chapters of blocks, for whoever reads it aloud or writes it down again. */
export interface Block { kind: 'heading' | 'text' | 'item'; text: string; level: number }
export interface Chapter { title: string; blocks: Block[] }

const HEAD = /^h[1-6]$/
const TEXT = new Set(['p', 'li', 'blockquote', 'dt', 'dd', 'figcaption', 'pre', 'td', 'th', 'caption', 'div', 'section', 'article', 'body', 'aside', 'header', 'footer', 'main', 'center', 'address'])
const SKIP = new Set(['script', 'style', 'head', 'title', 'nav', 'svg', 'math', 'rt'])
const clean = (t: string) => t.replace(/[\u00ad\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim()

/** The texts of a page in their order; `places` tells which block each element with an id comes before. */
export function blocksOf(root: Element): { blocks: Block[]; places: Map<string, number> } {
  const blocks: Block[] = []
  const places = new Map<string, number>()
  let open = ''
  let kind: Block = { kind: 'text', text: '', level: 0 }
  const close = () => { const text = clean(open); open = ''; if (/[\p{L}\p{N}]/u.test(text)) blocks.push({ ...kind, text }) }
  const walk = (node: Node) => {
    if (node.nodeType === 3 || node.nodeType === 4) { open += node.nodeValue ?? ''; return }
    if (node.nodeType !== 1) return
    const e = node as Element
    const tag = e.localName.toLowerCase()
    if (SKIP.has(tag)) return
    // The mark of a note is not read in the middle of a sentence.
    if (tag === 'sup' && /^[\s[(]*[\d*†]+[\s\])]*$/.test(e.textContent ?? '')) return
    const block = HEAD.test(tag) || TEXT.has(tag)
    if (block) close()
    const id = e.getAttribute('id')
    if (id) places.set(id, blocks.length + (clean(open) ? 1 : 0))
    const before = kind
    if (HEAD.test(tag)) kind = { kind: 'heading', text: '', level: Number(tag[1]) }
    else if (tag === 'li') kind = { kind: 'item', text: '', level: 0 }
    else if (tag === 'p' && before.kind === 'heading') kind = { kind: 'text', text: '', level: 0 }
    if (tag === 'br') open += ' '
    e.childNodes.forEach(walk)
    if (block) close()
    kind = before
  }
  walk(root)
  close()
  return { blocks, places }
}

const flat = (nodes: TocNode[]): TocNode[] => nodes.flatMap((n) => [n, ...flat(n.children)])
/** The chapters of the contents; when they have parts, a part and its chapters are apart. A book without contents is cut at its files. */
export function chaptersOf(book: Epub): Chapter[] {
  const pages = book.spine.map(({ name }) => ({ name, ...blocksOf(book.page(name).documentElement) }))
  const starts: { page: number; at: number; title: string }[] = []
  const top = book.toc()
  const nodes = top.length < 4 ? flat(top) : top.flatMap((n) => [n, ...n.children.filter((c) => c.dest && c.dest !== n.dest)])
  for (const n of nodes) {
    const page = pages.findIndex((p) => p.name === n.dest)
    if (page < 0) continue
    const at = n.frag ? pages[page].places.get(n.frag) ?? 0 : 0
    if (!starts.some((s) => s.page === page && s.at === at)) starts.push({ page, at, title: n.title || '' })
  }
  if (!starts.length) pages.forEach((p, page) => starts.push({ page, at: 0, title: p.blocks.find((b) => b.kind === 'heading')?.text ?? '' }))
  starts.sort((a, b) => a.page - b.page || a.at - b.at)
  if (starts[0].page || starts[0].at) starts.unshift({ page: 0, at: 0, title: '' })
  return starts.map((s, i) => {
    const end = starts[i + 1] ?? { page: pages.length, at: 0 }
    const blocks = pages.slice(s.page, end.page + 1).flatMap((p, k) => p.blocks.slice(k ? 0 : s.at, s.page + k === end.page ? end.at : undefined))
    return { title: s.title || blocks[0]?.text.slice(0, 80) || book.meta('title')[0] || '', blocks }
  }).filter((c) => c.blocks.length)
}
