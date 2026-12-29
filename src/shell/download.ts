import { addressOf, ByHand, type FreeBook } from './library'
import { Denied, takeMine } from './ownLibrary'

/** The book that is being taken. It is kept as it comes, so a page that was closed goes on with it when it opens again. */
export interface Taking { book: FreeBook; come: number; whole: number; /** It waits to try again, or it gave up. */ stopped: 'waiting' | 'failed' | null; why: string; /** Where the reader can take it by hand. */ link?: string }
export interface Keep {
  read: () => Promise<{ book: FreeBook; parts: Uint8Array[] } | null>
  begin: (book: FreeBook) => Promise<void>
  add: (part: Uint8Array) => Promise<void>
  /** Forgets the parts, and the book too when `all`. */
  empty: (all: boolean) => Promise<void>
}
const WAITS = [2, 5, 10, 20, 40, 60]
const PART = 1 << 19

/** Takes one file into `keep`, from where it was left when the server can do it (206); otherwise from its beginning. */
export async function take(url: string, size: number, keep: Keep, had: Uint8Array[], progress: (come: number, whole: number) => void, signal: AbortSignal, headers: Record<string, string> = {}): Promise<Uint8Array> {
  let parts = had
  let come = parts.reduce((n, p) => n + p.length, 0)
  const answer = await fetch(url, { signal, headers: { ...headers, ...(come ? { Range: `bytes=${come}-` } : {}) } })
  const range = /bytes (\d+)-\d+\/(\d+)/.exec(answer.headers.get('content-range') ?? '')
  if (answer.status === 416) { await keep.empty(false); return take(url, size, keep, [], progress, signal, headers) }
  if (headers.Authorization && [401, 403, 404].includes(answer.status)) throw new Denied(`GitHub: ${answer.status}`)
  if (!answer.ok) throw new Error(`${new URL(url, location.href).hostname}: ${answer.status}`)
  if (come && !(answer.status === 206 && Number(range?.[1] ?? come) === come)) { await keep.empty(false); parts = []; come = 0 }
  else parts = [...parts]
  const left = Number(answer.headers.get('content-length')) || 0
  const all = Number(range?.[2]) || size || (left ? come + left : 0)
  let some: Uint8Array[] = []
  let held = 0
  const store = async () => {
    if (!held) return
    const part = new Uint8Array(held)
    let at = 0
    for (const s of some) { part.set(s, at); at += s.length }
    some = []
    held = 0
    parts.push(part)
    // Without room to keep it, the book is still read; only a stopped one would begin again.
    await keep.add(part).catch(() => {})
  }
  try {
    for (const reader = answer.body!.getReader(); ;) {
      const { done, value } = await reader.read()
      if (done) break
      some.push(value)
      held += value.length
      come += value.length
      progress(come, Math.max(all, all && come))
      if (held >= PART) await store()
    }
  } finally { await store() }
  if (all && come < all) throw new Error(`${come} / ${all}`)
  const whole = new Uint8Array(come)
  let at = 0
  for (const p of parts) { whole.set(p, at); at += p.length }
  return whole
}

/** One book at a time, for the whole page: it goes on while another book is read. */
export function downloads(keep: Keep, wait = (s: number, signal: AbortSignal) => new Promise<void>((go) => {
  const timer = setTimeout(go, s * 1000)
  window.addEventListener('online', () => go(), { once: true, signal })
  signal.addEventListener('abort', () => { clearTimeout(timer); go() }, { once: true })
})) {
  let now: Taking | null = null
  let stop: AbortController | null = null
  const heard = new Set<() => void>()
  const say = (next: Taking | null) => { now = next; heard.forEach((h) => h()) }
  async function go(book: FreeBook, done: (bytes: Uint8Array, name: string) => Promise<void>, begin: boolean) {
    stop?.abort()
    const { signal } = (stop = new AbortController())
    say({ book, come: 0, whole: 0, stopped: null, why: '' })
    if (begin) await keep.begin(book).catch(() => {})
    for (let turn = 0; ; turn++) {
      let moved = false
      try {
        const progress = (come: number, whole: number) => { moved = true; if (!signal.aborted) { beat(); say({ book, come, whole, stopped: null, why: '' }) } }
        const beside = async () => { const { url, size } = await addressOf(book, signal); return take(url, size, keep, (await keep.read().catch(() => null))?.parts ?? [], progress, signal) }
        const bytes = await (book.mine ? takeMine(book.mine, progress, signal) : beside())
        if (signal.aborted) return
        await done(bytes, `${book.title.replace(/\.epub$/i, '')}.epub`)
        await keep.empty(true).catch(() => {})
        if (!signal.aborted) say(null)
        return
      } catch (e) {
        if (signal.aborted) return
        if (moved) turn = 0
        const why = (e as Error).message
        if (e instanceof ByHand) { await keep.empty(true).catch(() => {}); say({ ...now!, stopped: 'failed', why, link: e.link }); return }
        if (turn >= WAITS.length || e instanceof Denied) { say({ ...now!, stopped: 'failed', why }); return }
        say({ ...now!, stopped: 'waiting', why })
        await wait(WAITS[turn], signal)
        if (signal.aborted) return
      }
    }
  }
  return {
    now: () => now,
    subscribe: (h: () => void) => { heard.add(h); return () => { heard.delete(h) } },
    start: (book: FreeBook, done: Parameters<typeof go>[1]) => go(book, done, true),
    /** Goes on with what a closed page left, unless another tab is at it. */
    resume: async (done: Parameters<typeof go>[1]) => {
      if (now && now.stopped !== 'failed') return
      // The tab that takes it may have been closed a moment ago.
      while (beating()) await wait(5, new AbortController().signal)
      const left = await keep.read().catch(() => null)
      if (left && (!now || now.stopped === 'failed')) await go(left.book, done, false)
    },
    stop: () => { stop?.abort(); say(null); void keep.empty(true).catch(() => {}) },
  }
}

/** Another tab that takes a book says so every moment. */
const BEAT = 'taking'
let beaten = 0
const beat = () => { if (Date.now() - beaten < 500) return; beaten = Date.now(); try { localStorage.setItem(BEAT, String(beaten)) } catch { /* no store */ } }
window.addEventListener('pagehide', () => { if (beaten) localStorage.removeItem(BEAT) })
const beating = () => { try { return Date.now() - Number(localStorage.getItem(BEAT)) < 4000 } catch { return false } }

let opening: Promise<IDBDatabase> | null = null
const db = () => (opening ??= new Promise((resolve, reject) => {
  const r = indexedDB.open('calibre-chess-viewer-taking', 1)
  r.onupgradeneeded = () => { r.result.createObjectStore('book'); r.result.createObjectStore('parts', { autoIncrement: true }) }
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => { opening = null; reject(r.error) }
}))
async function run<T>(work: (books: IDBObjectStore, parts: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await db()).transaction(['book', 'parts'], 'readwrite')
  const request = work(t.objectStore('book'), t.objectStore('parts'))
  return new Promise((resolve, reject) => { t.oncomplete = () => resolve(request.result); t.onerror = t.onabort = () => reject(t.error ?? request.error) })
}
export const taking = downloads({
  read: async () => {
    const book = await run<FreeBook | undefined>((b) => b.get('now'))
    return book ? { book, parts: await run<Uint8Array[]>((_, p) => p.getAll()) } : null
  },
  begin: async (book) => { await run((b, p) => { p.clear(); return b.put(book, 'now') }) },
  add: async (part) => { await run((_, p) => p.add(part)) },
  empty: async (all) => { await run((b, p) => { if (all) b.clear(); return p.clear() }) },
})
