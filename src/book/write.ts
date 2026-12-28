import { strToU8, zipSync, type Zippable } from 'fflate'
import { named, type Epub } from '../server/epub'
import type { Drawn } from './diagrams'

const stored = { level: 0 as const }
/** The EPUB with its new pictures. The rest of its files are as they were. */
export function writeEpub(book: Epub, drawn: Drawn): Uint8Array {
  const files: Zippable = { mimetype: [strToU8('application/epub+zip'), stored] }
  for (const [name, bytes] of Object.entries(book.files)) if (name !== 'mimetype') files[name] = /\.(png|jpe?g|gif|webp|mp3|mp4|woff2?)$/i.test(name) ? [bytes, stored] : bytes
  const xml = (doc: Document) => { const t = new XMLSerializer().serializeToString(doc); return strToU8(t.startsWith('<?xml') ? t : `<?xml version="1.0" encoding="utf-8"?>\n${t}`) }
  for (const p of drawn.pages) if (p.changed) files[p.name] = xml(p.doc)
  if (drawn.pictures.size) {
    const opf = book.opf.cloneNode(true) as Document
    const manifest = named(opf, 'manifest')[0]
    const folder = book.opfName.includes('/') ? book.opfName.slice(0, book.opfName.lastIndexOf('/') + 1) : ''
    let n = 0
    for (const [name, bytes] of drawn.pictures) {
      files[name] = [bytes, stored]
      const item = opf.createElementNS(manifest.namespaceURI, 'item')
      for (const [k, v] of Object.entries({ id: `chessreader-board-${++n}`, href: name.slice(folder.length), 'media-type': 'image/png' })) item.setAttribute(k, v)
      manifest.append(item)
    }
    files[book.opfName] = xml(opf)
  }
  return zipSync(files)
}

const BLOCK = new Set('p div section article body blockquote ul ol li h1 h2 h3 h4 h5 h6 table pre hr figure figcaption header footer main aside dl dt dd center address nav'.split(' '))
const escape = (t: string) => t.replace(/([\\`*_[\]<>])/g, '\\$1')

/** A page as Markdown. `image` gives the address of a picture in the folder of the text. */
export function markdownOf(root: Element, image: (src: string) => string | null, link: (href: string) => string | null = () => null): string {
  const out: string[] = []
  let line = ''
  const flush = (before = '', next = before) => {
    const text = line.replace(/[ \t]*\n[ \t]*/g, '  \n').replace(/[ \t]{2,}(?!\n)/g, ' ').trim()
    line = ''
    if (text) out.push(before + text.replace(/\n/g, `\n${next}`).replace(/^(\d+)\.(?=\s)/, before ? '$1.' : '$1\\.'))
  }
  const mark = (e: Element, sign: string, ctx: Ctx) => {
    const kept = line
    line = ''
    e.childNodes.forEach((c) => walk(c, ctx))
    const inner = line
    const body = inner.trim()
    // Signs touch the words, with the spaces outside.
    line = kept + (body ? `${/^\s/.test(inner) ? ' ' : ''}${sign}${body}${sign}${/\s$/.test(inner) ? ' ' : ''}` : inner)
  }
  interface Ctx { before: string; next: string; bold: boolean; italic: boolean }
  const walk = (node: Node, ctx: Ctx): void => {
    if (node.nodeType === 3 || node.nodeType === 4) { line += escape((node.nodeValue ?? '').replace(/\s+/g, ' ')); return }
    if (node.nodeType !== 1) return
    const e = node as Element
    const tag = e.localName.toLowerCase()
    if (/^(script|style|head|title|svg)$/.test(tag)) return
    const inside = (c: Ctx = ctx) => e.childNodes.forEach((n) => walk(n, c))
    if (tag === 'br') { line += '\n'; return }
    if (tag === 'hr') { flush(ctx.before, ctx.next); out.push('---'); return }
    if (tag === 'img') { const to = image(e.getAttribute('src') ?? ''); if (to) line += `![${escape(e.getAttribute('alt') ?? '')}](${to})`; return }
    if (tag === 'pre') { flush(ctx.before, ctx.next); out.push(`\`\`\`\n${(e.textContent ?? '').replace(/\n$/, '')}\n\`\`\``); return }
    if (tag === 'table') {
      flush(ctx.before, ctx.next)
      const rows = named(e, 'tr').map((r) => [...r.children].map((c) => { const kept = out.splice(0); line = ''; c.childNodes.forEach((n) => walk(n, { ...ctx, before: '', next: '' })); flush(); const cell = out.splice(0).join(' ').replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|'); out.push(...kept); return cell }))
      const wide = Math.max(0, ...rows.map((r) => r.length))
      if (wide === 1) out.push(...rows.map((r) => r[0]).filter(Boolean))
      else if (wide) out.push(rows.map((r) => `| ${Array.from({ length: wide }, (_, i) => r[i] ?? '').join(' | ')} |`).flatMap((r, i) => (i ? [r] : [r, `|${' --- |'.repeat(wide)}`])).join('\n'))
      return
    }
    if ((tag === 'b' || tag === 'strong') && !ctx.bold) { mark(e, '**', { ...ctx, bold: true }); return }
    if (/^(i|em|cite)$/.test(tag) && !ctx.italic) { mark(e, '*', { ...ctx, italic: true }); return }
    if (tag === 'a') {
      const href = e.getAttribute('href') ?? ''
      const to = /^https?:/.test(href) ? href : link(href)
      const kept = line
      line = ''
      inside()
      line = kept + (to && line.trim() ? `[${line.trim()}](${to})` : line)
      return
    }
    if (!BLOCK.has(tag)) { inside(); return }
    flush(ctx.before, ctx.next)
    let own = ctx
    if (/^h[1-6]$/.test(tag)) { inside({ ...ctx, bold: true }); line = line.replace(/\s*\n\s*/g, ' '); flush(`${'#'.repeat(Number(tag[1]))} `); return }
    if (tag === 'blockquote') own = { ...ctx, before: `${ctx.next}> `, next: `${ctx.next}> ` }
    if (tag === 'li') {
      const list = e.parentElement
      const sign = list?.localName.toLowerCase() === 'ol' ? `${[...list.children].indexOf(e) + Number(list.getAttribute('start') ?? 1)}. ` : '- '
      own = { ...ctx, before: ctx.next + sign, next: ctx.next + ' '.repeat(sign.length) }
      const from = out.length
      inside(own)
      flush(own.before, own.next)
      // Only its first paragraph has the sign.
      for (let i = from + 1; i < out.length; i++) if (out[i].startsWith(own.before)) out[i] = own.next + out[i].slice(own.before.length)
      return
    }
    inside(own)
    flush(own.before, own.next)
  }
  walk(root, { before: '', next: '', bold: false, italic: false })
  flush()
  return out.join('\n\n')
}

/** The book as one Markdown file with its pictures, in a ZIP. */
export function writeMarkdown(book: Epub, drawn: Drawn, title: string): Uint8Array {
  const files: Zippable = {}
  const names = new Map<string, string>()
  const picture = (base: string) => (src: string) => {
    let name: string | null
    try { name = [...drawn.pictures.keys()].find((n) => decodeURIComponent(src).endsWith(n.slice(n.indexOf('chessreader/')))) ?? book.nameOf(src, base) } catch { name = null }
    const bytes = name && (drawn.pictures.get(name) ?? book.files[name])
    if (!name || !bytes) return null
    if (!names.has(name)) {
      const last = name.split('/').pop()!.replace(/[^\w.-]+/g, '-')
      const used = new Set(names.values())
      let to = `images/${last}`
      for (let i = 2; used.has(to); i++) to = `images/${i}-${last}`
      names.set(name, to)
      files[to] = [bytes, stored]
    }
    return names.get(name)!
  }
  const text = drawn.pages.map((p) => markdownOf(named(p.doc, 'body')[0] ?? p.doc.documentElement, picture(p.name))).filter(Boolean).join('\n\n')
  files[`${title.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'book'}.md`] = strToU8(`${text}\n`)
  return zipSync(files)
}
