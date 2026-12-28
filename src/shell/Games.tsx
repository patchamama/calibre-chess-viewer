import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { toStudies, TOKEN_PAGE } from './lichess'
import { save } from './save'

export interface Written { name: string; pgn: string }

/** The games on the screen as PGN with the comments of the book: to copy, to keep, or to a study of Lichess. */
export function Games({ games, book, first, onClose }: { games: Written[] | null; book: string; /** The one on the board. */ first: number; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  const [out, setOut] = useState<ReadonlySet<number>>(new Set())
  const [token, setToken] = useState(() => localStorage.getItem('lichess') ?? '')
  const [state, setState] = useState<{ busy?: boolean; said?: string; error?: string; urls?: string[] }>({})
  const chosen = games?.filter((_, i) => !out.has(i)) ?? []
  const all = () => chosen.map((g) => g.pgn).join('\n\n')
  const copy = async () => {
    const text = all()
    try { await navigator.clipboard.writeText(text) } catch {
      // Pages of a home network (http) have no clipboard of their own.
      const area = Object.assign(document.createElement('textarea'), { value: text })
      box.current!.append(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setState({ said: t.copied })
  }
  const send = async () => {
    setState({ busy: true })
    localStorage.setItem('lichess', token.trim())
    try { setState({ urls: await toStudies(token.trim(), book, chosen.map((g) => g.pgn), () => {}) }) } catch (e) { setState({ error: e instanceof Error ? e.message : String(e) }) }
  }
  return (
    <dialog ref={box} className="settings" aria-labelledby="games-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header><h2 id="games-title">{t.pgnTitle}</h2><button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button></header>
      <section>
        {!games ? <p>{t.reading}</p> : !games.length ? <p>{t.noGames}</p> : <>
          <p>{t.pgnWhat}</p>
          <div className="picks">{games.map((g, i) => <label key={i}><input type="checkbox" checked={!out.has(i)} onChange={() => setOut((o) => { const n = new Set(o); if (!n.delete(i)) n.add(i); return n })} /> {g.name || `${t.game} ${i + 1}`}</label>)}</div>
          {games.length > 1 && <p><button type="button" onClick={() => setOut(new Set())}>{t.all}</button> <button type="button" onClick={() => setOut(new Set(games.map((_, i) => i).filter((i) => i !== Math.max(0, first))))}>{t.onlyThis}</button></p>}
          <p><button type="button" disabled={!chosen.length} onClick={copy}>{t.copyPgn}</button> <button type="button" disabled={!chosen.length} onClick={() => save(`${book || 'chessreader'}.pgn`, new Blob([all()], { type: 'application/x-chess-pgn' }))}>{t.savePgn}</button></p>
        </>}
      </section>
      {!!games?.length && (
        <section>
          <h3>Lichess</h3>
          <p>{t.lichessWhat}</p>
          <label>{t.token} <input type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} /></label>
          <p><a href={TOKEN_PAGE} target="_blank" rel="noreferrer">{t.getToken}</a>. {t.tokenKept}</p>
          <p><button type="button" className="main" disabled={!token.trim() || !chosen.length || state.busy} onClick={send}>{state.busy ? t.sending : t.toLichess(chosen.length)}</button></p>
        </section>
      )}
      {(state.said || state.error || state.urls) && <section role="status">
        {state.said && <p>{state.said}</p>}{state.error && <p className="error">{state.error}</p>}
        {state.urls?.map((u) => <p key={u}>{t.studyReady} <a href={u} target="_blank" rel="noreferrer">{u}</a></p>)}
      </section>}
    </dialog>
  )
}
