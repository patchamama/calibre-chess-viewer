import { describe, expect, it } from 'vitest'
import { recognizeGames } from '../src/chess/shared'
import { captionOf, layout } from '../src/content/redraw'
import { stepFrom } from '../src/chess/tree'
import { stepTo } from '../src/content/steps'
import { quiet, QUIET } from '../src/shell/ahead'
import { optionsFrom } from '../src/shell/useOptions'
import { diagramLook, opinionOf, styleFrom } from '../src/shell/useDiagrams'

const words = { white: 'White to move', black: 'Black to move', maybe: 'supposed', also: 'Also' }
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const AFTER = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'

describe('a diagram drawn again', () => {
  it('keeps the picture as it was when nothing is added', () => {
    const box = { x: 0.1, y: 0.05, width: 0.8, height: 0.8 }
    expect(layout(200, 200, [box], { caption: false, bar: false })).toMatchObject({ width: 200, height: 200, boards: [{ x: 20, y: 10, width: 160, height: 160 }] })
  })
  it('makes room for the bar on the left and the words below, without covering the picture', () => {
    const p = layout(200, 200, [{ x: 0, y: 0, width: 1, height: 1 }], { caption: true, bar: true })
    expect(p.bars[0].x + p.bars[0].width).toBeLessThan(p.boards[0].x)
    expect(p.captions[0].y).toBeGreaterThanOrEqual(200)
    expect(p.captions[0].y + p.captions[0].height).toBeLessThanOrEqual(p.height)
  })
  it('puts the bar and the words of the second board next to it', () => {
    const p = layout(400, 180, [{ x: 0, y: 0, width: 0.45, height: 1 }, { x: 0.55, y: 0, width: 0.45, height: 1 }], { caption: true, bar: true })
    expect(p.bars[1].x).toBeGreaterThan(p.boards[0].x + p.boards[0].width)
    expect(p.bars[1].x + p.bars[1].width).toBeLessThan(p.boards[1].x)
    expect(p.captions[0].x + p.captions[0].width).toBeLessThan(p.captions[1].x)
  })
})

describe('the look of a diagram', () => {
  it('is that of the page at first, and has other squares only when they are chosen', () => {
    const o = { ...optionsFrom(null), skin: 'lichess' as const }
    expect(styleFrom('{"redraw":true,"light":"#ffffff","dark":"#112233"}').own).toBe(false)
    expect(diagramLook(styleFrom('{"light":"#ffffff","dark":"#112233"}'), o, 'dark')).toMatchObject({ dark: '#b58863', frame: 'round' })
    expect(diagramLook(styleFrom('{"own":true,"light":"#ffffff","dark":"#112233"}'), o, 'dark')).toMatchObject({ light: '#ffffff', dark: '#112233' })
    expect(diagramLook(styleFrom(null), { ...o, own: true, dark: '#445566' }, 'light').dark).toBe('#445566')
    expect(diagramLook(styleFrom(null), { ...o, skin: 'sketch' }, 'light').hatch).not.toBeNull()
  })
  it('leaves out the old frame when the picture is only a board', () => {
    const p = layout(200, 200, [{ x: 0.05, y: 0.05, width: 0.9, height: 0.9 }], { caption: false, bar: false })
    expect(p).toMatchObject({ alone: true, width: 184, height: 184 })
    expect(p.boards[0].x).toBeCloseTo(2)
  })
})

describe('the words under a diagram', () => {
  it('say who moves, the score for White, the best line and the other first moves', () => {
    const opinion = opinionOf(START, [{ idx: 1, depth: 14, scoreCp: 30, pv: ['e2e4', 'e7e5'] }, { idx: 2, depth: 14, scoreCp: 25, pv: ['d2d4'] }])
    expect(captionOf({ fen: START, sureTurn: true, numbered: true }, opinion, words)).toEqual({ turn: 'White to move', score: '+0.30', lines: ['1.e4 e5', 'Also: d4 +0.25'] })
  })
  it('turn the score of Black, and say when the side to move is only supposed', () => {
    const opinion = opinionOf(AFTER, [{ idx: 1, depth: 14, scoreCp: 30, pv: ['c7c5', 'g1f3'] }])
    expect(captionOf({ fen: AFTER, sureTurn: false, numbered: false }, opinion, words)).toEqual({ turn: 'Black to move (supposed)', score: '−0.30', lines: ['c5 Nf3'] })
    expect(opinion.share).toBeLessThan(0.5)
  })
  it('wait for the engine', () => expect(captionOf({ fen: START, sureTurn: true, numbered: false }, undefined, words)).toEqual({ turn: 'White to move', score: '', lines: [] }))
})

describe('the look of print', () => {
  it('is black ink on white in every skin and at night, with straight lines', () => {
    const o = optionsFrom(null)
    const looks = (['light', 'dark'] as const).flatMap((mode) => (['lichess', 'sketch'] as const).map((skin) => diagramLook(styleFrom('{"print":true,"own":true,"dark":"#112233"}'), { ...o, skin }, mode)))
    for (const look of looks) expect(look).toMatchObject({ light: '#ffffff', dark: '#ffffff', hatch: '#1a1a1a', ruled: true, frame: 'print' })
  })
})

describe('the work while nobody touches the book', () => {
  it('waits for some seconds without a touch, and stops when the book is closed', async () => {
    let now = 0
    let last = 0
    const waits: number[] = []
    const wait = async (ms: number) => { waits.push(ms); now += ms; if (waits.length === 1) last = now }
    await quiet(() => last, new AbortController().signal, () => now, wait)
    expect(waits).toEqual([QUIET, QUIET])
    const c = new AbortController()
    await expect(quiet(() => now, c.signal, () => now, async () => { c.abort() })).rejects.toThrow()
  })
})

describe('the style that was kept', () => {
  it('is on at first and forgets what is broken', () => {
    expect(styleFrom(null)).toMatchObject({ redraw: true, print: false, ahead: true })
    expect(styleFrom('{"redraw":false,"ahead":false}')).toMatchObject({ redraw: false, ahead: false })
    expect(styleFrom('{{').caption).toBe(true)
    expect(styleFrom('{"redraw":true,"light":"red","dark":"#112233","bar":false}')).toEqual({ ...styleFrom(null), redraw: true, dark: '#112233', bar: false })
  })
})

describe('the arrow keys in the text', () => {
  const text = '1.e4 e5 2.Nf3 d6 3.d4 Bg4\nThe solid move is 3...exd4 4.Nxd4 Nf6.\n4.dxe5 Bxf3 5.Qxf3 dxe5\n'
  const games = recognizeGames(text, { algorithm: 2 })
  const nodes = [...games[0].tree.nodes.values()].filter((n) => n.san && !n.invalid).sort((a, b) => a.charStart! - b.charStart!)
  const marks = (seen: (i: number) => boolean = () => true) => nodes.map((n, i) => ({ key: `0:${n.id}`, seen: seen(i) }))
  const go = (from: string | null, by: 1 | -1, list = marks()) => { const i = stepTo(list, from && list[nodes.findIndex((n) => n.san === from)].key, by, true)!; return i < 0 ? null : nodes[i].san }
  it('begin with the first move on the screen, or the last one going back', () => {
    expect(go(null, 1)).toBe('e4')
    expect(go(null, 1, marks((i) => i > 1))).toBe('Nf3')
    expect(go(null, -1)).toBe('dxe5')
  })
  const id = (san: string, k = 0) => nodes.filter((n) => n.san === san)[k].id
  const from = (at: string | null, by: 1 | -1) => { const s = stepFrom(games[0].tree, at, by); return s.to === 'ask' ? s.lines.map((n) => n.san) : s.to === 'move' ? nodes.find((n) => n.id === s.node)?.san ?? 'start' : null }
  it('ask when a variation leaves the line there, the same line first', () => {
    expect(from(id('d4'), 1)).toEqual(['Bg4', 'exd4'])
    expect(from(id('Bg4'), 1)).toBe('dxe5')
    expect(from(id('exd4'), 1)).toBe('Nxd4')
    expect(from(id('exd4'), -1)).toBe('d4')
  })
  it('go back from the end of a variation to the move it left from, and end with the game', () => {
    expect(from(id('Nf6'), 1)).toBe('d4')
    expect(from(id('dxe5', 1), 1)).toBeNull()
    expect(from(id('e4'), -1)).toBe('start')
    expect(from(null, -1)).toBeNull()
  })
  it('go from the end of a game to the next one of the text', () => {
    const two = [{ key: '0:a', seen: true }, { key: '0:b', seen: true }, { key: '1:c', seen: true }]
    expect(stepTo(two, '0:a', 1, true)).toBe(2)
    expect(stepTo(two, '1:c', -1, true)).toBe(1)
  })
  it('stay at the end of a game unless the reader wants to go on', () => {
    const two = [{ key: '0:a', seen: true }, { key: '1:c', seen: true }]
    expect(stepTo(two, '0:a', 1, false)).toBeNull()
    expect(stepTo(two, null, 1, false)).toBe(0)
    expect(optionsFrom(null).across).toBe(false)
  })
  it('leave the key to the page when there is nothing more, or no move on the screen', () => {
    expect(go('e4', -1)).toBeNull()
    expect(go(null, 1, marks(() => false))).toBeNull()
  })
  it('start again from the screen when the last move is not on it', () => expect(go('e4', 1, marks((i) => i > 1))).toBe('Nf3'))
})

describe('a position written with a picture', () => {
  it('is whole when nobody can castle', async () => {
    const { FEN } = await import('../src/content/look')
    expect(FEN.exec('1r2k1r1/pbppnp1p/1bn2P2/7q/Q7/B1PB1N2/P4PPP/R3R1K1 w - - 0 19')![0]).toMatch(/ w - - 0 19$/)
  })
})
