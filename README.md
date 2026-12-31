<div align="center">

# Calibre Chess Viewer

**Read your chess books with a board that follows the text.**

Open an EPUB, MOBI, AZW3 or FB2, press any move or diagram, and the board goes there.<br>
It all happens in your browser: nothing is installed and your books are not uploaded.

[![Version](https://img.shields.io/github/v/tag/patchamama/calibre-chess-viewer?label=version&color=1b5272)](https://github.com/patchamama/calibre-chess-viewer/releases)
[![Check and deploy](https://github.com/patchamama/calibre-chess-viewer/actions/workflows/deploy.yml/badge.svg)](https://github.com/patchamama/calibre-chess-viewer/actions/workflows/deploy.yml)
[![Licence: GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-1b5272)](LICENSE)

### [Open the viewer](https://patchamama.github.io/calibre-chess-viewer/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/reader-dark.webp">
  <img src="docs/reader-light.webp" width="900" alt="A chess book open in the viewer. The move 7.Qb3 is marked in the text and the board beside it shows its position, with the evaluation and the best lines of Stockfish.">
</picture>

</div>

## Start in a minute

1. Open [the viewer](https://patchamama.github.io/calibre-chess-viewer/).
2. Press **Open a book**, or **Try the sample book** if you have none at hand.
3. Press a move in the text, and go on with <kbd>←</kbd> and <kbd>→</kbd>.

No chess book yet? **Free books** searches the Internet Archive and the catalogue of Project Gutenberg (about 78,000 books).

If your GitHub account has a repository called `chessreader-resources`, **My library on GitHub** lists the books of its folder `books/epub`. It asks for a token, and a button opens the form of GitHub already filled in to make it: only to read, and only that repository. The token is kept in your browser. Inside [GitHub File Renderer](https://github.com/patchamama/GitHub-File-Renderer), signed in with that account, no token is asked for.

## What it does

| | |
| --- | --- |
| **Follows the games** | It finds the games in the text with their variations, in figurines or letters, in English and Spanish. Where the line divides, it asks which one to follow. |
| **Reads the diagrams** | Even when they are only a picture. It can draw them again in your colours, with the evaluation and the best moves. |
| **Studies the position** | Stockfish 18 in the browser, your own moves on the board, and games sent to Lichess as PGN with the comments of the book. |
| **Understands old books** | `P-K4` and `Kt-KB3` are played on the board, and can be shown as `e4` and `Nf3` in the whole book. |
| **Reads aloud** | In the text, or as a videobook that plays by itself with the board. With the voices of the device or of a service of your own. |
| **Explains the words** | A dictionary of 531 entries in English, Spanish and German: rules, tactics, openings, champions and players. |
| **Lets you take the book away** | As EPUB or Markdown with the new diagrams, or as an audiobook in MP3 or MP4. |

## Formats

| Format | How it is opened |
| --- | --- |
| EPUB | As it is |
| MOBI, PRC, AZW, AZW3 | Turned into EPUB in the browser, with its pictures, links and contents |
| FB2, FB2.ZIP, FBZ | The same, with its notes |
| CBZ | One page for each picture |
| HTMLZ, HTML, TXT | As one text. A loose HTML loses the pictures that are not in the file |

Nothing is sent anywhere. **Download** gives the book back as EPUB.

It is also a complete e-book reader, the one of [calibre](https://calibre-ebook.com): contents, search, fonts, bookmarks, highlights and the place where you stopped.

## On a phone

<img src="docs/phone.webp" width="280" align="right" alt="The viewer on a phone: the text above, and the whole board with its buttons below.">

The whole board is always in sight, under the text or beside it with the phone on its side.

- The buttons to go through the game are at your thumb.
- The line between the text and the board is dragged with a finger.
- A long press on a move shows its position without leaving the place.
- Slide the board up for the engine and the list of moves.

<br clear="right">

## Six looks, light and dark

<img src="docs/looks.webp" alt="The study board in five looks: classic, sketch, Windows 95, Lichess and Chess.com styles.">

Classic, sketch, and the styles of Windows 95, Lichess and Chess.com. The sixth is your own: you choose its colours and its letter.

## Your books and your data

- Books, notes and settings stay in your browser. There is no account and no server that keeps them.
- The page goes out to the network only for what you ask: a search of free books, your library on GitHub, a game sent to Lichess, or the voice or language service that you set up. That service receives the text it has to read.
- The other side of it: your notes are not synchronised between devices.

## Limits

- Books without DRM only. PDF, Word, LIT, CHM, DjVu and CBR are not opened: convert them with calibre first.
- A scanned book in the old notation is followed only in part: a move that the scanner misread stays as printed.
- A diagram with unusual pieces can be misread. **Set up position** corrects it.
- Project Gutenberg does not let a page take its files. When the Internet Archive has no copy, the viewer gives you the link, and you open the file.

## In a frame of another program

A page can show one of its books here. It opens `…/calibre-chess-viewer/#lent` in a frame, and the viewer asks for the book:

1. The viewer sends `{ app: 'book' }` to the page around it, with a `MessagePort`.
2. The page answers on that port with `{ file: ArrayBuffer, name: 'book.mobi' }`.

Check `event.source` before answering. The board of these books stays hidden until a move is pressed.

## For developers

```bash
git clone https://github.com/patchamama/calibre-chess-viewer.git
cd calibre-chess-viewer
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Writes `dist/`, which can be served from any folder |
| `npm test` and `npm run lint` | Check the code |
| `npm run dictionary` | Makes the dictionary from `dictionary/`; it stops at a move that is not legal |
| `node scripts/gutenberg-catalog.mjs` | Takes the catalogue of Project Gutenberg to `public/free/` (4 MB). With `--relay`, a small PHP script beside the page also brings its books |
| `node scripts/free-books.mjs` | Takes ten free chess books to `public/free/` |

The last two are optional: without them the search asks the Internet Archive. The page on GitHub runs both each time that it is published.

### How it works

```mermaid
flowchart LR
  E[EPUB] --> S["src/server<br>answers calibre's viewer<br>inside the browser"]
  S --> V["calibre's viewer<br>shows the text"]
  C["src/content<br>finds games and diagrams"] <--> V
  C <-->|window messages| P["src/shell<br>shelf, board and engine"]
```

`npm run reader` takes the page that calibre 9.5 ships and adds the first two parts to it. `src/server/render.ts` is a port of calibre's `srv/render_book.py`. The messages are in `src/chess/protocol.ts`.

<details>
<summary><b>Check the port against calibre with your own books</b></summary>

`tests/render.test.ts` compares the port with what calibre itself writes for the sample book. To do it with your own books:

```bash
calibre-debug scripts/calibre-render.py -- book.epub /tmp/out
python3 scripts/pack-render.py /tmp/out /tmp/books/book.json   # next to /tmp/books/book.epub
BOOKS=/tmp/books npx vitest run tests/books.test.ts
```

</details>

<details>
<summary><b>How the diagrams are read, and how well</b></summary>

`findBoards.ts` looks for the 64 squares that are light and dark by turns. `readPieces.ts` runs a small network of 33 KB on each square. `training/` has the scripts that made it. The books it learned from are not in this repository. With two books and a set of pieces left out of the training, it read every board of one book, 75% of the boards of the other without a mistake (99.6% of its squares), and 40% of the boards with the most unusual pieces (92% of the squares). `findBoards.ts` found the 7,738 diagrams of 17 books.

</details>

<details>
<summary><b>How well the old notation is followed</b></summary>

In scans of 1846 to 1910, between a quarter and four in ten of the moves were told; in clean editions, more than eight in ten. The Blue Book of Chess prints 85 games also in the modern notation: the 4,208 moves of the 78 games that could be compared whole are the same.

</details>

## Licence and credits

GPL-3.0, as calibre is.

- The viewer is calibre's, © Kovid Goyal (`vendor/calibre/COPYRIGHT`). Its source is in [kovidgoyal/calibre, v9.5.0](https://github.com/kovidgoyal/calibre/tree/v9.5.0/src/pyj).
- The recogniser of games comes from ChessReader (GPL-3.0).
- [Stockfish](https://github.com/nmrugg/stockfish.js) 18 (GPL-3.0), pieces by Colin M.L. Burnett (GPL), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause).
- MOBI, AZW3 and FB2 are read by [foliate-js](https://github.com/johnfactotum/foliate-js), © John Factotum (MIT).
- `public/sample.epub` is written for this project; its game was played in 1858.
- Photographs of players come from Wikimedia Commons. Each one has its licence and a link to its source under it, with the author when it is known.
