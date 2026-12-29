import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { Progress } from '../src/shell/Progress'
import type { Taking } from '../src/shell/download'

const book = { id: 'pg2000', title: 'Don Quijote', author: '', year: '', lang: 'es', cover: '' }
const shown = (more: Partial<Taking>) => renderToStaticMarkup(createElement(Progress, { taking: { book, come: 0, whole: 0, stopped: null, why: '', ...more }, onGoOn: vi.fn() }))

it('shows a bar while a book comes', () => {
  expect(shown({})).toContain('<progress')
  expect(shown({ stopped: 'waiting' })).toContain('<progress')
})
it('gives the way to take a book by hand, without a bar that moves for ever', () => {
  const html = shown({ stopped: 'failed', why: 'By hand', link: 'https://example.org/b.epub' })
  expect(html).not.toContain('<progress')
  expect(html).toContain('By hand')
  expect(html).toContain('href="https://example.org/b.epub"')
})
it('offers to go on with a download that was cut', () => {
  const html = shown({ stopped: 'failed', why: 'archive.org: 503', come: 5, whole: 9 })
  expect(html).not.toContain('<progress')
  expect(html.match(/<button/g)).toHaveLength(2)
})
