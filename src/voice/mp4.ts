import type { Mp3 } from './mp3'

/** An audiobook as one MP4: the sound as it was recorded (MP3), its chapters, its title and its cover. */
export interface Mark { title: string; /** Seconds. */ at: number }

const text = (s: string) => new TextEncoder().encode(s)
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const u16 = (n: number) => [(n >> 8) & 255, n & 255]
const zeros = (n: number) => Array<number>(n).fill(0)
type Part = Uint8Array | number[]
const join = (parts: Part[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}
const box = (type: string, ...parts: Part[]) => { const body = join(parts); return join([u32(body.length + 8), [...type].map((c) => c.charCodeAt(0)), body]) }
const full = (type: string, flags: number, ...parts: Part[]) => box(type, u32(flags), ...parts)
const UNIT = [...u32(0x10000), ...zeros(12), ...u32(0x10000), ...zeros(12), ...u32(0x40000000)]

export function makeMp4(sound: Mp3, { title, author, cover, marks }: { title: string; author: string; cover: { bytes: Uint8Array; type: string } | null; marks: Mark[] }): Uint8Array {
  const count = sound.frames.length
  const long = count * sound.samples
  const milli = Math.round((long * 1000) / sound.rate)
  const size = sound.frames.reduce((n, f) => n + f.length, 0)
  const rate = Math.round((size * 8 * sound.rate) / long)
  // Descriptors of MPEG-4: 0x6B is "MPEG-1 audio", 0x69 the lower rates of MPEG-2.
  const decoder = [0x04, 13, sound.samples === 1152 ? 0x6b : 0x69, 0x15, 0, 0, 0, ...u32(rate), ...u32(rate)]
  const es = [0x03, 3 + decoder.length + 3, 0, 0, 0, ...decoder, 0x06, 1, 2]
  const sizes = new Uint8Array(count * 4)
  const view = new DataView(sizes.buffer)
  sound.frames.forEach((f, i) => view.setUint32(i * 4, f.length))
  // Pieces of a second or so, so that a player finds any moment without reading it all.
  const each = 40
  const chunks = Math.ceil(count / each)
  const last = count - (chunks - 1) * each
  const offsets = (start: number) => {
    const out = new Uint8Array(chunks * 4)
    const v = new DataView(out.buffer)
    let at = start
    sound.frames.forEach((f, i) => { if (i % each === 0) v.setUint32((i / each) * 4, at); at += f.length })
    return out
  }
  const data = (type: number, body: Uint8Array) => box('data', u32(type), u32(0), body)
  const picture = cover && /jpe?g|png/.test(cover.type) ? [box('covr', data(/png/.test(cover.type) ? 14 : 13, cover.bytes))] : []
  const items = [box('\u00a9nam', data(1, text(title))), ...(author ? [box('\u00a9ART', data(1, text(author)))] : []), box('stik', data(21, new Uint8Array([2]))), ...picture]
  const named = marks.slice(0, 255).map((m) => { const name = text(m.title).slice(0, 255); const at = Math.round(m.at * 1e7); return join([u32(Math.floor(at / 2 ** 32)), u32(at % 2 ** 32), [name.length], name]) })
  const moov = (start: number) => box('moov',
    full('mvhd', 0, zeros(8), u32(1000), u32(milli), u32(0x10000), u16(0x100), zeros(10), UNIT, zeros(24), u32(2)),
    box('trak',
      full('tkhd', 3, zeros(8), u32(1), zeros(4), u32(milli), zeros(8), zeros(4), u16(0x100), zeros(2), UNIT, zeros(8)),
      box('mdia',
        full('mdhd', 0, zeros(8), u32(sound.rate), u32(long), u16(0x55c4), zeros(2)),
        full('hdlr', 0, zeros(4), text('soun'), zeros(12), text('Sound\0')),
        box('minf', full('smhd', 0, zeros(4)), box('dinf', full('dref', 0, u32(1), full('url ', 1))),
          box('stbl',
            full('stsd', 0, u32(1), box('mp4a', zeros(6), u16(1), zeros(8), u16(sound.channels), u16(16), zeros(4), u32(sound.rate * 65536), full('esds', 0, es))),
            full('stts', 0, u32(1), u32(count), u32(sound.samples)),
            full('stsc', 0, ...(chunks > 1 && last !== each ? [u32(2), u32(1), u32(each), u32(1), u32(chunks), u32(last), u32(1)] : [u32(1), u32(1), u32(chunks > 1 ? each : last), u32(1)])),
            full('stsz', 0, u32(0), u32(count), sizes),
            full('stco', 0, u32(chunks), offsets(start)))))),
    box('udta', ...(named.length ? [box('chpl', u32(0x01000000), [0, 0, 0, 0, named.length], ...named)] : []),
      full('meta', 0, full('hdlr', 0, zeros(4), text('mdirappl'), zeros(9)), box('ilst', ...items))))
  const head = box('ftyp', text('M4A '), u32(0x200), text('M4A mp42isom'))
  const start = head.length + moov(0).length + 8
  if (start + size > 0xffffffff) throw new Error('The audiobook is too long for one MP4')
  return join([head, moov(start), u32(size + 8), text('mdat'), ...sound.frames])
}
