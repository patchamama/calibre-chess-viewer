import { t } from '../i18n'
import { take } from './download'
import type { FreeBook } from './library'

/** The books of the reader's own account of GitHub, when it has this repository. A token says whose account it is. */
export const LIBRARY = 'chessreader-resources'
/** Where the token is kept in this browser. */
export const TOKEN = 'github'
/** The form of GitHub, filled in: all but the repository, which it does not let a link choose. */
export const TOKEN_PAGE = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'Calibre Chess Viewer', description: `Reads the books of ${LIBRARY}. Choose only that repository.`, expires_in: '365', contents: 'read' })}`
/** A token of GitHub in what was copied, or nothing. */
export const tokenIn = (text: string) => /\b(github_pat|gh[a-z])_\w{20,}/.exec(text)?.[0] ?? ''
const API = 'https://api.github.com'
const FOLDER = 'books/epub'

/** What the repository keeps of a book: one file, or the parts of one that is too large for GitHub. */
export interface Own { repo: string; files: { name: string; size: number }[]; /** The program around this page reads it; there is no token here. */ lent?: true }
/** The token is not good, or may not read this: to ask again would not help. */
export class Denied extends Error {}

const headers = (token: string, accept = 'application/vnd.github+json') => ({ Authorization: `Bearer ${token}`, Accept: accept })
async function ask<T>(token: string, path: string, signal: AbortSignal, accept?: string): Promise<T | null> {
  // What was refused or empty a moment ago is not taken from the browser's memory.
  const answer = await fetch(`${API}/${path}`, { signal, cache: 'no-cache', headers: headers(token, accept) })
  if (answer.status === 404) return null
  if (answer.status === 401 || answer.status === 403) throw new Denied(`GitHub: ${answer.status}`)
  if (!answer.ok) throw new Error(`GitHub: ${answer.status}`)
  return await answer.json() as T
}

/** Whose token it is, and the books of that account; null when it has no such library, or the token may not see it. */
export async function listMine(token: string, signal: AbortSignal): Promise<{ login: string; books: FreeBook[] | null }> {
  const user = await ask<{ login: string }>(token, 'user', signal)
  if (!user) throw new Error('GitHub: 404')
  const repo = `${user.login}/${LIBRARY}`
  const [files, told] = await Promise.all([
    ask<{ name: string; size: number }[]>(token, `repos/${repo}/contents/${FOLDER}`, signal),
    ask<NonNullable<Told>>(token, `repos/${repo}/contents/books/manifest.json`, signal, 'application/vnd.github.raw+json'),
  ])
  return { login: user.login, books: files && booksOf(repo, files, told) }
}
type Told = { id: string; title: string; author: string | null; lang: string }[] | null
function booksOf(repo: string, files: Own['files'], told: Told, lent?: true): FreeBook[] {
  const own = new Map<string, Own['files']>()
  for (const { name, size } of files) {
    const id = /^(.+)\.epub(\.\d+)?$/i.exec(name)?.[1]
    if (id) own.set(id, [...(own.get(id) ?? []), { name, size }])
  }
  const books = [...own].map(([id, parts]): FreeBook => {
    const b = told?.find((x) => x.id === id)
    const words = id.replace(/[-_]+/g, ' ')
    return { id: `own-${id}`, title: b?.title || words[0].toUpperCase() + words.slice(1), author: b?.author ?? '', year: '', lang: b?.lang ?? '', cover: '', mine: { repo, files: parts.sort((x, y) => (x.name < y.name ? -1 : 1)), ...(lent && { lent }) } }
  })
  return books.sort((x, y) => x.title.localeCompare(y.title))
}

interface Lent { /** With a book asked for by `lentBook`. */ name?: string; list?: { repo: string; files: { path: string; size: number }[] }; file?: ArrayBuffer; code?: number }
/** Asks the program that shows this page in a frame for a file, or a list, of the folder it lends. The key of the account stays there. */
function lent(path: string, list: boolean, signal: AbortSignal, patience = 0, app = 'library'): Promise<Lent> {
  return new Promise((resolve, reject) => {
    const { port1, port2 } = new MessageChannel()
    const timer = patience ? setTimeout(() => end(() => reject(new Error('nobody answers'))), patience) : 0
    const stop = () => end(() => reject(new DOMException('', 'AbortError')))
    const end = (then: () => void) => { clearTimeout(timer); signal.removeEventListener('abort', stop); port1.close(); then() }
    signal.addEventListener('abort', stop)
    port1.onmessage = (e: MessageEvent<Lent>) => end(() => {
      const { code } = e.data
      if (code === undefined) resolve(e.data)
      else reject([401, 403, 404].includes(code) ? new Denied(`GitHub: ${code}`) : new Error(`GitHub: ${code}`))
    })
    window.parent.postMessage({ app, path, list }, '*', [port2])
  })
}
/** `#lent`: the program around this page has a book open, and this page shows it. It is asked for; nothing is taken that comes unasked. */
export async function lentBook(patience = 120_000): Promise<{ bytes: Uint8Array; name: string }> {
  if (window.parent === window) throw new Error(t.noAnswer)
  const { file, name } = await lent('', false, new AbortController().signal, patience, 'book').catch(() => ({}) as Lent)
  if (!file) throw new Error(t.noAnswer)
  return { bytes: new Uint8Array(file), name: name || 'book' }
}
/** The books that the program around this page lends, or null when there is none. */
export async function listLent(signal: AbortSignal, patience = 20_000): Promise<{ login: string; books: FreeBook[] } | null> {
  if (window.parent === window) return null
  try {
    const { list } = await lent('epub', true, signal, patience)
    if (!list) return null
    const told = await lent('manifest.json', false, signal, patience).then((a) => JSON.parse(new TextDecoder().decode(a.file)) as Told, () => null)
    return { login: list.repo.split('/')[0], books: booksOf(list.repo, list.files.map((f) => ({ name: f.path, size: f.size })), told, true) }
  } catch { return null }
}

const NOT_KEPT = { read: async () => null, begin: async () => {}, add: async () => {}, empty: async () => {} }
/** The bytes of a book, always from the beginning: GitHub does not let a page ask for the rest of a file. */
export async function takeMine({ repo, files, lent: fromHost }: Own, progress: (come: number, whole: number) => void, signal: AbortSignal): Promise<Uint8Array> {
  const token = localStorage.getItem(TOKEN)
  if (!token && !fromHost) throw new Denied('GitHub: 401')
  const whole = files.reduce((n, f) => n + f.size, 0)
  const all = new Uint8Array(whole)
  let at = 0
  for (const f of files) {
    const part = fromHost ? new Uint8Array((await lent(`epub/${f.name}`, false, signal)).file!) : await take(`${API}/repos/${repo}/contents/${FOLDER}/${encodeURIComponent(f.name)}`, f.size, NOT_KEPT, [], (come) => progress(at + come, whole), signal, headers(token!, 'application/vnd.github.raw+json'))
    if (part.length !== f.size) throw new Error(`${f.name}: ${part.length} / ${f.size}`)
    all.set(part, at)
    at += part.length
    if (fromHost) progress(at, whole)
  }
  return all
}
