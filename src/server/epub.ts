import { markOld, type OldMove } from '../book/markOld'
import { strFromU8, unzipSync } from 'fflate'

const XLINK = 'http://www.w3.org/1999/xlink'
const TYPES: Record<string, string> = {
  xhtml: 'application/xhtml+xml', html: 'text/html', htm: 'text/html', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', webp: 'image/webp', ncx: 'application/x-dtbncx+xml', js: 'text/javascript', ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2', mp3: 'audio/mpeg', mp4: 'video/mp4',
}

export interface TocNode { title: string | null; dest: string | null; frag: string; children: TocNode[] }
export interface SpineItem { name: string; linear: boolean }

export const textOf = (bytes: Uint8Array): string => {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes)
  const start = strFromU8(bytes.subarray(0, 200), true)
  const named = /encoding=["']([\w-]+)["']/.exec(start)?.[1] ?? /@charset\s+["']([\w-]+)["']/.exec(start)?.[1]
  try { return new TextDecoder(named ?? 'utf-8').decode(bytes).replace(/^\ufeff/, '') } catch { return new TextDecoder().decode(bytes).replace(/^\ufeff/, '') }
}

/** Resolves a path written in the file `base` of the book. */
export function resolvePath(base: string, path: string): string {
  const parts = base.split('/').slice(0, -1)
  for (const p of path.split('/')) { if (p === '..') parts.pop(); else if (p && p !== '.') parts.push(p) }
  return parts.join('/')
}
const decoded = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

// Characters no XML reader accepts, left by some converters.
// eslint-disable-next-line no-control-regex
const cleanXml = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
const parseXml = (text: string): Document => new DOMParser().parseFromString(cleanXml(text), 'application/xml')
export const named = (root: Document | Element, name: string): Element[] => [...root.getElementsByTagName('*')].filter((e) => e.localName === name)
const own = (root: Element, name: string) => [...root.children].filter((e) => e.localName === name)

export class Epub {
  /** The moves in the old notation of each page, once they have been read. */
  old: Record<string, OldMove[]> = {}
  readonly files: Record<string, Uint8Array>
  readonly opfName: string
  readonly opf: Document
  readonly types = new Map<string, string>()
  readonly items = new Map<string, { name: string; type: string; properties: string; fallback: string | null }>()
  readonly spine: SpineItem[] = []
  private lowNames?: Map<string, string>

  constructor(bytes: Uint8Array) {
    try { this.files = unzipSync(bytes, { filter: (f) => !f.name.endsWith('/') }) } catch { throw new Error('This file is not an EPUB: it cannot be opened as a ZIP') }
    if (this.files['META-INF/rights.xml'] || (this.files['META-INF/encryption.xml'] && !/obfuscation|RC/.test(textOf(this.files['META-INF/encryption.xml'])))) throw new Error('This EPUB is protected (DRM) and cannot be opened')
    const container = this.files['META-INF/container.xml']
    this.opfName = (container && named(parseXml(textOf(container)), 'rootfile')[0]?.getAttribute('full-path')) || Object.keys(this.files).find((n) => n.endsWith('.opf')) || ''
    if (!this.files[this.opfName]) throw new Error('This EPUB has no package document')
    this.opf = parseXml(textOf(this.files[this.opfName]))
    for (const name of Object.keys(this.files)) this.types.set(name, TYPES[name.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream')
    for (const item of named(this.opf, 'item')) {
      const name = this.nameOf(item.getAttribute('href') ?? '', this.opfName)
      if (!name) continue
      const type = item.getAttribute('media-type') || this.types.get(name)!
      this.types.set(name, type)
      this.items.set(item.getAttribute('id') ?? '', { name, type, properties: item.getAttribute('properties') ?? '', fallback: item.getAttribute('fallback') })
    }
    const seen = new Set<string>()
    for (const ref of named(this.opf, 'itemref')) {
      let item = this.items.get(ref.getAttribute('idref') ?? '')
      for (let i = 0; item && !this.isHtml(item.name) && item.fallback && i < 5; i++) item = this.items.get(item.fallback)
      if (!item || !this.isHtml(item.name) || seen.has(item.name)) continue
      seen.add(item.name)
      this.spine.push({ name: item.name, linear: ref.getAttribute('linear') !== 'no' })
    }
    if (!this.spine.length) throw new Error('This EPUB has no pages')
  }

  /** The file of the book that an address written in `base` names, whatever its capitals. Null when there is none. */
  nameOf(href: string, base: string): string | null {
    const name = resolvePath(base, decoded(href.split('#')[0].split('?')[0]))
    if (this.files[name]) return name
    this.lowNames ??= new Map(Object.keys(this.files).map((n) => [n.toLowerCase(), n]))
    return this.lowNames.get(name.toLowerCase()) ?? null
  }

  isHtml(name: string): boolean { return /^(application\/xhtml\+xml|text\/html|application\/x-dtbook\+xml|text\/x-oeb1-document)$/.test(this.types.get(name) ?? '') }

  text(name: string): string { return textOf(this.files[name]) }

  /** A page as a document: as XHTML when it is well written, otherwise as a browser would read it. */
  page(name: string): Document {
    const doc = this.parsed(name)
    const body = this.old[name]?.length ? named(doc, 'body')[0] : null
    if (body) markOld(body, this.old[name])
    return doc
  }

  private parsed(name: string): Document {
    const text = cleanXml(this.text(name))
    // Entities of HTML that an XML reader does not know.
    const known = text.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)([a-z]\w*);/gi, (all) => { const v = entity(all); return v === all ? all.replace('&', '&amp;') : v })
    const xml = new DOMParser().parseFromString(known.replace(/<!DOCTYPE[^>[]*(\[[^\]]*\])?[^>]*>/i, ''), 'application/xhtml+xml')
    if (!named(xml, 'parsererror').length && xml.documentElement.localName === 'html' && xml.documentElement.namespaceURI === 'http://www.w3.org/1999/xhtml') return xml
    return new DOMParser().parseFromString(text.replace(/^\s*<\?xml[^>]*\?>/, '').replace(/<(\w+:\w+)([^<>]*)\/>/g, '<$1$2></$1>').replace(/<(a|b|i|p|div|span|title|script|style|td|em|strong)(\s[^<>]*)?\/>/gi, '<$1$2></$1>'), 'text/html')
  }

  meta(name: string): string[] { return named(this.opf, name).filter((e) => e.parentElement?.localName === 'metadata' || e.parentElement?.localName === 'dc-metadata').map((e) => e.textContent?.trim() ?? '').filter(Boolean) }

  /** The page that is only the picture of the cover, and that picture. */
  coverPage(): { page: string; picture: string } | null {
    const { name } = this.spine[0]
    const page = this.page(name)
    const images = [...named(page, 'img'), ...named(page, 'image')]
    if (images.length !== 1 || (named(page, 'body')[0]?.textContent ?? '').trim().length > 40) return null
    const src = images[0].getAttribute('src') ?? images[0].getAttributeNS(XLINK, 'href') ?? images[0].getAttribute('href')
    const picture = src && this.nameOf(src, name)
    return picture && /^image\/(?!svg)/.test(this.types.get(picture) ?? '') ? { page: name, picture } : null
  }

  /** The picture of the cover, when the book has one. */
  cover(): string | null {
    const image = (name: string | undefined | null) => (name && /^image\//.test(this.types.get(name) ?? '') ? name : null)
    const byProperty = [...this.items.values()].find((i) => i.properties.split(/\s+/).includes('cover-image'))
    const id = named(this.opf, 'meta').find((m) => m.getAttribute('name') === 'cover')?.getAttribute('content') ?? ''
    return image(byProperty?.name) ?? image(this.items.get(id)?.name) ?? image(this.nameOf(id, this.opfName)) ?? this.coverPage()?.picture ?? null
  }

  /** The table of contents: of EPUB 3, else of EPUB 2, else the headings of the pages. */
  toc(): TocNode[] {
    const nav = [...this.items.values()].find((i) => i.properties.split(/\s+/).includes('nav'))
    if (nav) {
      const page = this.page(nav.name)
      const list = named(page, 'nav').find((n) => [...n.attributes].some((a) => a.localName === 'type' && a.value.split(/\s+/).includes('toc'))) ?? named(page, 'nav')[0]
      const ol = list && named(list, 'ol')[0]
      const found = ol ? this.navList(ol, nav.name) : []
      if (found.length) return found
    }
    const ncx = this.items.get(named(this.opf, 'spine')[0]?.getAttribute('toc') ?? '') ?? [...this.items.values()].find((i) => i.type === 'application/x-dtbncx+xml')
    if (ncx && this.files[ncx.name]) {
      const map = named(parseXml(this.text(ncx.name)), 'navMap')[0]
      const found = map ? this.ncxPoints(map, ncx.name) : []
      if (found.length) return found
    }
    return this.spine.flatMap(({ name }) => named(this.page(name), 'body').flatMap((b) => [...b.querySelectorAll('h1, h2')].slice(0, 3)).map((h) => ({ title: h.textContent!.replace(/\s+/g, ' ').trim(), dest: name, frag: h.id, children: [] })).filter((n) => n.title))
  }

  private destination(href: string | null | undefined, base: string): Pick<TocNode, 'dest' | 'frag'> {
    if (!href) return { dest: null, frag: '' }
    const at = href.indexOf('#')
    return { dest: href.startsWith('#') ? base : this.nameOf(href, base), frag: at < 0 ? '' : decoded(href.slice(at + 1)) }
  }

  private navList(ol: Element, base: string): TocNode[] {
    return own(ol, 'li').map((li) => {
      const label = own(li, 'a')[0] ?? own(li, 'span')[0]
      const sub = own(li, 'ol')[0]
      return { title: label?.textContent?.replace(/\s+/g, ' ').trim() || null, ...this.destination(label?.getAttribute('href'), base), children: sub ? this.navList(sub, base) : [] }
    })
  }

  private ncxPoints(parent: Element, base: string): TocNode[] {
    return own(parent, 'navPoint').map((p) => ({
      title: named(own(p, 'navLabel')[0] ?? p, 'text')[0]?.textContent?.replace(/\s+/g, ' ').trim() || null,
      ...this.destination(own(p, 'content')[0]?.getAttribute('src'), base), children: this.ncxPoints(p, base),
    }))
  }
}

let decoder: HTMLTextAreaElement | null = null
function entity(text: string): string {
  decoder ??= document.createElement('textarea')
  decoder.innerHTML = text
  return decoder.value
}
