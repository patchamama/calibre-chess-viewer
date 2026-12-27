import { describe, expect, it } from 'vitest'
import { transformCss } from '../src/server/css'

// The cases of calibre's own tests (srv/tests/fast_css_transform.py).
const url = (u: string) => (u.endsWith('.png') ? `P${u}` : u)
const sheet = (css: string) => transformCss(css, { url })
const inline = (css: string) => transformCss(css, { url, declarations: true })

describe('the style of a book', () => {
  it.each([
    ['font-size: 16px', 'font-size: 1rem'], ['font-size: 12pt', 'font-size: 1rem'], ['font-size: small', 'font-size: 0.8rem'], ['FONT-SIZE:32PX', 'FONT-SIZE:2rem'],
    ['font: bold 16px/1.2 "10px Font", serif', 'font: bold 1rem/1.2 "10px Font", serif'], ['font-size: 1.2em', 'font-size: 1.2em'], ['width: 16px', 'width: 16px'], ['font: small-caps 1em x', 'font: small-caps 1em x'],
    ['-epub-writing-mode: vertical-rl', 'writing-mode: vertical-rl'], ['color: red;', 'color: red;'],
    ['page-break-before: always', 'break-before: always; -webkit-column-break-before: always'],
  ])('%s', (from, to) => expect(inline(from)).toBe(to))
  it('changes the addresses, also those of imports, and not those in comments', () => {
    expect(inline('background: url( "a.png" ) no-repeat')).toBe('background: url("Pa.png") no-repeat')
    expect(sheet('@import "x.png";a{b:url(y.png)}/* url(z.png) */')).toBe('@import "Px.png";a{b:url("Py.png")}/* url(z.png) */')
    expect(sheet('@font-face { font-family: X; src: url(a.png), url(b.png) }')).toBe('@font-face { font-family: X; src: url("Pa.png"), url("Pb.png") }')
  })
  it('does not take a selector for a declaration', () => {
    expect(sheet('a:hover{font-size:16px}@media print{b:hover{page-break-after:always}}')).toBe('a:hover{font-size:1rem}@media print{b:hover{break-after:always; -webkit-column-break-after:always}}')
    expect(sheet('p { content: "}"; font-size: 8px }')).toBe('p { content: "}"; font-size: 0.5rem }')
  })
  it('leaves data addresses whole', () => expect(inline('background:url(data:image/gif;base64,R0lG)')).toBe('background:url("data:image/gif;base64,R0lG")'))
})
