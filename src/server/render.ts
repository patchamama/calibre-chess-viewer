import { transformCss } from './css'
import { Epub, named, resolvePath, type TocNode } from './epub'
import { serializeHtml } from './serialize'
import type { Boards } from './store'

/**
 * Prepares a book for calibre's viewer, as srv/render_book.py does on the server: each page as a
 * JSON tree, with the addresses of its files replaced by marks (`<uid>|<name>|`) that the viewer
 * turns into blobs, and a manifest with the contents, the order of the pages and their lengths.
 */
export const RENDER_VERSION = 1
const XLINK = 'http://www.w3.org/1999/xlink'

/** The page that calibre puts in the place of the one with the cover, so that the picture fills the screen. */
const COVER_PAGE = `<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
    <head><style>
    html, body, img { height: 100vh; display: block; margin: 0; padding: 0; border-width: 0; }
    img {
        width: 100%; height: 100%;
        object-fit: contain;
        margin-left: auto; margin-right: auto;
        max-width: 100vw; max-height: 100vh;
        top: 50vh; transform: translateY(-50%);
        position: relative;
    }
    body.cover-fill img { object-fit: fill; }
    </style></head><body><img/></body></html>`

interface NumberedToc extends TocNode { id: number; dest_exists: boolean | null; dest_error: string; children: NumberedToc[] }
export interface Hash { size: number; mtime: string; hash: string }
export interface Rendered { manifest: Record<string, unknown>; files: Map<string, string | Uint8Array>; types: Map<string, string> }

const encodeName = (name: string) => btoa(String.fromCharCode(...new TextEncoder().encode(name)))

const BLOCKS = new Set('address article aside audio blockquote body canvas col colgroup dd div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr li svg noscript ol output p pre script section style table tbody td tfoot th thead tr ul'.split(' '))
const HEADINGS: Record<string, [number, number]> = { h1: [30, 2], h2: [40, 2], h3: [50, 2], h4: [60, 2], h5: [70, 2], h6: [70, 1] }
const LINE = 70
const PAGE = LINE * 36

/** The length of a page of the book, which measures how far one is in it: its printed lines (library/page_count.py). */
export function lengthOf(root: Element): number {
  const count = (text: string | null) => { let n = 0; for (const c of text ?? '') if (c > ' ') n++; return n }
  // What follows a block belongs to that block, as in the trees that calibre walks.
  const lettersOf = (block: Element): number => {
    let n = 0
    const visit = (e: Node) => {
      const tag = e.nodeType === 1 ? (e as Element).localName.toLowerCase() : ''
      n += tag === 'svg' || tag === 'img' ? 1000 : tag === 'video' ? 2000 : 0
      if (tag) for (let c = e.firstChild; c && c.nodeType >= 3 && c.nodeType <= 4; c = c.nextSibling) if (!/^(script|style|noscript|title)$/.test(tag)) n += count(c.nodeValue)
      for (let c = e.nextSibling; c && c.nodeType >= 3 && c.nodeType <= 4; c = c.nextSibling) n += count(c.nodeValue)
      for (const c of e.childNodes) if (c.nodeType === 1 ? !BLOCKS.has((c as Element).localName.toLowerCase()) : c.nodeType > 4) visit(c)
    }
    visit(block)
    return n
  }
  let lines = 0
  for (const e of root.getElementsByTagName('*')) {
    const tag = e.localName.toLowerCase()
    if (!BLOCKS.has(tag)) continue
    const [width, margin] = HEADINGS[tag] ?? [LINE, 0]
    const n = Math.ceil(lettersOf(e) / width)
    lines += n ? n + margin : 0
  }
  return Math.max(PAGE, lines * LINE)
}

export function renderBook(book: Epub, options: { uid: string; hash: Hash; metadata: Record<string, unknown>; /** What is known of the diagrams of each page. */ boards?: Boards }): Rendered {
  const { uid } = options
  const files = new Map<string, string | Uint8Array>()
  const info: Record<string, Record<string, unknown>> = {}
  const linkTo: Record<string, Record<string, string[]>> = {}
  const spine = book.spine.map((s) => s.name)
  // The viewer cannot tell an empty file from a failed download.
  const present = new Set(Object.keys(book.files).filter((n) => book.files[n].length))
  let changed = false

  const coverPage = book.coverPage()
  const link = (base: string) => (url: string): string => {
    if (url.startsWith('#')) { changed = true; return url.length > 1 ? `${uid}|${encodeName(base)}#${decode(url.slice(1))}|` : uid }
    if (/^[a-z][\w+.-]*:/i.test(url) || (url.startsWith('/') && url.slice(1) !== coverPage?.picture) || url.includes('?') || !url.trim()) return url
    const at = url.indexOf('#')
    const name = url.startsWith('/') ? url.slice(1) : book.nameOf(at < 0 ? url : url.slice(0, at), base)
    changed = true
    if (!name || !present.has(name)) return `missing:${resolvePath(base, at < 0 ? url : url.slice(0, at))}`
    return `${uid}|${encodeName(name)}${at < 0 ? '' : `#${decode(url.slice(at + 1))}`}|`
  }

  const page = (name: string) => {
    const doc = name === coverPage?.page ? new DOMParser().parseFromString(COVER_PAGE, 'application/xhtml+xml') : book.page(name)
    const root = doc.documentElement
    if (name === coverPage?.page) named(doc, 'img')[0].setAttribute('src', `/${coverPage.picture}`)
    named(doc, 'img').forEach((e, i) => { const r = options.boards?.[name]?.[i]; if (r) e.setAttribute('data-boards', JSON.stringify(r)) })
    // Said again by the server, and never right: the pages are always sent as UTF-8.
    for (const m of named(doc, 'meta')) {
      if (m.getAttribute('http-equiv')?.toLowerCase() !== 'content-type' && !m.hasAttribute('charset')) continue
      m.remove()
    }
    doc.normalize()
    const all = [...root.getElementsByTagName('*')]
    const url = link(name)
    changed = false
    // Pictures keep their name, to be opened on their own.
    for (const e of all) {
      const tag = e.localName.toLowerCase()
      const src = tag === 'img' ? e.getAttribute('src') : tag === 'image' ? e.getAttributeNS(XLINK, 'href') ?? e.getAttribute('href') : null
      const file = src?.startsWith('/') ? src.slice(1) : src && !/^[a-z]+:/i.test(src) ? book.nameOf(src, name) : null
      if (file) e.setAttribute('data-calibre-src', file)
      if (tag === 'link' && ((e.getAttribute('type') || 'text/css').toLowerCase() !== 'text/css' || (e.getAttribute('rel') || 'stylesheet').toLowerCase() !== 'stylesheet')) for (const a of [...e.attributes]) e.removeAttributeNode(a)
      if (tag === 'style' && e.textContent) e.textContent = transformCss(e.textContent, { url })
      const style = e.getAttribute('style')
      if (style) e.setAttribute('style', transformCss(style, { url, declarations: true }))
      // Scripts of the book are never run.
      if (tag === 'script') e.remove()
      for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttributeNode(a)
    }
    const isLink = (e: Element) => /^(a|area)$/i.test(e.localName)
    for (const e of all) {
      for (const attribute of ['src', 'href', 'poster', 'data', 'background']) {
        const value = e.getAttribute(attribute)
        if (value !== null && (attribute !== 'data' || e.localName === 'object')) e.setAttribute(attribute, value ? url(value) : value)
      }
      const x = e.getAttributeNS(XLINK, 'href')
      if (x) e.setAttributeNS(XLINK, 'xlink:href', url(x))
      if (!isLink(e)) continue
      const svg = !e.hasAttribute('href') && e.hasAttributeNS(XLINK, 'href')
      const value = svg ? e.getAttributeNS(XLINK, 'href') : e.getAttribute('href')
      if (value === null) continue
      const set = (v: string) => (svg ? e.setAttributeNS(XLINK, 'xlink:href', v) : e.setAttribute('href', v))
      if (value.startsWith(uid) || !value) {
        set('javascript:void(0)')
        const part = value.split('|')[1]
        if (!part) continue
        const [code, frag = ''] = part.split(/#(.*)/s)
        const to = decodeName(code)
        const from = ((linkTo[to] ??= {})[frag] ??= [])
        if (!from.includes(name)) from.push(name)
        e.setAttributeNS(null, `data-${uid}`, JSON.stringify({ name: to, frag }))
      } else if (value.startsWith('missing:')) {
        set('javascript:void(0)')
        e.setAttributeNS(null, `data-${uid}`, JSON.stringify({ name: value.slice(8), frag: '', missing: true }))
      } else if (/^\s*(javascript|data|vbscript):/i.test(value)) set('javascript:void(0)')
      else { e.setAttribute('target', '_blank'); e.setAttribute('rel', 'noopener noreferrer') }
    }
    const anchors = new Set<string>()
    for (const e of [root, ...all]) {
      let id = e.getAttribute('id')
      if (!id && e.localName === 'a') { id = e.getAttribute('name'); if (id) e.setAttribute('id', id) }
      if (id) anchors.add(id)
    }
    if (!named(root, 'body').length) root.appendChild(doc.createElementNS('http://www.w3.org/1999/xhtml', 'body'))
    for (const child of [...root.children]) if (!/^(head|body)$/i.test(child.localName)) child.remove()
    info[name] = { length: lengthOf(root), has_maths: all.some((e) => e.localName === 'math'), anchor_map: [...anchors] }
    return serializeHtml(root)
  }

  let id = 0
  const number = (n: TocNode): NumberedToc => {
    const mine = ++id
    return { title: n.title, dest: n.dest, frag: n.frag, dest_exists: n.dest ? true : null, dest_error: '', id: mine, children: n.children.map(number) }
  }
  const toc: NumberedToc = number({ title: null, dest: null, frag: '', children: book.toc() })
  const tocAnchors: Record<string, { id: number; frag: string }[]> = {}
  const visit = (n: NumberedToc) => { if (n.dest) (tocAnchors[n.dest] ??= []).push({ id: n.id, frag: n.frag }); n.children.forEach(visit) }
  visit(toc)

  const listed: Record<string, Record<string, unknown>> = {}
  let total = 0
  let spineLength = 0
  for (const name of present) {
    const type = (book.types.get(name) ?? 'application/octet-stream').toLowerCase()
    if (name === book.opfName || name === 'mimetype' || name.startsWith('META-INF/') || type === 'application/x-dtbncx+xml' || type === 'text/javascript') continue
    changed = false
    let data: string | Uint8Array = book.files[name]
    const html = book.isHtml(name)
    if (html) data = page(name)
    else if (type === 'text/css') {
      data = transformCss(book.text(name), { url: link(name) }).trimStart()
      if (!data.startsWith('@charset')) data = `@charset "UTF-8";\n${data}`
    } else if (type === 'image/svg+xml') {
      data = book.text(name).replace(/(xlink:href\s*=\s*)(["'])(?!#)(.*?)\2/g, (_, a: string, q: string, href: string) => `${a}${q}${link(name)(href)}${q}`)
    }
    files.set(name, data)
    const entry: Record<string, unknown> = { size: typeof data === 'string' ? new TextEncoder().encode(data).length : data.length, is_virtualized: changed, mimetype: type, is_html: html, ...info[name] }
    listed[name] = entry
    if (!html) continue
    total += info[name].length as number
    if (spine.includes(name)) spineLength += info[name].length as number
  }

  const cover = book.cover()
  const manifest = {
    version: RENDER_VERSION, toc, book_format: 'epub', spine, link_uid: uid, book_hash: options.hash, is_comic: false,
    raster_cover_name: cover && present.has(cover) ? cover : null, title_page_name: coverPage?.page ?? null, has_maths: Object.values(info).some((i) => i.has_maths),
    total_length: total, spine_length: spineLength, toc_anchor_map: tocAnchors, landmarks: [], link_to_map: linkTo,
    page_progression_direction: named(book.opf, 'spine')[0]?.getAttribute('page-progression-direction') ?? null, page_list: [], page_list_anchor_map: {}, has_smil: false,
    files: listed, metadata: options.metadata, last_read_positions: [], annotations_map: {},
  }
  return { manifest, files, types: book.types }
}

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }
const decodeName = (code: string) => new TextDecoder().decode(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)))
