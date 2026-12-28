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
}
export const t: Words = typeof navigator !== 'undefined' && navigator.language.startsWith('es') ? es : en
