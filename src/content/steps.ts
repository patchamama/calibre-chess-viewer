export interface Mark { key: string; seen: boolean }

/**
 * Where an arrow key goes among the moves marked in the text ("game:node") when the game does not say: from its
 * end (or start) to the next game of the text. When the last move is not on the screen, the first (or last) that is. -1: nowhere, so the key turns the page as always. Null: it stays there, since going to another game is only for who asks for it (`across`).
 */
export function stepTo(marks: Mark[], now: string | null, by: 1 | -1, across: boolean): number | null {
  const at = now === null ? -1 : marks.findIndex((m) => m.key === now && m.seen)
  if (at < 0) return by > 0 ? marks.findIndex((m) => m.seen) : marks.findLastIndex((m) => m.seen)
  if (!across) return null
  const game = now!.split(':')[0]
  for (let i = at + by; i >= 0 && i < marks.length; i += by) if (marks[i].key.split(':')[0] !== game) return i
  return -1
}
