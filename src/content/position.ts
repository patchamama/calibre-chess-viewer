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

const PLAYERS = /^[^.!?]*?\p{Lu}[\p{L}.'’]+[^.!?]*?\s(?:[-–—]|vs?\.?|contra|gegen|against)\s*[^.!?\d]*?\p{Lu}\p{L}+/u
/** "Blancas: Anderssen / Negras: Dufresne / Berlín, 1852", each in its line, near the game. */
export function playersIn(before: string): { white: string; black: string; place?: string; year?: string } | null {
  const lines = before.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(-14)
  const side = (l: string | undefined, name: string) => new RegExp(`^(?:${name})\\s*:\\s*(\\p{Lu}[^:]{1,50}?)\\.?$`, 'iu').exec(l ?? '')?.[1]
  for (let i = lines.length - 2; i >= 0; i--) {
    const white = side(lines[i], 'Blancas|White|Weiß|Weiss')
    const black = side(lines[i + 1], 'Negras|Black|Schwarz')
    if (!white || !black) continue
    const [, place, year] = /^(\p{Lu}[^,\d]{1,50}),?\s+(1[5-9]\d\d|20\d\d)\.?$/u.exec(lines[i + 2] ?? '') ?? []
    return { white, black, place, year }
  }
  return null
}

/** What a game is called: the line with its players just before it, else a short line that may be its title. */
export function nameOf(before: string): string {
  const pair = playersIn(before)
  if (pair) return `${pair.white} – ${pair.black}${pair.year ? `, ${pair.year}` : ''}`
  const lines = before.split('\n').map((l) => l.replace(/[♔♕♖♗♘♙♚♛♜♝♞♟]/gu, '').replace(/\s+/g, ' ').trim()).filter((l) => /\p{L}/u.test(l)).slice(-4)
  const short = (l: string) => l.length <= 90
  const players = lines.findLast((l) => short(l) && PLAYERS.test(l) && !/[a-h][1-8]/.test(l))
  const last = lines.at(-1) ?? ''
  return players ?? (short(last) && !/[.:;,]$|[a-h][1-8]/.test(last) ? last : '')
}
