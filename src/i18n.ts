const en = {
  title: 'Calibre Chess Viewer', lead: 'Your chess books, with a board that follows the text.',
  how: 'Open an EPUB. Press any move or diagram in it and the board goes there.',
  private: 'The book stays in this browser. Nothing is uploaded.',
  open: 'Open an EPUB', drop: 'or drop it anywhere on this page', sample: 'Try the sample book', shelf: 'Your books', empty: 'The books you open are kept here.',
  remove: 'Remove', removeAsk: 'Remove this book from the browser?', yes: 'Remove book', no: 'Keep it', adding: 'Opening the book…', back: 'Your books',
  noGames: 'No games on this page. Turn to one with moves.', pressMove: 'Press a move or a diagram in the text.', game: 'Game', start: 'Start', previous: 'Previous move', next: 'Next move', end: 'End of the line', play: 'Play the line', pause: 'Pause', flip: 'Turn the board',
  engine: 'Engine', thinking: 'Thinking…', noEngine: 'The engine cannot study this position.', depth: 'depth', yours: 'Your moves', returnText: 'Back to the book', diagram: 'Diagram of the book', printed: 'Position given by the book.', guessed: 'Position of the game at this point of the text. If the picture shows another one, set it up.',
  unknown: 'This diagram has no moves around it. Set up its position.', setUp: 'Set up position', done: 'Use this position', clear: 'Empty board', whiteMoves: 'White to move', blackMoves: 'Black to move', eraser: 'Empty square', invalid: 'This position cannot be played: check the kings and who is to move.', cancel: 'Cancel',
  hide: 'Hide the board', show: 'Show the board', which: 'Alternatives here', source: 'Source code', credits: 'The reader is that of calibre, by Kovid Goyal. Free software (GPL-3.0).', eval: 'Evaluation',
}
type Words = typeof en
const es: Words = {
  title: 'Calibre Chess Viewer', lead: 'Tus libros de ajedrez, con un tablero que sigue el texto.',
  how: 'Abre un EPUB. Pulsa cualquier jugada o diagrama y el tablero va a esa posición.',
  private: 'El libro se queda en este navegador. No se sube nada.',
  open: 'Abrir un EPUB', drop: 'o suéltalo en cualquier parte de esta página', sample: 'Probar el libro de muestra', shelf: 'Tus libros', empty: 'Los libros que abras se guardan aquí.',
  remove: 'Quitar', removeAsk: '¿Quitar este libro del navegador?', yes: 'Quitar libro', no: 'Conservar', adding: 'Abriendo el libro…', back: 'Tus libros',
  noGames: 'No hay partidas en esta página. Pasa a una que tenga jugadas.', pressMove: 'Pulsa una jugada o un diagrama del texto.', game: 'Partida', start: 'Inicio', previous: 'Jugada anterior', next: 'Jugada siguiente', end: 'Final de la línea', play: 'Reproducir la línea', pause: 'Pausa', flip: 'Girar el tablero',
  engine: 'Motor', thinking: 'Pensando…', noEngine: 'El motor no puede estudiar esta posición.', depth: 'profundidad', yours: 'Tus jugadas', returnText: 'Volver al libro', diagram: 'Diagrama del libro', printed: 'Posición indicada por el libro.', guessed: 'Posición de la partida en este punto del texto. Si la imagen muestra otra, colócala.',
  unknown: 'Este diagrama no tiene jugadas alrededor. Coloca su posición.', setUp: 'Colocar posición', done: 'Usar esta posición', clear: 'Vaciar tablero', whiteMoves: 'Juegan blancas', blackMoves: 'Juegan negras', eraser: 'Casilla vacía', invalid: 'Esta posición no se puede jugar: revisa los reyes y a quién le toca.', cancel: 'Cancelar',
  hide: 'Ocultar el tablero', show: 'Mostrar el tablero', which: 'Alternativas aquí', source: 'Código fuente', credits: 'El lector es el de calibre, de Kovid Goyal. Software libre (GPL-3.0).', eval: 'Evaluación',
}
export const t: Words = typeof navigator !== 'undefined' && navigator.language.startsWith('es') ? es : en
