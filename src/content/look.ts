import { Chess } from 'chess.js'
import { squaresOf } from '../chess/fen'
import type { FromText } from '../chess/protocol'
import { engineSafeFen } from '../chess/safeFen'
import type { RecognizedGame } from '../chess/shared'
import { fenAt } from '../chess/tree'
import type { Box } from './findBoards'
import { fenOfDiagram, findNode, turnIn } from './position'
import { placementOf, readPicture, seenFromBlack } from './readPieces'
import type { Known } from './redraw'

export const FEN = /(?:[pnbrqkPNBRQK1-8]{1,8}\/){7}[pnbrqkPNBRQK1-8]{1,8}(?: [wb](?: (?:-|K?Q?k?q?)(?: (?:[a-h][36]|-)(?: \d+ \d+)?)?)?)?/

/** A diagram of a picture: what it says, once it has been looked at, and the picture that it is in the book. */
export type Seen = Omit<Extract<FromText, { chessViewer: 'diagram' }>, 'chessViewer'> & { sure: boolean; sureTurn: boolean }

/** What a board of a picture shows. `at` is its place in `text`, where `games` were found. */
export function look(image: HTMLImageElement, at: number, box: Box, text: string, games: RecognizedGame[]): Seen {
  const said = [image.dataset.fen, image.alt, image.title].map((t) => FEN.exec(t ?? '')?.[0]).find(Boolean) ?? null
  const reading = readPicture(image, box)
  const turned = !!reading && seenFromBlack(reading.squares)
  const squares = reading && squaresOf(placementOf(reading.squares))
  const canvas = document.createElement('canvas')
  const { naturalWidth: w, naturalHeight: h } = image
  canvas.width = Math.round(w * box.width)
  canvas.height = Math.round(h * box.height)
  canvas.getContext('2d')!.drawImage(image, -w * box.x, -h * box.y, w, h)
  const picture = canvas.toDataURL('image/png')
  if (said) return { fen: said, source: 'text', turned, picture, game: -1, node: null, sure: true, sureTurn: / [wb]/.test(said) }
  // A square or two can be badly printed or badly read: the game says what they are.
  const place = squares && (findNode(games, squares, at) ?? findNode(games, squares, at, reading.sure > 0.9 ? 1 : 2))
  if (place) return { fen: null, source: 'game', turned, picture, ...place, sure: true, sureTurn: true }
  const turn = turnIn(text.slice(0, at), text.slice(at))
  const kings = squares && squares.filter((s) => s === 'K').length === 1 && squares.filter((s) => s === 'k').length === 1
  return { fen: squares && fenOfDiagram(squares, turn), source: 'picture', turned, picture, game: -1, node: null, sure: !!kings && reading.sure > 0.9, sureTurn: turn !== null }
}
const playable = (fen: string) => engineSafeFen(fen) && new Chess(fen).moves().length > 0

/** The board to draw, or null when it was not read for sure: a wrong board is worse than an old one. */
export function knownOf(box: Box, s: Seen, games: RecognizedGame[]): Known | null {
  const said = s.source === 'game' ? fenAt(games[s.game].tree, s.node) : s.fen
  if (!s.sure || !said) return null
  const fen = / /.test(said) ? said : `${said} w - - 0 1`
  return { box, fen, turned: s.turned, sureTurn: s.sureTurn, told: s.source === 'text', numbered: s.source === 'game', legal: playable(fen) }
}
