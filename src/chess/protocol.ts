import type { RecognizedGame } from './shared'

/** What the frame of the text and the board tell each other (window messages; the page of calibre between them passes them on). */
export type FromText =
  | { chessViewer: 'games'; page: string; games: RecognizedGame[]; labels: string[] }
  | { chessViewer: 'open'; game: number; node: string | null }
  | { chessViewer: 'square'; square: string; piece: string; game: number }
  | { chessViewer: 'diagram'; fen: string | null; guess: string | null; picture: string | null; game: number; node: string | null }
  | { chessViewer: 'closed' }

export type ToText = { chessViewer: 'show'; game: number; node: string | null }
