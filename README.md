# Calibre Chess Viewer

The e-book viewer of [calibre](https://calibre-ebook.com)'s content server as a page that needs no server, with a chess board that follows the text. Open an EPUB, press a move or a diagram, and the board goes there.

The book stays in the browser. Nothing is uploaded.

## What it does

- **Reads any EPUB** without DRM with calibre's own viewer: contents, search, themes, fonts, bookmarks, highlights and the place where you stopped.
- **Finds the games in the text**, in figurines or in letters, English or Spanish, with their variations. Every move can be pressed.
- **Plays the lines** on the board: forward, back, branches, automatic playing, and your own moves.
- **Reads the diagrams**, even when they are only a picture: it goes to that move of the game, or sets up the position with the side to move that the text says.
- **Draws the diagrams of the book again**, if you ask for it ("Diagrams of the book"): your colours, the evaluation of Stockfish and the best moves under each one, and an evaluation bar beside it. A diagram that could not be read for sure stays as printed, and the board says how many. The book itself does not change.
- **Goes through the moves with ← and →** when the screen has moves and the board is open, and the page turns with them. At the end of a game it stays there; the settings can make it go on to the next one. Where a variation leaves the line, the board asks which one to follow; at the end of a variation it goes back to the move where it began and asks again. Page Up and Page Down always turn it, and so do the arrows with the board hidden.
- **Writes the moves your way**: the letters of the pieces in nine languages or as symbols, variations in italic, and the main line in bold or highlighted, in the text, the study board, the engine and the diagrams.
- **Light and dark** in every look, and diagrams drawn again in the look that is chosen.
- **Plays the book by itself** (Videobook), with the board or the picture that the voice speaks of, or reads it aloud in the text.
- **Uses the voices of a service** with the audio API of OpenAI (LiteLLM, Kokoro…), or those of the device. A model can write how foreign words are said.
- **Takes the book away**: EPUB and Markdown with the diagrams drawn again, chapters in MP3, and the whole audiobook in MP4 with its chapters.
- **Shows a small board over each move**, of the text and of the engine lines: the last move, a light for the side to move and the captured pieces. The pointer on a move or a long press opens it; colours, size and contents are in the settings.
- **Writes the games as PGN**, with their variations and the words of the book as comments: to copy, to save, or to a new private study of your Lichess account.
- **Changes its look**: classic, sketch, and the styles of Windows 95, Lichess and Chess.com, for the page, the board and the text. The language and the look are chosen on the first page.
- **Chess dictionary** in English, Spanish and German: 228 entries (rules, tactics, endgames, openings, traps, famous games, champions) with boards that can be played, and the tables of the championships and Candidates tournaments. It has an address for each entry (`#dictionary=zugzwang&lang=en`) and is also an EPUB and a Markdown file. If the option is on, its words are numbered in the text of the open book, from 1 in each chapter: the number shows the meaning and opens the entry.
- **On a phone** the whole board is always seen under the text (or beside it, with the phone on its side), with its buttons at hand; the line between both is dragged with a finger. The looks of the front page are behind one button.
- **Finds free chess books**: a search by pages in the Internet Archive, of books whose rights are over or with a free licence, and a few of Project Gutenberg beside the page. The chosen one opens in the viewer.
- **Reads the old notation** ("P-K4", "Kt-KB3", "P4R"), in English and Spanish: the moves are played, from the start or from the diagrams, so the board follows them. The text shows them as printed or turned into the modern notation, and so do the EPUB and the Markdown that you take away.
- **Has a look of your own**: the colours and the letter are kept in the browser.
- **Studies the position** with Stockfish 18 in the browser: evaluation bar, best lines and arrows.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes `dist/`, that can be served from any folder. `npm test` and `npm run lint` check it.

`npm run dictionary` makes `public/dictionary/` from the sources in `dictionary/`. It plays every line, and stops at a move that is not legal.

`node scripts/gutenberg-catalog.mjs` puts the whole catalogue of Project Gutenberg (about 78,000 books, 4 MB) in `public/free/gutenberg.bin`, so that it is searched in the browser by subject, language and words. A book of it is taken from the copy of the Internet Archive, or by hand when there is none. With `--relay`, for a server with PHP, a small script beside the page brings it from Project Gutenberg itself.

`node scripts/free-books.mjs` takes the free books of Project Gutenberg to `public/free/`, since that site does not let other pages read its files. Without them the section only has the search. The page on GitHub takes both every time that it is published.

## How it works

`npm run reader` takes the page that calibre ships (`vendor/calibre/index-generated.html`, calibre 9.5) and adds two scripts to it:

| Script | What it does |
| --- | --- |
| `src/server` | Answers the requests of the viewer in the browser. `render.ts` is a port of calibre's `srv/render_book.py`: it turns each page of the EPUB into the JSON tree that the viewer expects. |
| `src/content` | Runs in the frame of the text. It recognises the games, makes the moves links, and finds and reads the diagrams. |

`src/shell` is the page around it: the shelf, the board and the engine. The parts speak with window messages (`src/chess/protocol.ts`).

### Checked against calibre

`tests/render.test.ts` compares the port with what calibre itself writes for the sample book. To do it with your own books:

```bash
calibre-debug scripts/calibre-render.py -- book.epub /tmp/out
python3 scripts/pack-render.py /tmp/out /tmp/books/book.json   # next to /tmp/books/book.epub
BOOKS=/tmp/books npx vitest run tests/books.test.ts
```

### The reader of diagrams

`findBoards.ts` looks for the 64 squares that are light and dark by turns. `readPieces.ts` runs a small network of 33 KB on each square. `training/` has the scripts that made it. The books it learned from are not in this repository. With two books and a set of pieces left out of the training, it read every board of one book, 75% of the boards of the other without a mistake (99.6% of its squares), and 40% of the boards with the most unusual pieces (92% of the squares). `findBoards.ts` found the 7,738 diagrams of 17 books.

## Limits

- In a scanned book the old notation is followed only in part: a move that the scanner misread stays as printed. In scans of 1846 to 1910, between a quarter and four in ten of the moves were told; in clean editions, more than eight in ten. The Blue Book of Chess prints 85 games also in the modern notation: the 4,208 moves of the 78 games that could be compared whole are the same.

- EPUB only. Convert other formats with calibre first.
- No page lists or audio books (SMIL).
- A diagram drawn with unusual pieces can be misread: "Set up position" corrects it.
- Annotations stay in this browser: there is no server to synchronise them with.

## Licence and credits

GPL-3.0, as calibre is.

- The viewer is calibre's, © Kovid Goyal (`vendor/calibre/COPYRIGHT`). Its source is in [kovidgoyal/calibre, v9.5.0](https://github.com/kovidgoyal/calibre/tree/v9.5.0/src/pyj).
- The recogniser of games comes from ChessReader (GPL-3.0).
- [Stockfish](https://github.com/nmrugg/stockfish.js) 18 (GPL-3.0), pieces by Colin M.L. Burnett (GPL), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause).
- `public/sample.epub` is written for this project; its game was played in 1858.
