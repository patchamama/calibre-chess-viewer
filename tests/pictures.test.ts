import { describe, expect, it } from 'vitest'
import { fills, signAt, worthSeeing } from '../src/content/pictures'
import { optionsFrom } from '../src/shell/useOptions'

const page = { width: 800, height: 900 }

describe('the pictures of the page', () => {
  it('are made smaller only when they fill it', () => {
    expect(fills({ width: 500, height: 880 }, page)).toBe(true)
    expect(fills({ width: 780, height: 500 }, page)).toBe(true)
    expect(fills({ width: 780, height: 200 }, page)).toBe(false)
    expect(fills({ width: 300, height: 300 }, page)).toBe(false)
    expect(optionsFrom(null).halve).toBe(true)
    expect(optionsFrom('{"halve":false}').halve).toBe(false)
  })
  it('have a sign on their corner, and diagrams beside it', () => {
    const r = { left: 100, top: 50, right: 400, bottom: 350 }
    expect(signAt(r, page, false)).toEqual({ left: 365, top: 55 })
    expect(signAt(r, page, true)).toEqual({ left: 405, top: 50 })
    expect(signAt({ ...r, right: 790 }, page, true)).toEqual({ left: 755, top: 55 })
    // The top of it is above the screen.
    expect(signAt({ ...r, top: -80 }, page, false)).toEqual({ left: 365, top: 4 })
    expect(signAt({ left: 900, top: 50, right: 1200, bottom: 350 }, page, false)).toBe(null)
  })
  it('that are signs of the text have none', () => {
    expect(worthSeeing({ width: 16, height: 16 })).toBe(false)
    expect(worthSeeing({ width: 200, height: 150 })).toBe(true)
  })
})
