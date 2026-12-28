import { describe, expect, it } from 'vitest'
import { recognizeGames } from '../src/chess/shared'
import { captionOf, layout } from '../src/content/redraw'
import { stepFrom } from '../src/chess/tree'
import { stepTo } from '../src/content/steps'
import { opinionOf, styleFrom } from '../src/shell/useDiagrams'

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

describe('the words under a diagram', () => {
  it('say who moves, the score for White, the best line and the other first moves', () => {
    const opinion = opinionOf(START, [{ idx: 1, depth: 14, scoreCp: 30, pv: ['e2e4', 'e7e5'] }, { idx: 2, depth: 14, scoreCp: 25, pv: ['d2d4'] }])
    expect(captionOf({ fen: START, sureTurn: true, numbered: true }, opinion, words)).toEqual(['White to move. +0.30', '1.e4 e5', 'Also: d4 +0.25'])
  })
  it('turn the score of Black, and say when the side to move is only supposed', () => {
    const opinion = opinionOf(AFTER, [{ idx: 1, depth: 14, scoreCp: 30, pv: ['c7c5', 'g1f3'] }])
    expect(captionOf({ fen: AFTER, sureTurn: false, numbered: false }, opinion, words)).toEqual(['Black to move (supposed). −0.30', 'c5 Nf3'])
    expect(opinion.share).toBeLessThan(0.5)
  })
  it('wait for the engine', () => expect(captionOf({ fen: START, sureTurn: true, numbered: false }, undefined, words)).toEqual(['White to move. Stockfish…']))
})

describe('the style that was kept', () => {
  it('is off at first and forgets what is broken', () => {
    expect(styleFrom(null).redraw).toBe(false)
    expect(styleFrom('{{').caption).toBe(true)
    expect(styleFrom('{"redraw":true,"light":"red","dark":"#112233","bar":false}')).toEqual({ ...styleFrom(null), redraw: true, dark: '#112233', bar: false })
  })
})

describe('the arrow keys in the text', () => {
  const text = '1.e4 e5 2.Nf3 d6 3.d4 Bg4\nThe solid move is 3...exd4 4.Nxd4 Nf6.\n4.dxe5 Bxf3 5.Qxf3 dxe5\n'
  const games = recognizeGames(text, { algorithm: 2 })
  const nodes = [...games[0].tree.nodes.values()].filter((n) => n.san && !n.invalid).sort((a, b) => a.charStart! - b.charStart!)
  const marks = (seen: (i: number) => boolean = () => true) => nodes.map((n, i) => ({ key: `0:${n.id}`, seen: seen(i) }))
  const go = (from: string | null, by: 1 | -1, list = marks()) => { const i = stepTo(list, from && list[nodes.findIndex((n) => n.san === from)].key, by); return i < 0 ? null : nodes[i].san }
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
    expect(stepTo(two, '0:a', 1)).toBe(2)
    expect(stepTo(two, '1:c', -1)).toBe(1)
  })
  it('leave the key to the page when there is nothing more, or no move on the screen', () => {
    expect(go('e4', -1)).toBeNull()
    expect(go(null, 1, marks(() => false))).toBeNull()
  })
  it('start again from the screen when the last move is not on it', () => expect(go('e4', 1, marks((i) => i > 1))).toBe('Nf3'))
})
