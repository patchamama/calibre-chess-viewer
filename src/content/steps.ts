import type { RecognizedGame } from '../chess/shared'
import { nextOf, previousOf } from '../chess/tree'

export interface Mark { key: string; seen: boolean }

/**
 * Where an arrow key goes among the moves marked in the text, in the order of the text ("game:node"): the move
 * after (or before) in its line, and where the line ends, the one next to it in the text. When the last move
 * is not on the screen, the first (or last) that is. -1: nowhere, so the key turns the page as always.
 */
export function stepTo(marks: Mark[], now: string | null, by: 1 | -1, games: Pick<RecognizedGame, 'tree'>[]): number {
  const at = now === null ? -1 : marks.findIndex((m) => m.key === now && m.seen)
  if (at < 0) return by > 0 ? marks.findIndex((m) => m.seen) : marks.findLastIndex((m) => m.seen)
  const [game, node] = [Number(now!.split(':')[0]), now!.slice(now!.indexOf(':') + 1)]
  const tree = games[game]?.tree
  const next = tree && (by > 0 ? nextOf(tree, node) : previousOf(tree, node))
  const there = next ? marks.findIndex((m) => m.key === `${game}:${next}`) : -1
  if (there >= 0) return there
  for (let i = at + by; i >= 0 && i < marks.length; i += by) if (marks[i].key !== now) return i
  return -1
}
