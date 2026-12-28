import { expect, it } from 'vitest'
import { epubInHash } from '../src/shell/App'
import { digest } from '../src/server/store'

it('opens by a link only an EPUB of this site', () => {
  const here = 'http://host/lector/index.html'
  expect(epubInHash('#epub=..%2Fbooks%2Fa%20b.epub', here)).toBe('http://host/books/a%20b.epub')
  for (const bad of ['', '#book=3', '#epub=', '#epub=https%3A%2F%2Fother%2Fa.epub', '#epub=..%2Fa.txt', '#epub=%E0%A4%A']) expect(epubInHash(bad, here)).toBeNull()
})

it('tells files apart also where the browser gives no SHA-256', async () => {
  const of = (text: string) => digest(new TextEncoder().encode(text), null as never)
  expect(await of('one book')).toMatch(/^[0-9a-f]{24}$/)
  expect(await of('one book')).toBe(await of('one book'))
  expect(await of('one book')).not.toBe(await of('two book'))
})
