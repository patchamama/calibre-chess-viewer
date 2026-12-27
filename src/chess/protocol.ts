import type { RecognizedGame } from './shared'

/** What the frame of the text and the board tell each other (window messages; the page of calibre between them passes them on). */
export type FromText =
  | { chessViewer: 'games'; page: string; games: RecognizedGame[]; labels: string[] }
  | { chessViewer: 'open'; game: number; node: string | null }
  | { chessViewer: 'square'; square: string; piece: string; game: number }
  /** `source`: the text of the picture gives the position, or it is that of the game there, or it was read from the picture. */
  | { chessViewer: 'diagram'; fen: string | null; source: 'text' | 'game' | 'picture'; turned: boolean; picture: string | null; game: number; node: string | null }
  | { chessViewer: 'closed' }

export type ToText = { chessViewer: 'show'; game: number; node: string | null }
