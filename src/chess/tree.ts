import type { GameNode, GameTree } from './shared'

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** The moves written after a node (null: at the start), the one that goes on with its line first. */
export function childrenOf(tree: GameTree, id: string | null): GameNode[] {
  const isRoot = (p: string | null) => p === null || !tree.nodes.has(p) || !tree.nodes.get(p)!.san
  const list = [...tree.nodes.values()].filter((n) => n.san && n.fen && !n.invalid && (id === null ? isRoot(n.parentId) : n.parentId === id))
  const starts = new Set([...tree.variations.values()].flat().map((line) => line[0]))
  const main = new Set(tree.mainline)
  const rank = (n: GameNode) => (main.has(n.id) ? 0 : starts.has(n.id) ? 2 : 1)
  return list.sort((a, b) => rank(a) - rank(b))
}

export const fenAt = (tree: GameTree, id: string | null) => (id && tree.nodes.get(id)?.fen) || tree.startFen || START
export const nextOf = (tree: GameTree, id: string | null) => childrenOf(tree, id)[0]?.id ?? null
export function previousOf(tree: GameTree, id: string | null): string | null {
  const parent = id ? tree.nodes.get(id)?.parentId ?? null : null
  return parent && tree.nodes.get(parent)?.san ? parent : null
}

export type Step = { to: 'move'; node: string | null } | { to: 'ask'; lines: GameNode[] } | { to: 'end' }
/**
 * Where the next move goes: on with the line, or to a question when others leave it there. The end of a
 * variation goes back to the move that it left from, where the question comes again. 'end': the end of the game.
 */
export function stepFrom(tree: GameTree, id: string | null, by: 1 | -1): Step {
  if (by < 0) return id ? { to: 'move', node: previousOf(tree, id) } : { to: 'end' }
  const lines = childrenOf(tree, id)
  if (lines.length) return lines.length > 1 ? { to: 'ask', lines } : { to: 'move', node: lines[0].id }
  for (let at = id; at; at = previousOf(tree, at)) {
    const from = previousOf(tree, at)
    if (childrenOf(tree, from)[0]?.id !== at) return { to: 'move', node: from }
  }
  return { to: 'end' }
}

/** "12." or "12…" before a move, when it is needed. */
export const numberOf = (n: Pick<GameNode, 'moveNumber' | 'color'>, first: boolean) => (n.color === 'white' ? `${n.moveNumber}.` : first ? `${n.moveNumber}…` : '')

export type Item = { kind: 'move'; node: GameNode; number: string } | { kind: 'line'; items: Item[] }

/** The game as a list to print: moves, and the variations that leave the line where they do. */
export function listOf(tree: GameTree, from: string | null = null, first: GameNode | null = null): Item[] {
  const items: Item[] = []
  let node = first ?? childrenOf(tree, from)[0]
  let others = first ? [] : childrenOf(tree, from).slice(1)
  let numbered = true
  while (node) {
    items.push({ kind: 'move', node, number: numberOf(node, numbered) })
    numbered = others.length > 0
    for (const o of others) items.push({ kind: 'line', items: listOf(tree, from, o) })
    const next = childrenOf(tree, node.id)
    node = next[0]
    others = next.slice(1)
  }
  return items
}
