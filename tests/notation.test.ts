import { describe, expect, it } from 'vitest'
import { notationCss, respell, spell } from '../src/chess/notation'
import { optionsFrom } from '../src/shell/useOptions'

describe('the letters of the pieces', () => {
  it('change in a line of moves, and nothing else does', () => {
    expect(spell('19.Rad1 Qxf3 20.Rxe7+ Nxe7 e8=Q O-O Kd7', 'es')).toBe('19.Tad1 Dxf3 20.Txe7+ Cxe7 e8=D O-O Rd7')
    expect(spell('Also: Bf5 +0.25, Nbd7', 'symbols')).toBe('Also: ♗f5 +0.25, ♘bd7')
    expect(spell('Nf3', 'asis')).toBe('Nf3')
  })
  it('change in the words of a book in any language, which stay as printed when asked', () => {
    expect(respell('19. ♖ad1!!', 'Rad1', 'es')).toBe('19. Tad1!!')
    expect(respell('19.Tad1', 'Rad1', 'symbols')).toBe('19.♖ad1')
    expect(respell('Cf3', 'Nf3', 'de')).toBe('Sf3')
    expect(respell('Крd7', 'Kd7', 'en')).toBe('Kd7')
    expect(respell('e8=D+', 'e8=Q+', 'en')).toBe('e8=Q+')
    expect(respell('O-O', 'O-O', 'es')).toBe('O-O')
    expect(respell('e4', 'e4', 'es')).toBe('e4')
    expect(respell('19.Tad1', 'Rad1', 'asis')).toBe('19.Tad1')
  })
})
describe('the style of the moves', () => {
  it('has variations in italic and the main line as printed at first', () => {
    const { lines, main, letters } = optionsFrom(null)
    expect([lines, main, letters]).toEqual(['italic', 'asis', 'asis'])
    expect(notationCss(lines, main)).toContain('font-style:italic')
    expect(notationCss('asis', 'asis')).toBe('')
    expect(notationCss('asis', 'boldmark')).toMatch(/700.*background/)
  })
})
