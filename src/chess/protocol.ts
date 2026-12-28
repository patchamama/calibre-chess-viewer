import type { Letters, LineStyle, MainStyle, OldStyle } from './notation'
import type { Custom, DiagramLook, Mode, Skin } from './looks'
import type { Mini } from './mini'
import type { Term } from './terms'
import type { RecognizedGame } from './shared'

/** What the frame of the text and the board tell each other (window messages; the page of calibre between them passes them on). */
export type FromText =
  | { chessViewer: 'games'; page: string; games: RecognizedGame[]; labels: string[]; /** Moves of the page in the old notation. */ old: number; /** Of the text, when it is one of the dictionary's. */ language: 'en' | 'es' | 'de' | null }
  /** A word of the dictionary was pressed. */
  | { chessViewer: 'term'; id: string }
  | { chessViewer: 'open'; game: number; node: string | null }
  | { chessViewer: 'square'; square: string; piece: string; game: number }
  /** `source`: the text of the picture gives the position, or it is that of the game there, or it was read from the picture. */
  | { chessViewer: 'diagram'; fen: string | null; source: 'text' | 'game' | 'picture'; turned: boolean; picture: string | null; game: number; node: string | null }
  /** How many diagrams of the page were drawn again, and how many stay as printed because they could not be read for sure. */
  | { chessViewer: 'redrawn'; done: number; left: number }
  /** A diagram on the page wants the engine's opinion. */
  | { chessViewer: 'evaluate'; fen: string }
  /** The ChessReader entry of calibre's settings was pressed. */
  | { chessViewer: 'options' }
  | { chessViewer: 'closed' }
  /** A picture of the page is to be seen large. */
  | { chessViewer: 'picture'; file: Blob; name: string }
  /** The reader does something in the text; said at most once a second. */
  | { chessViewer: 'busy' }
  /** An arrow key in the text: the board goes on from this move, or asks which line to follow. */
  | { chessViewer: 'step'; game: number; node: string | null; by: 1 | -1 }
  /** A key pressed in the text while the board asks. */
  | { chessViewer: 'choose'; key: string }
  /** The games of the page as PGN with the comments of the text. */
  | { chessViewer: 'pgn'; games: { name: string; pgn: string }[] }

/** How the diagrams of the book are drawn. */
export interface DiagramStyle { redraw: boolean; /** The squares have the colours below, and not those of the look. */ own: boolean; light: string; dark: string; caption: boolean; bar: boolean; /** As in old books: black ink on white, the dark squares with slanting lines. */ print: boolean; /** While nobody touches the book, its other diagrams are read and evaluated. */ ahead: boolean }
/** What the engine says of a position, for White: the score and White's part of the bar, and its best moves (UCI) with their scores. */
export interface Opinion { fen: string; score: string; share: number; lines: { score: string; pv: string[] }[] }

export type ToText =
  /** The words to call to the dictionary; none takes the calls away. */
  | { chessViewer: 'terms'; terms: Term[]; words: { more: string; close: string } }
  | { chessViewer: 'show'; game: number; node: string | null }
  /** `board`: the board is next to the text, so the arrow keys go through the moves. */
  | { chessViewer: 'settings'; board: boolean; /** The arrows go from the end of a game to the next one. */ across: boolean; /** The pictures that fill the page are shown at half their size. */ halve: boolean; diagrams: DiagramStyle; mini: Mini; /** The look of the text, or null for that of calibre. */ skin: Skin | null; mode: Mode; custom: Custom; /** How the diagrams are drawn. */ look: DiagramLook; /** How moves are written: variations, the main line, and the letters of the pieces. */ lines: LineStyle; main: MainStyle; /** The moves are underlined with colours. */ marks: boolean; letters: Letters; old: OldStyle; words: { white: string; black: string; maybe: string; also: string; large: string } }
  | { chessViewer: 'opinion'; opinion: Opinion }
  /** A key pressed on the board that is for the text. */
  | { chessViewer: 'key'; key: string }
  /** The board asks which line to follow: the arrows, Enter and Escape are for it. */
  | { chessViewer: 'asking'; lines: string[]; pick: number }
  | { chessViewer: 'pgn'; book: string }
