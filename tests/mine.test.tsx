import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Denied, listLent, listMine, takeMine, TOKEN, TOKEN_PAGE, tokenIn } from '../src/shell/ownLibrary'
import { downloads } from '../src/shell/download'
import { Mine } from '../src/shell/Mine'

const asked: { url: string; headers: Record<string, string> }[] = []
let answers: Record<string, () => Response> = {}
const API = 'https://api.github.com'
const json = (v: unknown) => () => new Response(JSON.stringify(v))
const FOLDER = `${API}/repos/ann/chessreader-resources/contents/books/epub`
const MANIFEST = `${API}/repos/ann/chessreader-resources/contents/books/manifest.json`
const file = (name: string, size: number) => ({ name, size, type: 'file' })
beforeEach(() => {
  asked.length = 0
  localStorage.setItem(TOKEN, 'secret')
  answers = {
    [`${API}/user`]: json({ login: 'ann' }),
    [FOLDER]: json([file('one.epub', 3), file('big.epub.001', 2), file('big.epub.002', 1), file('big.epub.parts.json', 40), file('unlisted-book.epub', 5), file('notes.md', 9)]),
    [MANIFEST]: json([{ id: 'one', title: 'One', author: 'Ann', lang: 'en' }, { id: 'big', title: 'Big', author: null, lang: 'es' }, { id: 'gone', title: 'Gone', author: null, lang: 'es' }]),
  }
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => { asked.push({ url, headers: (init?.headers ?? {}) as Record<string, string> }); return answers[url]?.() ?? new Response('', { status: 404 }) }))
})
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })
const none = new AbortController().signal

it('lists the books of the account that the token belongs to, with those that the list forgets', async () => {
  const found = await listMine('secret', none)
  expect(found!.login).toBe('ann')
  expect(found.books!.map((b) => b.title)).toEqual(['Big', 'One', 'Unlisted book'])
  expect(found.books![0].mine).toEqual({ repo: 'ann/chessreader-resources', files: [{ name: 'big.epub.001', size: 2 }, { name: 'big.epub.002', size: 1 }] })
  // The token is never written with a book, which is kept in the browser's store.
  expect(JSON.stringify(found)).not.toContain('secret')
})
it('tells an account without the library from a token that is not good', async () => {
  delete answers[FOLDER]
  expect(await listMine('secret', none)).toEqual({ login: 'ann', books: null })
  answers[`${API}/user`] = () => new Response('', { status: 401 })
  await expect(listMine('secret', none)).rejects.toBeInstanceOf(Denied)
})
it('joins the parts of a large book in their order, and gives the token only to GitHub', async () => {
  answers[`${FOLDER}/big.epub.001`] = () => new Response(new Uint8Array([1, 2]))
  answers[`${FOLDER}/big.epub.002`] = () => new Response(new Uint8Array([3]))
  const big = (await listMine('secret', none)).books![0]
  const come: number[] = []
  expect([...await takeMine(big.mine!, (c, whole) => { expect(whole).toBe(3); come.push(c) }, none)]).toEqual([1, 2, 3])
  expect(come.at(-1)).toBe(3)
  expect(asked.every((a) => new URL(a.url).host === 'api.github.com' && a.headers.Authorization === 'Bearer secret')).toBe(true)
  // GitHub refuses this header from a page.
  expect(asked.some((a) => 'Range' in a.headers)).toBe(false)
})
it('takes a book of the account to the shelf, and gives up at once when it may not', async () => {
  const keep = { read: async () => null, begin: async () => {}, add: async () => {}, empty: async () => {} }
  const wait = vi.fn(async () => {})
  const job = downloads(keep, wait)
  const one = (await listMine('secret', none)).books![1]
  answers[`${FOLDER}/one.epub`] = () => new Response(new Uint8Array([7, 8, 9]))
  const done = vi.fn(async () => {})
  await job.start(one, done)
  expect(done).toHaveBeenCalledWith(new Uint8Array([7, 8, 9]), 'One.epub')
  answers[`${FOLDER}/one.epub`] = () => new Response('', { status: 401 })
  await job.start(one, done)
  expect(job.now()?.stopped).toBe('failed')
  expect(wait).not.toHaveBeenCalled()
})
it('reads the books that the app around the page lends, without any token', async () => {
  localStorage.clear()
  const wanted: string[] = []
  const files: Record<string, number[]> = { 'epub/one.epub': [7, 8, 9], 'manifest.json': [...new TextEncoder().encode('[{"id":"one","title":"One","author":"Ann","lang":"en"}]')] }
  const parent = { postMessage: (q: { app: string; path: string; list: boolean }, _: string, [port]: MessagePort[]) => {
    wanted.push(`${q.app} ${q.path}`)
    port.postMessage(q.list ? { list: { repo: 'ann/chessreader-resources', files: [{ path: 'one.epub', size: 3 }] } } : files[q.path] ? { file: new Uint8Array(files[q.path]).buffer } : { code: 404 })
  } }
  expect(await listLent(none)).toBeNull()
  vi.stubGlobal('parent', parent)
  const found = (await listLent(none))!
  expect([found.login, found.books[0].title, found.books[0].author]).toEqual(['ann', 'One', 'Ann'])
  const come: number[] = []
  expect([...await takeMine(found.books[0].mine!, (c) => come.push(c), none)]).toEqual([7, 8, 9])
  expect(come).toEqual([3])
  delete files['epub/one.epub']
  await expect(takeMine(found.books[0].mine!, () => {}, none)).rejects.toBeInstanceOf(Denied)
  expect(wanted[0]).toBe('library epub')
  expect(fetch).not.toHaveBeenCalled()
  // A page that shows the viewer and knows nothing of this.
  vi.stubGlobal('parent', { postMessage: () => {} })
  expect(await listLent(none, 20)).toBeNull()
})
it('opens the form of GitHub filled in, to read only, and knows a token in what was copied', () => {
  const page = new URL(TOKEN_PAGE)
  expect(page.origin + page.pathname).toBe('https://github.com/settings/personal-access-tokens/new')
  expect(page.searchParams.get('contents')).toBe('read')
  expect(page.searchParams.get('name')!.length).toBeLessThanOrEqual(40)
  expect([...page.searchParams.values()]).not.toContain('write')
  expect(tokenIn(` github_pat_${'a1B_'.repeat(8)}\n`)).toBe(`github_pat_${'a1B_'.repeat(8)}`)
  expect(tokenIn('1.e4 e5 2.Nf3')).toBe('')
})
it('shows no list, only the way in, to who has not given a token', () => {
  localStorage.clear()
  const html = renderToStaticMarkup(createElement(Mine, { onBook: vi.fn(), onGoOn: vi.fn() }))
  expect(html).toContain('type="password"')
  expect(html).toContain('href="https://github.com/settings/personal-access-tokens/new')
  expect(html).not.toContain('class="cards"')
  expect(fetch).not.toHaveBeenCalled()
})
