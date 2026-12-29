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
export interface Own { repo: string; files: { name: string; size: number }[] }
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
    ask<{ id: string; title: string; author: string | null; lang: string }[]>(token, `repos/${repo}/contents/books/manifest.json`, signal, 'application/vnd.github.raw+json'),
  ])
  if (!files) return { login: user.login, books: null }
  const own = new Map<string, Own['files']>()
  for (const { name, size } of files) {
    const id = /^(.+)\.epub(\.\d+)?$/i.exec(name)?.[1]
    if (id) own.set(id, [...(own.get(id) ?? []), { name, size }])
  }
  const books = [...own].map(([id, parts]): FreeBook => {
    const b = told?.find((x) => x.id === id)
    const words = id.replace(/[-_]+/g, ' ')
    return { id: `own-${id}`, title: b?.title || words[0].toUpperCase() + words.slice(1), author: b?.author ?? '', year: '', lang: b?.lang ?? '', cover: '', mine: { repo, files: parts.sort((x, y) => (x.name < y.name ? -1 : 1)) } }
  })
  return { login: user.login, books: books.sort((x, y) => x.title.localeCompare(y.title)) }
}

const NOT_KEPT = { read: async () => null, begin: async () => {}, add: async () => {}, empty: async () => {} }
/** The bytes of a book, always from the beginning: GitHub does not let a page ask for the rest of a file. */
export async function takeMine({ repo, files }: Own, progress: (come: number, whole: number) => void, signal: AbortSignal): Promise<Uint8Array> {
  const token = localStorage.getItem(TOKEN)
  if (!token) throw new Denied('GitHub: 401')
  const whole = files.reduce((n, f) => n + f.size, 0)
  const all = new Uint8Array(whole)
  let at = 0
  for (const f of files) {
    const part = await take(`${API}/repos/${repo}/contents/${FOLDER}/${encodeURIComponent(f.name)}`, f.size, NOT_KEPT, [], (come) => progress(at + come, whole), signal, headers(token, 'application/vnd.github.raw+json'))
    if (part.length !== f.size) throw new Error(`${f.name}: ${part.length} / ${f.size}`)
    all.set(part, at)
    at += part.length
  }
  return all
}
