import { DIAGRAM_MARK, type GameNode, type GameTree } from './shared'
import { childrenOf, START } from './tree'

/** The end of a game, that the PGN has in its own place. */
const RESULT = /^\W{0,4}(?:mate?\s*)?(1-0|0-1|1\/2-1\/2|½-½)\s*/i
const NAG: Record<string, string> = { '!': '$1', '?': '$2', '!!': '$3', '??': '$4', '!?': '$5', '?!': '$6' }
/** A text as a comment of PGN: no braces inside, and nothing when it has no words. */
const comment = (text: string) => {
  const t = text.replaceAll(DIAGRAM_MARK, ' ').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\s+/g, ' ')
    // The number of the next move and the brackets of the variations are written by the PGN itself.
    .replace(/[([\s]*(?<!\d)\d{1,3}\s*(?:\.{1,3}|…)?\s*[([]*\s*$/, '').replace(/^[\s,;:.)\]]+/, '').replace(/[\s([]+$/, '').replace(RESULT, '').replace(/^Diagram[ae]?m?\s*\d+\s*/i, '').trim()
  const open = (t.match(/\(/g) ?? []).length < (t.match(/\)/g) ?? []).length
  const out = open ? t.replace(/\)[\s;,.]*$/, '') : t
  return /\p{L}{2}/u.test(out) ? out : ''
}
const tag = (name: string, value: string) => `[${name} "${value.replace(/["\\]/g, "'").replace(/\s+/g, ' ')}"]`

export interface PgnHead { white?: string; black?: string; event?: string; site?: string; date?: string; name?: string; book?: string }

/** A game of a text as PGN: its moves, its variations and, as comments, what the text says after each one. */
export function pgnOf(tree: GameTree, text: string, head: PgnHead = {}, end = text.length): string {
  const placed = [...tree.nodes.values()].filter((n) => n.san && n.charStart !== undefined && n.charEnd !== undefined).sort((a, b) => a.charStart! - b.charStart!)
  const after = new Map<string, { nag: string; words: string }>()
  placed.forEach((n, i) => {
    const next = placed.slice(i + 1).find((m) => m.charStart! >= n.charEnd!)
    // After the last move, what is left of its paragraph.
    let to = next?.charStart ?? Math.min(end, text.indexOf('\n', n.charEnd) < 0 ? text.length : text.indexOf('\n', n.charEnd))
    if (to < n.charEnd!) to = n.charEnd!
    const rest = text.slice(n.charEnd, to)
    const sign = /[!?]{1,2}$/.exec(text.slice(n.charStart, n.charEnd).trim())?.[0] ?? /^\s*([!?]{1,2})(?![!?])/.exec(rest)?.[1] ?? ''
    after.set(n.id, { nag: NAG[sign] ?? '', words: comment(rest.replace(/^\s*[!?]+/, '')) })
  })
  const move = (n: GameNode, numbered: boolean) => {
    const { nag, words } = after.get(n.id) ?? { nag: '', words: '' }
    // The numbers of the position: those of the book have misprints.
    const [, turn, , , , next] = n.fen.split(' ')
    return { text: `${turn === 'b' ? `${next}. ` : numbered ? `${Number(next) - 1}... ` : ''}${n.san}${nag && ` ${nag}`}${words && ` {${words}}`}`, broken: !!words }
  }
  const line = (from: string | null, first: GameNode | null): string => {
    const out: string[] = []
    let numbered = true
    let options = first ? [first] : childrenOf(tree, from)
    while (options.length) {
      const [node, ...others] = options
      const said = move(node, numbered)
      out.push(said.text)
      for (const o of others) out.push(`(${line(null, o)})`)
      numbered = said.broken || others.length > 0
      options = childrenOf(tree, node.id)
    }
    return out.join(' ')
  }
  const close = tree.nodes.get(tree.mainline.at(-1) ?? '')?.charEnd ?? 0
  const all = text.slice(close, close + 40)
  const result = RESULT.exec(all)?.[1].replace('½-½', '1/2-1/2') ?? '*'
  const fen = tree.startFen && tree.startFen !== START ? tree.startFen : null
  return [
    tag('Event', head.event || head.name || '?'), tag('Site', head.site || '?'), tag('Date', head.date || '????.??.??'), tag('Round', '?'), tag('White', head.white || '?'), tag('Black', head.black || '?'), tag('Result', result),
    ...(head.book ? [tag('Source', head.book)] : []), ...(fen ? [tag('SetUp', '1'), tag('FEN', fen)] : []), '', `${line(null, null)} ${result}`.trim(), '',
  ].join('\n')
}
