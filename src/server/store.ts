import type { Old } from '../book/oldNotation'
import type { Opinion } from '../chess/protocol'
import type { Reading } from '../content/redraw'
import { ENDING, toEpub } from '../convert/toEpub'
import { Epub } from './epub'

/** The books the reader has opened, kept in the browser (IndexedDB). Nothing is sent anywhere. */
export interface BookCard { id: number; title: string; author: string; lang: string; file: string; size: number; added: number; hash: string }
interface Stored extends BookCard { cover: Blob | null }

const NAME = 'calibre-chess-viewer'
let opening: Promise<IDBDatabase> | null = null
const db = () => (opening ??= new Promise((resolve, reject) => {
  const r = indexedDB.open(NAME, 4)
  r.onupgradeneeded = () => { 
    const had = r.result.objectStoreNames
    if (!had.contains('books')) r.result.createObjectStore('books', { keyPath: 'id', autoIncrement: true })
    if (!had.contains('files')) r.result.createObjectStore('files')
    // The chapters recorded: [book, chapter, voice].
    // What the moves of a book in the old notation are in the modern one.
    if (!had.contains('old')) r.result.createObjectStore('old')
    if (!had.contains('audio')) r.result.createObjectStore('audio')
    // The positions of the diagrams of a book, and what the engine says of a position of any book.
    if (!had.contains('boards')) r.result.createObjectStore('boards')
    if (!had.contains('opinions')) r.result.createObjectStore('opinions')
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

/** Keeps a book, as an EPUB, and returns its card. The same file is kept once. */
export async function addBook(bytes: Uint8Array, file: string): Promise<BookCard> {
  const hash = await digest(bytes)
  const had = (await listBooks()).find((b) => b.hash === hash)
  if (had) return had
  bytes = await toEpub(bytes, file)
  const book = new Epub(bytes)
  const cover = book.cover()
  const card: Omit<Stored, 'id'> = {
    title: book.meta('title')[0] ?? file.replace(ENDING, ''), author: book.meta('creator').join(' & '), lang: book.meta('language')[0]?.slice(0, 2).toLowerCase() ?? '',
    file, size: bytes.length, added: Date.now(), hash, cover: cover ? new Blob([book.files[cover] as BlobPart], { type: book.types.get(cover) }) : null,
  }
  const id = Number(await run(['books'], 'readwrite', (t) => t.objectStore('books').add(card)))
  try { await run(['files'], 'readwrite', (t) => t.objectStore('files').put(bytes, id)) } catch (e) { await removeBook(id); throw e }
  return { ...card, id }
}

export async function removeBook(id: number): Promise<void> {
  await run(['books', 'files', 'audio', 'old', 'boards'], 'readwrite', (t) => { t.objectStore('old').delete(id); t.objectStore('boards').delete(id); t.objectStore('books').delete(id); t.objectStore('audio').delete(IDBKeyRange.bound([id], [id, []])); return t.objectStore('files').delete(id) })
}

export const keepAudio = (book: number, chapter: number, voice: string, mp3: Uint8Array) => run(['audio'], 'readwrite', (t) => t.objectStore('audio').put(mp3, [book, chapter, voice]))
export const getAudio = (book: number, chapter: number, voice: string) => run<Uint8Array | undefined>(['audio'], 'readonly', (t) => t.objectStore('audio').get([book, chapter, voice]))

export const keepOld = (book: number, old: Old) => run(['old', 'boards'], 'readwrite', (t) => { t.objectStore('boards').delete(book); return t.objectStore('old').put(old, book) })
export const getOld = (book: number) => run<Old | undefined>(['old'], 'readonly', (t) => t.objectStore('old').get(book))
/** Another number when the diagrams are read better, so that the old readings are forgotten. */
const READER = 1
/** The readings of the pictures of each page, in their order. */
export type Boards = Record<string, (Reading | null)[]>
export const keepBoards = (book: number, pages: Boards) => run(['boards'], 'readwrite', (t) => t.objectStore('boards').put({ reader: READER, pages }, book))
export async function getBoards(book: number): Promise<Boards> {
  const kept = await run<{ reader: number; pages: Boards } | undefined>(['boards'], 'readonly', (t) => t.objectStore('boards').get(book)).catch(() => undefined)
  return kept?.reader === READER ? kept.pages : {}
}
/** How deep the engine looks at a diagram. */
export const DEPTH = 14
export const keepOpinion = (opinion: Opinion) => run(['opinions'], 'readwrite', (t) => t.objectStore('opinions').put({ depth: DEPTH, opinion }, opinion.fen))
export async function getOpinion(fen: string): Promise<Opinion | undefined> {
  const kept = await run<{ depth: number; opinion: Opinion } | undefined>(['opinions'], 'readonly', (t) => t.objectStore('opinions').get(fen))
  return kept && kept.depth >= DEPTH ? kept.opinion : undefined
}
/** A book ready to be read, with what is known of its old notation. */
export async function openBook(id: number): Promise<{ card: Stored; epub: Epub } | null> {
  const [card, bytes, old] = await Promise.all([getBook(id), getFile(id), getOld(id)])
  if (!card || !bytes) return null
  const epub = new Epub(bytes)
  epub.old = old?.pages ?? {}
  return { card, epub }
}
