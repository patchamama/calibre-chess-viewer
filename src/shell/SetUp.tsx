import { useState } from 'react'
import { Board, pieceUrl } from '../chess/Board'
import { fenOf, squaresOf } from '../chess/fen'
import { engineSafeFen } from '../chess/safeFen'
import { t } from '../i18n'

const PIECES = [...'KQRBNPkqrbnp']

interface Props { fen: string; picture: string | null; flipped: boolean; onDone: (fen: string) => void; onCancel: () => void }

/** Copies by hand the position of a picture that the page could not work out. */
export function SetUp({ fen, picture, flipped, onDone, onCancel }: Props) {
  const [squares, setSquares] = useState(() => squaresOf(fen))
  const [turn, setTurn] = useState<'w' | 'b'>(fen.split(' ')[1] === 'b' ? 'b' : 'w')
  const [piece, setPiece] = useState('P')
  const now = fenOf(squares, turn)
  const good = engineSafeFen(now)
  const put = (name: string) => {
    const i = (8 - Number(name[1])) * 8 + name.charCodeAt(0) - 97
    setSquares(squares.map((s, k) => (k === i ? (s === piece ? '' : piece) : s)))
  }
  return (
    <div className="setup">
      <h2>{t.setUp}</h2>
      {picture && <img className="picture" src={picture} alt={t.diagram} />}
      <Board fen={now} flipped={flipped} onSquare={put} />
      <div className="tray" role="radiogroup">
        {PIECES.map((p) => <button key={p} type="button" role="radio" aria-checked={piece === p} aria-label={p} onClick={() => setPiece(p)}><img src={pieceUrl(p)} alt="" /></button>)}
        <button type="button" role="radio" aria-checked={piece === ''} onClick={() => setPiece('')}>{t.eraser}</button>
      </div>
      <div className="controls">
        <button type="button" onClick={() => setTurn(turn === 'w' ? 'b' : 'w')}>{turn === 'w' ? t.whiteMoves : t.blackMoves}</button>
        <button type="button" onClick={() => setSquares(Array<string>(64).fill(''))}>{t.clear}</button>
      </div>
      {!good && <p>{t.invalid}</p>}
      <div className="controls"><button type="button" className="main" disabled={!good} onClick={() => onDone(now)}>{t.done}</button><button type="button" onClick={onCancel}>{t.cancel}</button></div>
    </div>
  )
}
