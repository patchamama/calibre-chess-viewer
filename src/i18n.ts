const en = {
  title: 'Calibre Chess Viewer', lead: 'Your chess books, with a board that follows the text.',
  how: 'Open an EPUB. Press any move or diagram in it and the board goes there.',
  private: 'The book stays in this browser. Nothing is uploaded.',
  open: 'Open an EPUB', drop: 'or drop it anywhere on this page', sample: 'Try the sample book', shelf: 'Your books', empty: 'The books you open are kept here.',
  remove: 'Remove', removeAsk: 'Remove this book from the browser?', yes: 'Remove book', no: 'Keep it', adding: 'Opening the book…', back: 'Your books',
  noGames: 'No games on this page. Turn to one with moves.', pressMove: 'Press a move or a diagram in the text.', game: 'Game', start: 'Start', previous: 'Previous move', next: 'Next move', end: 'End of the line', play: 'Play the line', pause: 'Pause', flip: 'Turn the board',
  engine: 'Engine', thinking: 'Thinking…', noEngine: 'The engine cannot study this position.', depth: 'depth', yours: 'Your moves', returnText: 'Back to the book', diagram: 'Diagram of the book', printed: 'Position given by the book.', guessed: 'It is this position of the game.', read: 'Read from the picture. Check it, and who is to move.',
  setUp: 'Set up position', done: 'Use this position', clear: 'Empty board', whiteMoves: 'White to move', blackMoves: 'Black to move', eraser: 'Empty square', invalid: 'This position cannot be played: check the kings and who is to move.', cancel: 'Cancel',
  hide: 'Hide the board', show: 'Show the board', which: 'Alternatives here', source: 'Source code', credits: 'The reader is that of calibre, by Kovid Goyal. Free software (GPL-3.0).', eval: 'Evaluation',
  diagrams: 'Diagrams of the book', redraw: 'Draw them again', colours: 'Colours', light: 'Light squares', dark: 'Dark squares', caption: 'Evaluation and best moves under each one', evalBar: 'Evaluation bar beside each one', maybe: 'supposed', also: 'Also',
  redrawn: (n: number) => (n === 1 ? '1 drawn again on this page.' : `${n} drawn again on this page.`), leftAsPrinted: (n: number) => (n === 1 ? '1 stays as printed: it could not be read for sure.' : `${n} stay as printed: they could not be read for sure.`),
  keys: 'The ← and → keys go through the moves of the page. Page Up and Page Down turn it.',
  settings: 'ChessReader settings', settingsHint: 'Study board, diagrams, look and language', close: 'Close', look: 'Look', skins: { classic: 'Classic', sketch: 'Sketch', win95: 'Windows 95 style', lichess: 'Lichess style', chesscom: 'Chess.com style' }, skinText: 'Also in the text of the book',
  board: 'Study board', skinColours: 'Colours of the look', names: 'Names of files and ranks (a–h, 1–8)', captured: 'Captured pieces of each side', castling: 'Whether each side has castled', boardBar: 'Evaluation bar', bestMoves: 'Best moves of Stockfish, with arrows', depthOf: 'Depth of the analysis', floating: 'Board in a window that can be moved', toWindow: 'Open in a window', toSide: 'Back to the side of the text', moveWindow: 'Move the window (drag it, or use the arrow keys)', divider: 'Move the line between the text and the board',
  mini: 'Small boards over the moves', miniOn: 'Show one over each move (pointer on it, or a long press)', miniSize: 'Size', miniLast: 'Last move', miniLed: 'Light of the side to move', miniCaptured: 'Captured pieces of each side', miniNames: 'Names of files and ranks', pgnTitle: 'Games of this page as PGN', pgnWhat: 'With their variations and, as comments, what the book says after each move.', reading: 'Reading the games…', all: 'All', onlyThis: 'Only the one on the board', copyPgn: 'Copy PGN', savePgn: 'Save as a file', copied: 'Copied.', lichessWhat: 'The games go to a new private study of your account, a chapter for each, with comments and variations.', token: 'Lichess token', getToken: 'Get one with permission for studies', tokenKept: 'It is kept only in this browser.', sending: 'Sending…', studyReady: 'Your study:',
  toLichess: (n: number) => (n === 1 ? 'Send 1 game to Lichess' : `Send ${n} games to Lichess`),
  whichLine: 'Which line do you want to follow?', sameLine: 'Same line', variation: (n: number) => `Variation ${n}`, whichKeys: '↑ ↓ to choose, → to follow it, ← to stay here.',
  language: 'Language',
  white: 'White', black: 'Black', castled: (side: string) => `castled ${side === 'O-O' ? 'kingside' : 'queenside'}`, mayCastle: (short: boolean, long: boolean) => `can castle ${short && long ? 'on both sides' : short ? 'kingside' : 'queenside'}`, cannotCastle: 'can no longer castle', taken: 'Pieces lost by',
}
type Words = typeof en
const es: Words = {
  title: 'Calibre Chess Viewer', lead: 'Tus libros de ajedrez, con un tablero que sigue el texto.',
  how: 'Abre un EPUB. Pulsa cualquier jugada o diagrama y el tablero va a esa posición.',
  private: 'El libro se queda en este navegador. No se sube nada.',
  open: 'Abrir un EPUB', drop: 'o suéltalo en cualquier parte de esta página', sample: 'Probar el libro de muestra', shelf: 'Tus libros', empty: 'Los libros que abras se guardan aquí.',
  remove: 'Quitar', removeAsk: '¿Quitar este libro del navegador?', yes: 'Quitar libro', no: 'Conservar', adding: 'Abriendo el libro…', back: 'Tus libros',
  noGames: 'No hay partidas en esta página. Pasa a una que tenga jugadas.', pressMove: 'Pulsa una jugada o un diagrama del texto.', game: 'Partida', start: 'Inicio', previous: 'Jugada anterior', next: 'Jugada siguiente', end: 'Final de la línea', play: 'Reproducir la línea', pause: 'Pausa', flip: 'Girar el tablero',
  engine: 'Motor', thinking: 'Pensando…', noEngine: 'El motor no puede estudiar esta posición.', depth: 'profundidad', yours: 'Tus jugadas', returnText: 'Volver al libro', diagram: 'Diagrama del libro', printed: 'Posición indicada por el libro.', guessed: 'Es esta posición de la partida.', read: 'Leída de la imagen. Compruébala, y a quién le toca.',
  setUp: 'Colocar posición', done: 'Usar esta posición', clear: 'Vaciar tablero', whiteMoves: 'Juegan blancas', blackMoves: 'Juegan negras', eraser: 'Casilla vacía', invalid: 'Esta posición no se puede jugar: revisa los reyes y a quién le toca.', cancel: 'Cancelar',
  hide: 'Ocultar el tablero', show: 'Mostrar el tablero', which: 'Alternativas aquí', source: 'Código fuente', credits: 'El lector es el de calibre, de Kovid Goyal. Software libre (GPL-3.0).', eval: 'Evaluación',
  diagrams: 'Diagramas del libro', redraw: 'Dibujarlos de nuevo', colours: 'Colores', light: 'Casillas claras', dark: 'Casillas oscuras', caption: 'Evaluación y mejores jugadas al pie', evalBar: 'Barra de evaluación al lado', maybe: 'supuesto', also: 'También',
  redrawn: (n: number) => (n === 1 ? '1 dibujado de nuevo en esta página.' : `${n} dibujados de nuevo en esta página.`), leftAsPrinted: (n: number) => (n === 1 ? '1 queda como en el libro: no se pudo leer con seguridad.' : `${n} quedan como en el libro: no se pudieron leer con seguridad.`),
  keys: 'Las teclas ← y → recorren las jugadas de la página. Re Pág y Av Pág la pasan.',
  settings: 'Ajustes de ChessReader', settingsHint: 'Tablero de estudio, diagramas, aspecto e idioma', close: 'Cerrar', look: 'Aspecto', skins: { classic: 'Clásico', sketch: 'Boceto', win95: 'Estilo Windows 95', lichess: 'Estilo Lichess', chesscom: 'Estilo Chess.com' }, skinText: 'También en el texto del libro',
  board: 'Tablero de estudio', skinColours: 'Colores del aspecto elegido', names: 'Nombres de filas y columnas (a–h, 1–8)', captured: 'Piezas capturadas de cada bando', castling: 'Si cada bando se ha enrocado', boardBar: 'Barra de evaluación', bestMoves: 'Mejores jugadas de Stockfish, con flechas', depthOf: 'Profundidad del análisis', floating: 'Tablero en una ventana que se puede mover', toWindow: 'Abrir en una ventana', toSide: 'Volver al lado del texto', moveWindow: 'Mover la ventana (arrástrala o usa las flechas)', divider: 'Mover la línea entre el texto y el tablero',
  mini: 'Miniaturas sobre las jugadas', miniOn: 'Mostrar una sobre cada jugada (con el puntero, o dejando el dedo encima)', miniSize: 'Tamaño', miniLast: 'Última jugada', miniLed: 'Luz del bando que juega', miniCaptured: 'Piezas capturadas de cada bando', miniNames: 'Nombres de filas y columnas', pgnTitle: 'Partidas de esta página en PGN', pgnWhat: 'Con sus variantes y, como comentarios, lo que dice el libro después de cada jugada.', reading: 'Leyendo las partidas…', all: 'Todas', onlyThis: 'Solo la del tablero', copyPgn: 'Copiar PGN', savePgn: 'Guardar como archivo', copied: 'Copiado.', lichessWhat: 'Las partidas van a un estudio privado nuevo de tu cuenta, un capítulo por cada una, con comentarios y variantes.', token: 'Token de Lichess', getToken: 'Consigue uno con permiso para estudios', tokenKept: 'Se guarda solo en este navegador.', sending: 'Enviando…', studyReady: 'Tu estudio:',
  toLichess: (n: number) => (n === 1 ? 'Enviar 1 partida a Lichess' : `Enviar ${n} partidas a Lichess`),
  whichLine: '¿Qué línea quieres seguir?', sameLine: 'Misma línea', variation: (n: number) => `Variante ${n}`, whichKeys: '↑ ↓ para elegir, → para seguirla, ← para quedarte aquí.',
  language: 'Idioma',
  white: 'Blancas', black: 'Negras', castled: (side: string) => `enroque ${side === 'O-O' ? 'corto' : 'largo'} hecho`, mayCastle: (short: boolean, long: boolean) => `puede enrocar ${short && long ? 'a los dos lados' : short ? 'en corto' : 'en largo'}`, cannotCastle: 'ya no puede enrocar', taken: 'Piezas perdidas por',
}
export const LANGS = { en: 'English', es: 'Español' } as const
export type Lang = keyof typeof LANGS
/** The language chosen in this browser, or else that of the browser. */
export const langFrom = (kept: string | null, browser: string): Lang => (kept && Object.hasOwn(LANGS, kept) ? (kept as Lang) : browser.toLowerCase().startsWith('es') ? 'es' : 'en')
const kept = () => { try { return localStorage.getItem('lang') } catch { return null } }
export const keepLang = (chosen: string) => localStorage.setItem('lang', chosen)
export const lang: Lang = typeof navigator === 'undefined' ? 'en' : langFrom(kept(), navigator.language)
export const t: Words = { en, es }[lang]
