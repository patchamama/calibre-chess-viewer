import { expect, it } from 'vitest'
import { titleOf } from '../src/shell/title'

it('puts how much has come first, then the book', () => {
  expect(titleOf('Chess Fundamentals', 0.427)).toBe(`42% · Chess Fundamentals · ${titleOf('')}`)
  expect(titleOf('Chess Fundamentals')).toBe(`Chess Fundamentals · ${titleOf('')}`)
  expect(titleOf('A', 1.2)).toMatch(/^100% · A/)
})
