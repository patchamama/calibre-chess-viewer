import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChooseBar } from '../src/shell/Choose'
import { FIRST, optionsFrom } from '../src/shell/useOptions'
import { t } from '../src/i18n'

describe('the look on a phone', () => {
  const html = renderToStaticMarkup(createElement(ChooseBar, { options: { ...FIRST, skin: 'lichess' }, onChange: vi.fn() }))
  it('is one button with the look that is on, closed at first', () => {
    const button = /<button[^>]*class="now"[^>]*>.*?<\/button>/.exec(html)![0]
    expect(button).toContain('aria-expanded="false"')
    expect(button).toContain(t.skins.lichess)
  })
  it('still holds every look, the light and the language', () => {
    expect(html.match(/role="radio"/g)).toHaveLength(6 + 3)
    expect(html).toContain('<select')
  })
})

describe('the place of the board', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('is another one under the text than beside it, and each is kept', () => {
    expect(FIRST.tall).toBeGreaterThan(FIRST.split)
    expect(optionsFrom(JSON.stringify({ split: 0.3, tall: 0.7 }))).toMatchObject({ split: 0.3, tall: 0.7 })
    expect(optionsFrom(JSON.stringify({ split: 0.3 }))).toMatchObject({ split: 0.3, tall: FIRST.tall })
    expect(optionsFrom(JSON.stringify({ tall: 9 })).tall).toBe(0.8)
  })
})
