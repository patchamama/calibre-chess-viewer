import { strFromU8, strToU8, zipSync } from 'fflate'
import { beforeAll, describe, expect, it } from 'vitest'
import { ENDING, toEpub, typeOf, written, type Said } from '../src/convert/toEpub'
import { Epub } from '../src/server/epub'
import { renderBook } from '../src/server/render'

// jsdom has no addresses for what is in memory: here they are kept in a list.
const blobs = new Map<string, Blob>()
beforeAll(() => {
  URL.createObjectURL = (b) => { const url = `blob:here/${blobs.size}`; blobs.set(url, b as Blob); return url }
  URL.revokeObjectURL = () => {}
  const read = (b: Blob) => new Promise<ArrayBuffer>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as ArrayBuffer); r.readAsArrayBuffer(b) })
  Blob.prototype.arrayBuffer ??= function (this: Blob) { return read(this) }
  Blob.prototype.text ??= async function (this: Blob) { return new TextDecoder().decode(await read(this)) }
  globalThis.fetch = (async (url: string) => ({ blob: async () => blobs.get(url) ?? new Blob([Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0))]) })) as unknown as typeof fetch
})

const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), (c) => c.charCodeAt(0))
const joined = (...parts: Uint8Array[]) => { const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length } return all }

/** An old MOBI, as Mobipocket wrote them: the text as it is, one picture, and who wrote it. */
function mobi(html: string, { locked = false } = {}): Uint8Array {
  const text = strToU8(html)
  const title = strToU8('Partidas & finales')
  const exth = (type: number, data: Uint8Array) => { const h = new Uint8Array(8); const v = new DataView(h.buffer); v.setUint32(0, type); v.setUint32(4, 8 + data.length); return joined(h, data) }
  const number = (n: number) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n); return b }
  const told = [exth(100, strToU8('Ana Torre')), exth(201, number(0)), exth(524, strToU8('es'))]
  const head = new Uint8Array(12)
  head.set(strToU8('EXTH')); new DataView(head.buffer).setUint32(4, 12 + told.reduce((n, t) => n + t.length, 0)); new DataView(head.buffer).setUint32(8, told.length)
  const first = new Uint8Array(248)
  const v = new DataView(first.buffer)
  v.setUint16(0, 1); v.setUint16(8, Math.ceil(text.length / 4096)); v.setUint16(10, 4096); v.setUint16(12, locked ? 2 : 0)
  first.set(strToU8('MOBI'), 16); v.setUint32(20, 232); v.setUint32(28, 65001); v.setUint32(36, 6)
  const extra = joined(head, ...told)
  v.setUint32(84, 248 + extra.length); v.setUint32(88, title.length)
  const texts = Array.from({ length: Math.ceil(text.length / 4096) }, (_, i) => text.slice(i * 4096, (i + 1) * 4096))
  v.setUint32(108, 1 + texts.length); v.setUint32(128, 0x40); v.setUint32(244, 0xffffffff)
  const records = [joined(first, extra, title), ...texts, GIF]
  const top = new Uint8Array(78 + records.length * 8)
  top.set(strToU8('Partidas')); top.set(strToU8('BOOKMOBI'), 60)
  const t = new DataView(top.buffer)
  t.setUint16(76, records.length)
  let at = top.length
  records.forEach((r, i) => { t.setUint32(78 + i * 8, at); at += r.length })
  return joined(top, ...records)
}

const pageText = (e: Epub, i: number) => e.page(e.spine[i].name).body.textContent!.replace(/\s+/g, ' ').trim()

describe('a MOBI', () => {
  const two = '<h1>Segunda</h1><p height="1em" width="0pt">1.d4 d5 2.c4</p></body></html>'
  const one = (at: string) => `<html><head><guide></guide></head><body><h1>Primera</h1><p>La apertura del caballo de rey empieza con 1.e4 e5 2.Cf3 <a filepos=${at}>sigue</a><br><img recindex="00001"></p><o:p>suelto</o:p><mbp:pagebreak/>`
  const html = one(String(strToU8(one('0000000000')).length).padStart(10, '0')) + two

  it('becomes an EPUB with its pages, picture, cover and links', async () => {
    const e = new Epub(await toEpub(mobi(html), 'partidas.mobi'))
    expect(e.meta('title')).toEqual(['Partidas & finales'])
    expect(e.meta('creator')).toEqual(['Ana Torre'])
    expect(e.meta('language')).toEqual(['es'])
    expect(e.types.get(e.cover()!)).toBe('image/gif')
    expect(e.spine).toHaveLength(3)
    expect(pageText(e, 1)).toContain('1.e4 e5 2.Cf3 sigue')
    expect(pageText(e, 1)).toContain('suelto')
    expect(pageText(e, 2)).toBe('Segunda1.d4 d5 2.c4')
    const [name, id] = e.page(e.spine[1].name).querySelector('a[href]')!.getAttribute('href')!.split('#')
    expect(name).toBe(e.spine[2].name)
    expect(e.page(name).getElementById(decodeURIComponent(id))).toBeTruthy()
    const picture = e.page(e.spine[1].name).querySelector('img')!.getAttribute('src')!
    expect(e.files[picture]).toEqual(GIF)
    expect(e.page(e.spine[2].name).querySelector('p')!.getAttribute('style')).toBe('margin-top: 1em; margin-bottom: 0; text-indent: 0pt')
    // Written as XML that needs no mercy.
    for (const { name } of e.spine) expect(new DOMParser().parseFromString(e.text(name), 'application/xml').querySelector('parsererror')).toBeNull()
    expect(e.toc().map((x) => x.title)).toEqual(['Primera', 'Segunda'])
    renderBook(e, { uid: 'x', hash: { size: 1, mtime: '1', hash: '' }, metadata: {} })
  })
  it('that is locked says so', async () => { await expect(toEpub(mobi(html, { locked: true }), 'x.azw')).rejects.toThrow(/DRM/) })
})

it('an FB2 keeps its chapters, notes and pictures', async () => {
  const fb2 = `<?xml version="1.0" encoding="utf-8"?><FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0" xmlns:l="http://www.w3.org/1999/xlink"><description><title-info><author><first-name>Ana</first-name><last-name>Torre</last-name></author><book-title>Finales</book-title><lang>es</lang><coverpage><image l:href="#c.gif"/></coverpage></title-info></description>
<body><section><title><p>Torres</p></title><p>1.Tc4 gana<a l:href="#n1" type="note">1</a></p></section><section><title><p>Peones</p></title><p>1.e6 fxe6</p></section></body><body name="notes"><section id="n1"><p>La nota</p></section></body><binary id="c.gif" content-type="image/gif">${btoa(String.fromCharCode(...GIF))}</binary></FictionBook>`
  for (const [bytes, name] of [[strToU8(fb2), 'f.fb2'], [zipSync({ 'f.fb2': strToU8(fb2) }), 'f.fb2.zip']] as const) {
    const e = new Epub(await toEpub(bytes, name))
    expect(e.meta('title')).toEqual(['Finales'])
    expect(e.meta('creator')).toEqual(['Ana Torre'])
    expect(e.cover()).toBeTruthy()
    expect(e.toc().map((x) => x.title)).toEqual(expect.arrayContaining(['Torres', 'Peones']))
    const all = e.spine.map((_, i) => pageText(e, i)).join(' ')
    expect(all).toContain('1.Tc4 gana')
    expect(all).toContain('La nota')
    const link = e.spine.flatMap(({ name }) => [...e.page(name).querySelectorAll('a[href]')])[0].getAttribute('href')!
    expect(e.page(link.split('#')[0]).getElementById('n1')).toBeTruthy()
  }
})

it('the contents of a book keep their levels', async () => {
  const page = URL.createObjectURL(new Blob(['<html xmlns="http://www.w3.org/1999/xhtml"><head/><body><h2 id="a">A</h2><h3 id="b">B</h3></body></html>'], { type: 'application/xhtml+xml' }))
  const book: Said = { sections: [{ load: () => page }], toc: [{ label: 'A', href: 'a', subitems: [{ label: 'B', href: 'b' }, { label: 'lost', href: 'z' }] }], resolveHref: (h) => (h === 'z' ? undefined : { index: 0, anchor: (d) => d.getElementById(h) }) }
  const e = new Epub(await written(book, 'T'))
  expect(e.toc()).toEqual([{ title: 'A', dest: 'p0001.xhtml', frag: 'a', children: [{ title: 'B', dest: 'p0001.xhtml', frag: 'b', children: [] }, { title: 'lost', dest: null, frag: '', children: [] }] }])
})

it('a comic has a page for each picture, 2 before 10', async () => {
  const e = new Epub(await toEpub(zipSync({ 'x/10.gif': GIF, 'x/2.gif': GIF, 'x/1.gif': GIF, '__MACOSX/x/._1.gif': GIF, 'ComicInfo.xml': strToU8('<ComicInfo><Series>Damas</Series><Number>3</Number></ComicInfo>') }), 'd.cbz'))
  expect(e.spine).toHaveLength(3)
  expect(e.meta('title')).toEqual(['Damas 3'])
  expect(e.cover()).toBe('c0001.gif')
})

it('HTMLZ, HTML and text', async () => {
  const z = new Epub(await toEpub(zipSync({ 'index.html': strToU8('<html><head><link rel="stylesheet" href="style.css"></head><body><p>1.e4<img src="images/a.gif"><img src="C:/x.gif"></p></body></html>'), 'style.css': strToU8('p{color:red}'), 'images/a.gif': GIF, 'metadata.opf': strToU8('<package xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:title>Zeta</dc:title><dc:creator>Ana</dc:creator></metadata></package>') }), 'z.htmlz'))
  expect([z.meta('title')[0], z.meta('creator')[0]]).toEqual(['Zeta', 'Ana'])
  expect([...z.page('text.xhtml').querySelectorAll('img')].map((i) => i.getAttribute('src'))).toEqual(['images/a.gif'])
  expect(z.page('text.xhtml').querySelector('link')).toBeTruthy()
  const h = new Epub(await toEpub(Uint8Array.from([...'<meta charset="iso-8859-1"><title>Caf'].map((c) => c.charCodeAt(0)).concat(0xe9, ...[...'</title><script>x</script><p>1.d4</p>'].map((c) => c.charCodeAt(0)))), 'h.html'))
  expect(h.meta('title')).toEqual(['Café'])
  expect(h.page('text.xhtml').querySelector('script')).toBeNull()
  const t = new Epub(await toEpub(strToU8('Uno\nsigue\n\nDos <3 & más'), 'C:\\libros\\notas.txt'))
  expect(t.meta('title')).toEqual(['notas'])
  expect([...t.page(t.spine[0].name).querySelectorAll('p')].map((p) => p.textContent)).toEqual(['Uno sigue', 'Dos <3 & más'])
})

it('an EPUB is left as it is, and other files are refused', async () => {
  const epub = zipSync({ 'META-INF/container.xml': strToU8('<container/>') })
  expect(await toEpub(epub, 'a.epub')).toBe(epub)
  await expect(toEpub(strToU8('%PDF-1.7'), 'a.pdf')).rejects.toThrow()
  await expect(toEpub(zipSync({ 'word/document.xml': strToU8('<a/>') }), 'a.docx')).rejects.toThrow()
  expect('x.fb2.zip'.replace(ENDING, '')).toBe('x')
  expect(typeOf(GIF)).toBe('image/gif')
  expect(strFromU8(GIF.slice(0, 3))).toBe('GIF')
})
