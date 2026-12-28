import { extractProseText } from '../chess/proseText'

/** A move in the old notation: its place in the text of the page, and the modern one. */
export interface OldMove { start: number; end: number; san: string; /** The position after it, when it was played. */ after?: string }

/** Puts the modern move beside each old one, in `data-san`. The page still shows what is printed. */
export function markOld(root: Element, moves: OldMove[]): void {
  const { text, map } = extractProseText(root)
  // From the last one back, so that the places of the others stay as they are.
  for (const { start, end, san, after } of [...moves].sort((a, b) => b.start - a.start)) {
    const places = map.slice(start, end).filter((p) => p !== null)
    if (!places.length) continue
    const [{ node, offset }] = places
    const own = places.filter((p) => p.node === node)
    // A move can be printed in pieces ("<i>P</i>-K4"): it becomes one.
    for (const other of new Set(places.map((p) => p.node))) {
      if (other === node) continue
      const cut = places.filter((p) => p.node === other)
      // The space before it was inside the move.
      const from = cut[0].offset - /\s*$/.exec(other.data.slice(0, cut[0].offset))![0].length
      other.deleteData(from, cut.at(-1)!.offset + 1 - from)
    }
    const move = node.splitText(offset)
    move.splitText(own.at(-1)!.offset + 1 - offset)
    const span = root.ownerDocument.createElementNS(root.namespaceURI, 'span')
    span.setAttribute('data-san', san.trim())
    if (after) span.setAttribute('data-after', after)
    span.textContent = own.length === places.length ? move.data : text.slice(start, end)
    move.replaceWith(...(san.startsWith(' ') ? [' ', span] : [span]))
  }
}

/** Leaves the page without those marks, with the moves as printed or in the modern notation. */
export function settleOld(doc: Document, modern: boolean): boolean {
  const spans = [...doc.getElementsByTagName('*')].filter((e) => e.hasAttribute('data-san'))
  for (const s of spans) s.replaceWith(modern ? s.getAttribute('data-san')! : s.textContent!)
  return spans.length > 0
}
