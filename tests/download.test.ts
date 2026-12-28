import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloads, type Keep } from '../src/shell/download'
import type { FreeBook } from '../src/shell/library'

const book = { id: 'a', title: 'A book', author: '', year: '', lang: '', cover: '', file: 'free/a.epub' } as FreeBook
const whole = Uint8Array.from({ length: 100 }, (_, i) => i)
const store = (parts: Uint8Array[] = []): Keep & { parts: Uint8Array[]; book: FreeBook | null } => {
  const s = {
    parts, book: parts.length ? book : null as FreeBook | null,
    read: async () => (s.book ? { book: s.book, parts: [...s.parts] } : null),
    begin: async (b: FreeBook) => { s.book = b; s.parts = [] },
    add: async (p: Uint8Array) => { s.parts.push(p) },
    empty: async (all: boolean) => { s.parts = []; if (all) s.book = null },
  }
  return s
}
/** A server that sends some bytes and then ends, or breaks. */
const server = (ranges: boolean, cut = Infinity) => {
  const asked: string[] = []
  vi.stubGlobal('fetch', vi.fn(async (_: string, { headers }: { headers?: Record<string, string> } = {}) => {
    const from = Number(/bytes=(\d+)-/.exec(headers?.Range ?? '')?.[1] ?? 0)
    asked.push(headers?.Range ?? 'all')
    const at = ranges ? from : 0
    const last = cut
    cut = Infinity
    const body = new ReadableStream({ start(c) { c.enqueue(whole.slice(at, Math.min(100, at + last))); if (last < 100) setTimeout(() => c.error(new Error('cut')), 1); else c.close() } })
    return new Response(body, { status: at ? 206 : 200, headers: { 'content-length': String(100 - at), ...(at ? { 'content-range': `bytes ${at}-99/100` } : {}) } })
  }))
  return asked
}
beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('a book that is being taken', () => {
  it('goes on where it was cut, and forgets the parts at the end', async () => {
    const keep = store()
    const asked = server(true, 40)
    const got: Uint8Array[] = []
    const job = downloads(keep, async () => {})
    await job.start(book, async (b, name) => { got.push(b); expect(name).toBe('A book.epub') })
    expect(asked).toEqual(['all', 'bytes=40-'])
    expect(got).toEqual([whole])
    expect([keep.book, keep.parts, job.now()]).toEqual([null, [], null])
  })
  it('goes on when the page opens again', async () => {
    const keep = store([whole.slice(0, 70)])
    const asked = server(true)
    const got: Uint8Array[] = []
    await downloads(keep, async () => {}).resume(async (b) => { got.push(b) })
    expect(asked).toEqual(['bytes=70-'])
    expect(got).toEqual([whole])
  })
  it('begins again when the server only sends whole files', async () => {
    const keep = store([whole.slice(0, 70)])
    server(false)
    const got: Uint8Array[] = []
    await downloads(keep, async () => {}).resume(async (b) => { got.push(b) })
    expect(got).toEqual([whole])
  })
  it('gives up after some tries, keeping what came, and forgets it when it is stopped', async () => {
    const keep = store([whole.slice(0, 70)])
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('no net') }))
    const job = downloads(keep, async () => {})
    await job.resume(async () => {})
    expect(job.now()).toMatchObject({ stopped: 'failed', why: 'no net' })
    expect(keep.parts).toHaveLength(1)
    job.stop()
    expect([job.now(), keep.book]).toEqual([null, null])
  })
  it('waits while another tab takes it', async () => {
    localStorage.setItem('taking', String(Date.now()))
    const asked = server(true)
    let waited = 0
    await downloads(store([whole.slice(0, 70)]), async () => { waited++; localStorage.clear() }).resume(async () => {})
    expect([waited, asked]).toEqual([1, ['bytes=70-']])
  })
  it('has nothing to go on with when nothing was left', async () => {
    const asked = server(true)
    await downloads(store(), async () => {}).resume(async () => {})
    expect(asked).toEqual([])
  })
})
