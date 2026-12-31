import { strFromU8, strToU8, unzipSync, unzlibSync, zipSync, type Zippable } from 'fflate'
import { t } from '../i18n'

/**
 * Other formats become an EPUB when they are opened, in the browser, so that all the rest (the text,
 * the board, the voice, the downloads) knows only one. MOBI, AZW3 and FB2 are read by foliate-js.
 */
export const ACCEPT = '.epub,.mobi,.azw,.azw3,.prc,.fb2,.fbz,.zip,.cbz,.htmlz,.html,.htm,.xhtml,.txt,application/epub+zip,application/x-mobipocket-ebook'
/** The ending of the name of a book, to be taken off for its title. */
export const ENDING = /\.(epub|mobi|azw3?|prc|fb2(\.zip)?|fbz|cbz|htmlz|x?html?|txt)$/i

/** What foliate-js says of a book. */
export interface Said {
  sections: { load?: () => string | Promise<string>; linear?: string }[]
  toc?: Point[] | null
  metadata?: { title?: string; author?: unknown; language?: unknown; publisher?: string; description?: string; published?: string }
  getCover?: () => Promise<Blob | null | undefined> | Blob | null | undefined
  resolveHref: (href: string) => Target | undefined | Promise<Target | undefined>
}
interface Target { index: number | undefined; anchor?: (doc: Document) => Element | null }
interface Point { label?: string; href?: string; subitems?: Point[] | null }

const XHTML = 'http://www.w3.org/1999/xhtml'
const ENDS: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/bmp': 'bmp', 'text/css': 'css',
  'font/ttf': 'ttf', 'font/otf': 'otf', 'font/woff': 'woff', 'font/woff2': 'woff2', 'audio/mpeg': 'mp3', 'video/mp4': 'mp4',
}
const TYPE_OF = Object.fromEntries(Object.entries(ENDS).map(([type, end]) => [end, type]))
TYPE_OF.jpeg = 'image/jpeg'
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// eslint-disable-next-line no-control-regex
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
const begins = (b: Uint8Array, text: string, at = 0) => strFromU8(b.subarray(at, at + text.length), true) === text

/** What a file is, by its first bytes: the pictures of a MOBI have no name. */
export function typeOf(b: Uint8Array): string {
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg'
  if (begins(b, '\x89PNG')) return 'image/png'
  if (begins(b, 'GIF8')) return 'image/gif'
  if (begins(b, 'RIFF') && begins(b, 'WEBP', 8)) return 'image/webp'
  if (begins(b, 'BM')) return 'image/bmp'
  if (begins(b, 'OTTO')) return 'font/otf'
  if (begins(b, '\x00\x01\x00\x00')) return 'font/ttf'
  if (begins(b, 'wOFF')) return 'font/woff'
  if (begins(b, 'wOF2')) return 'font/woff2'
  if (/<svg[\s>]/.test(strFromU8(b.subarray(0, 400), true))) return 'image/svg+xml'
  return ''
}

/** An EPUB being written. */
class Out {
  private files: Zippable = {}
  private items: string[] = []
  private spine: string[] = []
  readonly names = new Set<string>()
  add(name: string, type: string, bytes: Uint8Array, properties = '') {
    this.names.add(name)
    // Pictures are already as small as they get.
    this.files[name] = /^(image\/(?!svg)|audio|video)/.test(type) ? [bytes, { level: 0 }] : bytes
    this.items.push(`<item id="i${this.items.length}" href="${escape(name.split('/').map(encodeURIComponent).join('/'))}" media-type="${type}"${properties && ` properties="${properties}"`}/>`)
    return `i${this.items.length - 1}`
  }
  page(name: string, xhtml: string, linear = true) { this.spine.push(`<itemref idref="${this.add(name, 'application/xhtml+xml', strToU8(clean(xhtml)))}"${linear ? '' : ' linear="no"'}/>`) }
  /** The first page, with only the picture of the cover. */
  coverPage(picture: string) { this.page('cover.xhtml', plain('', `<div style="text-align:center"><img src="${escape(picture)}" alt=""/></div>`)); this.spine.unshift(this.spine.pop()!) }
  write(said: { title: string; authors: string[]; lang: string; more?: string }): Uint8Array {
    const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id">${escape(said.title)}</dc:identifier><dc:title>${escape(said.title)}</dc:title>${said.authors.map((a) => `<dc:creator>${escape(a)}</dc:creator>`).join('')}<dc:language>${escape(said.lang || 'und')}</dc:language>${said.more ?? ''}
</metadata><manifest>${this.items.join('\n')}</manifest><spine>${this.spine.join('')}</spine></package>`
    return zipSync({
      mimetype: [strToU8('application/epub+zip'), { level: 0 }],
      'META-INF/container.xml': strToU8('<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
      'content.opf': strToU8(clean(opf)), ...this.files,
    }, { level: 6 })
  }
}
const plain = (title: string, body: string, head = '') => `<?xml version="1.0" encoding="utf-8"?><html xmlns="${XHTML}"><head><title>${escape(title)}</title>${head}</head><body>${body}</body></html>`

/** Leaves a page as XML can hold it: names that only a tolerant reader of HTML accepts are taken off. */
function tidy(doc: Document) {
  for (const el of [...doc.querySelectorAll('*')]) {
    for (const a of [...el.attributes]) if (!a.namespaceURI && (a.name === 'xmlns' || !/^[\p{L}_][\p{L}\p{N}._-]*$/u.test(a.name))) el.removeAttribute(a.name)
    // <mbp:section>, <o:p>…
    if (el.namespaceURI === XHTML && !/^[a-z][a-z0-9-]*$/i.test(el.localName)) el.replaceWith(...el.childNodes)
  }
  doc.querySelectorAll('script, base').forEach((e) => e.remove())
  const head = doc.querySelector('head')
  if (head && !head.querySelector('title')) head.prepend(doc.createElementNS(XHTML, 'title'))
}
/** The old MOBI has no styles: the space over a paragraph and its first line are measures of the paragraph itself. */
function oldMeasures(doc: Document) {
  const size = (s: string | null) => (s && /^-?\d+(\.\d+)?(em|pt|px|%)?$/.test(s) ? (/\d$/.test(s) ? `${s}px` : s) : '')
  for (const p of doc.querySelectorAll<HTMLElement>('p, div, blockquote')) {
    const over = size(p.getAttribute('height')), first = size(p.getAttribute('width'))
    const kept = p.getAttribute('style')
    const style = [...(kept ? [kept.replace(/;\s*$/, '')] : []), ...(over ? [`margin-top: ${over}`, 'margin-bottom: 0'] : []), ...(first ? [`text-indent: ${first}`] : [])]
    if (over || first) { p.setAttribute('style', style.join('; ')); p.removeAttribute('height'); p.removeAttribute('width') }
  }
}

const named = (who: unknown): string => (typeof who === 'string' ? who : who && typeof who === 'object' && 'name' in who ? String((who as { name: unknown }).name ?? '') : '').trim()
const listed = (x: unknown): unknown[] => (Array.isArray(x) ? x : x ? [x] : [])

/** Writes as EPUB a book that foliate-js has read. */
export async function written(book: Said, title: string): Promise<Uint8Array> {
  const out = new Out()
  // The pictures and styles are given as addresses of this browser (blob:…); each one is a file of the book.
  const kept = new Map<string, Promise<string>>()
  const BLOB = /blob:[^\s"'()<>\\]+/g
  const inside = async (text: string) => {
    const all = [...new Set(text.match(BLOB) ?? [])]
    const to = new Map(await Promise.all(all.map(async (url) => [url, await file(url)] as const)))
    return text.replace(BLOB, (url) => to.get(url)!)
  }
  const file = (url: string): Promise<string> => {
    const had = kept.get(url)
    if (had) return had
    const made = (async () => {
      const blob = await (await fetch(url)).blob()
      let bytes: Uint8Array = new Uint8Array(await blob.arrayBuffer())
      const said = blob.type.split(';')[0]
      const type = said in ENDS ? said : typeOf(bytes) || 'application/octet-stream'
      if (type === 'text/css' || type === 'image/svg+xml') bytes = strToU8(await inside(strFromU8(bytes)))
      const name = `f${kept.size}-${out.names.size}.${ENDS[type] ?? 'bin'}`
      out.add(name, type, bytes)
      return name
    })()
    kept.set(url, made)
    return made
  }

  const pages: (Document | null)[] = []
  for (const s of book.sections) {
    if (!s.load) { pages.push(null); continue }
    const blob = await (await fetch(await s.load())).blob()
    const text = clean(await blob.text())
    let doc = new DOMParser().parseFromString(text, blob.type.startsWith('application/xhtml') ? 'application/xhtml+xml' : 'text/html')
    if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(text, 'text/html')
    pages.push(doc)
  }
  const pageName = (i: number) => `p${String(i + 1).padStart(4, '0')}.xhtml`
  let marks = 0
  const place = async (href: string | undefined): Promise<string | null> => {
    if (!href) return null
    try {
      const to = await book.resolveHref(href)
      const doc = to?.index === undefined ? null : pages[to.index]
      if (!to || !doc) return null
      const at = to.anchor?.(doc)
      if (!at || at === doc.body) return pageName(to.index!)
      at.id ||= `to-${++marks}`
      return `${pageName(to.index!)}#${encodeURIComponent(at.id)}`
    } catch { return null }
  }
  // The places are looked for before anything is changed: the reader finds some of them by what is around.
  const links: [Element, string | null][] = []
  for (const doc of pages) for (const a of doc?.querySelectorAll('a[href], area[href]') ?? []) {
    const href = a.getAttribute('href')!
    if (/^(#|filepos:|kindle:)/i.test(href)) links.push([a, await place(href)])
  }
  for (const [a, to] of links) { if (to) a.setAttribute('href', to); else a.removeAttribute('href'); a.removeAttribute('filepos') }
  const contents = async (points: Point[]): Promise<string> => {
    let all = ''
    for (const p of points) {
      const under = p.subitems?.length ? await contents(p.subitems) : ''
      const label = p.label?.replace(/\s+/g, ' ').trim()
      if (!label) { all += under; continue }
      const to = await place(p.href)
      all += `<li>${to ? `<a href="${escape(to)}">${escape(label)}</a>` : `<span>${escape(label)}</span>`}${under && `<ol>${under}</ol>`}</li>`
    }
    return all
  }
  const toc = book.toc?.length ? await contents(book.toc) : ''

  const cover = await Promise.resolve(book.getCover?.()).catch(() => null)
  const first = pages.find((p) => p?.body && (p.body.textContent!.trim() || p.querySelector('img, image')))
  for (const [i, doc] of pages.entries()) {
    if (!doc) continue
    tidy(doc)
    oldMeasures(doc)
    let text = new XMLSerializer().serializeToString(doc).replace(/^<!DOCTYPE[^>]*>/i, '')
    text = await inside(text)
    // A page with nothing in it, as many MOBI have between two chapters.
    if (!doc.body?.textContent?.trim() && !doc.querySelector('img, svg, video, audio, [id]')) continue
    out.page(pageName(i), `<?xml version="1.0" encoding="utf-8"?>${text}`, book.sections[i].linear !== 'no')
  }
  if (cover?.size) {
    const bytes = new Uint8Array(await cover.arrayBuffer())
    const type = typeOf(bytes)
    if (type.startsWith('image/')) {
      out.add(`cover.${ENDS[type]}`, type, bytes, 'cover-image')
      // Some books already begin with it.
      if (!first || first.querySelectorAll('img, image').length !== 1 || first.body.textContent!.trim().length > 40) out.coverPage(`cover.${ENDS[type]}`)
    }
  }
  if (toc) out.add('nav.xhtml', 'application/xhtml+xml', strToU8(clean(plain('', `<nav xmlns:epub="http://www.idpf.org/2007/ops" epub:type="toc"><ol>${toc}</ol></nav>`))), 'nav')
  const m = book.metadata ?? {}
  const more = ([['publisher', m.publisher], ['date', m.published], ['description', m.description]] as const).filter(([, v]) => v && typeof v === 'string').map(([k, v]) => `<dc:${k}>${escape(v!)}</dc:${k}>`).join('')
  return out.write({ title: m.title?.trim() || title, authors: listed(m.author).map(named).filter(Boolean), lang: named(listed(m.language)[0]), more })
}

const natural = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
/** A comic: a page for each picture, in the order of their names. */
function comic(files: Record<string, Uint8Array>, title: string): Uint8Array {
  const out = new Out()
  const pictures = Object.keys(files).filter((n) => /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(n) && !/(^|\/)(\.|__MACOSX)/.test(n)).sort(natural.compare)
  if (!pictures.length) throw new Error(t.noPictures)
  const info = files[Object.keys(files).find((n) => /(^|\/)ComicInfo\.xml$/i.test(n)) ?? '']
  const about = info && new DOMParser().parseFromString(strFromU8(info), 'application/xml')
  const say = (name: string) => about?.querySelector(name)?.textContent?.trim() ?? ''
  pictures.forEach((n, i) => {
    const type = typeOf(files[n]) || TYPE_OF[n.split('.').pop()!.toLowerCase()] || 'image/jpeg'
    const name = `c${String(i + 1).padStart(4, '0')}.${ENDS[type]}`
    out.add(name, type, files[n], i ? '' : 'cover-image')
    out.page(`p${String(i + 1).padStart(4, '0')}.xhtml`, plain(String(i + 1), `<div style="text-align:center"><img src="${name}" alt="${i + 1}" style="max-width:100%"/></div>`))
  })
  const series = [say('Series'), say('Number')].filter(Boolean).join(' ')
  return out.write({ title: say('Title') || series || title, authors: [say('Writer')].filter(Boolean), lang: say('LanguageISO') })
}

/** A page of HTML, alone or with its files (HTMLZ). */
function page(html: string, title: string, files: Record<string, Uint8Array> = {}, base = ''): Uint8Array {
  const out = new Out()
  const doc = new DOMParser().parseFromString(clean(html), 'text/html')
  tidy(doc)
  const near = (name: string) => (name.startsWith(base) ? name.slice(base.length) : name)
  let cover = ''
  for (const [name, bytes] of Object.entries(files)) {
    const type = TYPE_OF[name.split('.').pop()!.toLowerCase()]
    if (!type) continue
    const first = !cover && /(^|\/)cover\.\w+$/i.test(name) && type.startsWith('image/')
    out.add(near(name), type, bytes, first ? 'cover-image' : '')
    if (first) cover = near(name)
  }
  // Files of the disk of whoever wrote it, that are not here.
  for (const el of doc.querySelectorAll('img[src], link[href]')) {
    const what = el.localName === 'img' ? 'src' : 'href'
    let name = el.getAttribute(what)!
    try { name = decodeURIComponent(name) } catch { /* as it is */ }
    if (/^data:/i.test(name)) continue
    if (!out.names.has(name.replace(/^\.\//, ''))) el.remove()
  }
  out.page('text.xhtml', `<?xml version="1.0" encoding="utf-8"?>${new XMLSerializer().serializeToString(doc).replace(/^<!DOCTYPE[^>]*>/i, '')}`)
  const meta = (name: string) => doc.querySelector(`meta[name="${name}" i]`)?.getAttribute('content')?.trim() ?? ''
  const opf = files[Object.keys(files).find((n) => /\.opf$/i.test(n)) ?? '']
  const told = opf && new DOMParser().parseFromString(strFromU8(opf), 'application/xml')
  const say = (name: string) => [...(told?.getElementsByTagNameNS('*', name) ?? [])].map((e) => e.textContent!.trim()).filter(Boolean)
  return out.write({ title: say('title')[0] || doc.title.trim() || title, authors: say('creator').length ? say('creator') : [meta('author')].filter(Boolean), lang: say('language')[0] || doc.documentElement.lang })
}

const decoded = (b: Uint8Array) => {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b)
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { return new TextDecoder('windows-1252').decode(b) }
}
const htmlOf = (b: Uint8Array) => {
  const said = /charset\s*=\s*["']?([\w-]+)/i.exec(strFromU8(b.subarray(0, 2000), true))?.[1]
  if (said && !/^utf-?8$/i.test(said) && b[0] !== 0xff && b[0] !== 0xfe) try { return new TextDecoder(said).decode(b) } catch { /* a name nobody knows */ }
  return decoded(b)
}
/** Plain text: a paragraph ends at an empty line or, when there is none, at each line. */
function text(b: Uint8Array, title: string): Uint8Array {
  const all = decoded(b).replace(/\r\n?/g, '\n')
  const parts = (/\n[ \t]*\n/.test(all.trim()) ? all.split(/\n[ \t]*\n+/) : all.split('\n')).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const out = new Out()
  // In pages of some hundred paragraphs: one alone would be slow to turn.
  for (let i = 0; i < parts.length || !i; i += 300) out.page(`p${String(i / 300 + 1).padStart(4, '0')}.xhtml`, plain(title, parts.slice(i, i + 300).map((p) => `<p>${escape(p)}</p>`).join('\n')))
  return out.write({ title, authors: [], lang: '' })
}

/** The file as an EPUB: itself when it is one. */
export async function toEpub(bytes: Uint8Array, file: string): Promise<Uint8Array> {
  const title = file.replace(/^.*[\\/]/, '').replace(ENDING, '')
  if (begins(bytes, 'BOOKMOBI', 60)) {
    const first = new DataView(bytes.buffer, bytes.byteOffset + 78, 4).getUint32(0)
    // The word of the first record that says if the text is locked.
    if (new DataView(bytes.buffer, bytes.byteOffset + first + 12, 2).getUint16(0)) throw new Error(t.locked)
    const { MOBI } = await import('foliate-js/mobi.js')

    return written(await new MOBI({ unzlib: unzlibSync }).open(new Blob([bytes as BlobPart])), title)
  }
  const fb2 = async (b: Uint8Array) => written(await (await import('foliate-js/fb2.js')).makeFB2(new Blob([b as BlobPart])), title)
  if (begins(bytes, 'PK')) {
    const names: string[] = []
    unzipSync(bytes, { filter: (f) => { names.push(f.name); return false } })
    if (names.some((n) => /(^|\/)META-INF\/container\.xml$/i.test(n)) || /\.epub$/i.test(file)) return bytes
    const inner = names.find((n) => /\.fb2$/i.test(n))
    if (inner) return fb2(unzipSync(bytes, { filter: (f) => f.name === inner })[inner])
    const index = names.find((n) => /(^|\/)index\.x?html?$/i.test(n))
    if (index) { const files = unzipSync(bytes); return page(htmlOf(files[index]), title, files, index.replace(/[^/]*$/, '')) }
    if (/\.(cbz|zip)$/i.test(file)) return comic(unzipSync(bytes), title)
    throw new Error(t.notABook)
  }
  const start = strFromU8(bytes.subarray(0, 1000), true)
  if (/<FictionBook[\s>]/.test(start) || /\.fb2$/i.test(file)) return fb2(bytes)
  if (/\.x?html?$/i.test(file)) return page(htmlOf(bytes), title)
  if (/\.txt$/i.test(file)) return text(bytes, title)
  throw new Error(t.notABook)
}
