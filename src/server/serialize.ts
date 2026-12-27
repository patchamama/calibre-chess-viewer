/** A page as the JSON tree that calibre's viewer builds its document from (srv/html_as_json.cpp). */
const XHTML = 'http://www.w3.org/1999/xhtml'

export interface Tag { n?: string; s?: number | string; x?: string; l?: string; a?: (string | number)[][]; c?: Tag[] }

export function serializeHtml(root: Element): string {
  // The first name space is the one of the page: a tag of it is written without a number.
  const spaces: string[] = []
  const indexOf = (ns: string) => { const at = spaces.indexOf(ns); return at < 0 ? spaces.push(ns) - 1 : at }
  const element = (node: Element): Tag => {
    // A page read as HTML keeps the prefix of <mbp:pagebreak> in the name.
    const tag: Tag = { n: node.localName.replace(/^.*:/, '') }
    const ns = indexOf(node.namespaceURI ?? XHTML)
    if (ns > 0) tag.s = ns
    const attributes = [...node.attributes].filter((a) => a.name !== 'xmlns' && a.prefix !== 'xmlns')
    if (attributes.length) tag.a = attributes.map((a) => (a.namespaceURI ? [a.localName, a.value, indexOf(a.namespaceURI)] : [a.localName, a.value]))
    let last: Tag | null = null
    for (const child of node.childNodes) {
      if (child.nodeType === 3 || child.nodeType === 4) {
        const text = child.nodeValue ?? ''
        if (last) last.l = (last.l ?? '') + text
        else tag.x = (tag.x ?? '') + text
        continue
      }
      last = child.nodeType === 1 ? element(child as Element) : { s: child.nodeType === 8 ? 'c' : 'o', x: child.nodeValue ?? '' }
      ;(tag.c ??= []).push(last)
    }
    return tag
  }
  const tree = element(root)
  delete tree.x
  return JSON.stringify({ version: 1, tree, ns_map: spaces })
}
