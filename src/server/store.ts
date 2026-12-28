import type { Old } from '../book/oldNotation'
import { Epub } from './epub'

/** The books the reader has opened, kept in the browser (IndexedDB). Nothing is sent anywhere. */
export interface BookCard { id: number; title: string; author: string; lang: string; file: string; size: number; added: number; hash: string }
interface Stored extends BookCard { cover: Blob | null }

const NAME = 'calibre-chess-viewer'
let opening: Promise<IDBDatabase> | null = null
const db = () => (opening ??= new Promise((resolve, reject) => {
  const r = indexedDB.open(NAME, 3)
  r.onupgradeneeded = () => { 
    const had = r.result.objectStoreNames
    if (!had.contains('books')) r.result.createObjectStore('books', { keyPath: 'id', autoIncrement: true })
    if (!had.contains('files')) r.result.createObjectStore('files')
    // The chapters recorded: [book, chapter, voice].
    // What the moves of a book in the old notation are in the modern one.
    if (!had.contains('old')) r.result.createObjectStore('old')
    if (!had.contains('audio')) r.result.createObjectStore('audio')
  }
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => { opening = null; reject(r.error) }
}))

async function run<T>(stores: string[], mode: IDBTransactionMode, work: (t: IDBTransaction) => IDBRequest<T>): Promise<T> {
  const t = (await db()).transaction(stores, mode)
  const request = work(t)
  return new Promise((resolve, reject) => {
    t.oncomplete = () => resolve(request.result)
    t.onerror = t.onabort = () => reject(t.error ?? request.error)
  })
}

/** Tells one file from another. Browsers give SHA-256 only to https pages; on a server of your own network (http) two sums of 32 bits and the size do. */
export async function digest(bytes: Uint8Array, subtle: SubtleCrypto | undefined = globalThis.crypto?.subtle): Promise<string> {
  if (subtle) return [...new Uint8Array(await subtle.digest('SHA-256', bytes as BufferSource))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
  let a = 0x811c9dc5, b = 5381
  for (const x of bytes) { a = Math.imul(a ^ x, 0x01000193); b = (Math.imul(b, 33) + x) | 0 }
  return [a, b, bytes.length].map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('')
}

export const listBooks = async (): Promise<BookCard[]> => (await run<Stored[]>(['books'], 'readonly', (t) => t.objectStore('books').getAll())).sort((a, b) => b.added - a.added)
export const getBook = (id: number) => run<Stored | undefined>(['books'], 'readonly', (t) => t.objectStore('books').get(id))
export const getFile = (id: number) => run<Uint8Array | undefined>(['files'], 'readonly', (t) => t.objectStore('files').get(id))

/** Keeps an EPUB and returns its card. The same file is kept once. */
export async function addBook(bytes: Uint8Array, file: string): Promise<BookCard> {
  const book = new Epub(bytes)
  const hash = await digest(bytes)
  const had = (await listBooks()).find((b) => b.hash === hash)
  if (had) return had
  const cover = book.cover()
  const card: Omit<Stored, 'id'> = {
    title: book.meta('title')[0] ?? file.replace(/\.epub$/i, ''), author: book.meta('creator').join(' & '), lang: book.meta('language')[0]?.slice(0, 2).toLowerCase() ?? '',
    file, size: bytes.length, added: Date.now(), hash, cover: cover ? new Blob([book.files[cover] as BlobPart], { type: book.types.get(cover) }) : null,
  }
  const id = Number(await run(['books'], 'readwrite', (t) => t.objectStore('books').add(card)))
  try { await run(['files'], 'readwrite', (t) => t.objectStore('files').put(bytes, id)) } catch (e) { await removeBook(id); throw e }
  return { ...card, id }
}

export async function removeBook(id: number): Promise<void> {
  await run(['books', 'files', 'audio', 'old'], 'readwrite', (t) => { t.objectStore('old').delete(id); t.objectStore('books').delete(id); t.objectStore('audio').delete(IDBKeyRange.bound([id], [id, []])); return t.objectStore('files').delete(id) })
}

export const keepAudio = (book: number, chapter: number, voice: string, mp3: Uint8Array) => run(['audio'], 'readwrite', (t) => t.objectStore('audio').put(mp3, [book, chapter, voice]))
export const getAudio = (book: number, chapter: number, voice: string) => run<Uint8Array | undefined>(['audio'], 'readonly', (t) => t.objectStore('audio').get([book, chapter, voice]))

export const keepOld = (book: number, old: Old) => run(['old'], 'readwrite', (t) => t.objectStore('old').put(old, book))
export const getOld = (book: number) => run<Old | undefined>(['old'], 'readonly', (t) => t.objectStore('old').get(book))
/** A book ready to be read, with what is known of its old notation. */
export async function openBook(id: number): Promise<{ card: Stored; epub: Epub } | null> {
  const [card, bytes, old] = await Promise.all([getBook(id), getFile(id), getOld(id)])
  if (!card || !bytes) return null
  const epub = new Epub(bytes)
  epub.old = old?.pages ?? {}
  return { card, epub }
}
