import type { RecognizedGame } from '../chess/shared'
import { engineSafeFen } from '../chess/safeFen'
import { squaresOf, fenOf } from '../chess/fen'
import { placementOf } from './readPieces'

/** The move of the games of the page after which the board is as in the diagram: the nearest to it in the text. */
export function findNode(games: RecognizedGame[], squares: string[], at: number, allowed = 0): { game: number; node: string | null } | null {
  let best: { game: number; node: string | null; wrong: number; far: number } | null = null
  const consider = (game: number, node: string | null, fen: string, place: number) => {
    const other = squaresOf(fen)
    let wrong = 0
    for (let i = 0; i < 64 && wrong <= allowed; i++) if (other[i] !== squares[i]) wrong++
    if (wrong > allowed) return
    // A diagram comes after its move more often than before it.
    const far = place <= at ? at - place : (place - at) * 2
    if (!best || wrong < best.wrong || (wrong === best.wrong && far < best.far)) best = { game, node, wrong, far }
  }
  games.forEach(({ tree, charStart }, g) => {
    if (tree.startFen) consider(g, null, tree.startFen, charStart)
    for (const n of tree.nodes.values()) if (n.fen && n.san && !n.invalid) consider(g, n.id, n.fen, n.charEnd ?? charStart)
  })
  return best && { game: (best as { game: number }).game, node: (best as { node: string | null }).node }
}

const WHITE = /(?:juegan|mueven|salen)(?: las)? blancas|(?:turno|juego) (?:de|del) (?:las )?blanc[ao]s?|white (?:to|moves|plays|wins)|wei(?:ß|ss) (?:am zug|zieht)|(?:trait aux|les) blancs jouent|blancas (?:juegan|ganan|dan)/i
const BLACK = /(?:juegan|mueven|salen)(?: las)? negras|(?:turno|juego) (?:de|del) (?:las )?negr[ao]s?|black (?:to|moves|plays|wins)|schwarz (?:am zug|zieht)|(?:trait aux|les) noirs jouent|negras (?:juegan|ganan|dan)/i

/** Who is to move in a diagram, from what is printed next to it: first under it, then over it. */
export function turnIn(before: string, after: string): 'w' | 'b' | null {
  for (const text of [after.slice(0, 160), before.slice(-160)]) {
    const [w, b] = [text.search(WHITE), text.search(BLACK)]
    if (w >= 0 || b >= 0) return b < 0 || (w >= 0 && w < b) ? 'w' : 'b'
  }
  return null
}

/** The position that a diagram shows, with the side to move that is written or, if not, one that is possible. */
export function fenOfDiagram(squares: string[], turn: 'w' | 'b' | null): string {
  const list = squaresOf(placementOf(squares))
  const [first, second] = turn === 'b' ? (['b', 'w'] as const) : (['w', 'b'] as const)
  return engineSafeFen(fenOf(list, first)) || !engineSafeFen(fenOf(list, second)) ? fenOf(list, first) : fenOf(list, second)
}
