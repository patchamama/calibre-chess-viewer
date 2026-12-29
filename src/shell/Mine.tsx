import { useEffect, useState } from 'react'
import { t } from '../i18n'
import type { FreeBook } from './library'
import { Denied, LIBRARY, listLent, listMine, TOKEN, TOKEN_PAGE, tokenIn } from './ownLibrary'
import { Progress, useTaking } from './Progress'

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** The books of the reader's own library on GitHub. Without a token there is only the way to give one. */
export function Mine({ onBook, onGoOn }: { onBook: (book: FreeBook) => void; onGoOn: () => void }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN) ?? '')
  const [typed, setTyped] = useState('')
  const [found, setFound] = useState<Awaited<ReturnType<typeof listMine>> | null>(null)
  const [error, setError] = useState('')
  const [words, setWords] = useState('')
  const taking = useTaking()
  useEffect(() => {
    const c = new AbortController()
    if (!token) {
      // Inside an app that knows the account there is nothing to give.
      void listLent(c.signal).then((f) => { if (f && !c.signal.aborted) setFound(f) })
      return () => c.abort()
    }
    listMine(token, c.signal).then((f) => { localStorage.setItem(TOKEN, token); setFound(f) }, (e) => {
      if (c.signal.aborted) return
      setError(e instanceof Denied ? t.mineDenied : `${t.freeError} (${(e as Error).message})`)
      if (e instanceof Denied) { localStorage.removeItem(TOKEN); setToken('') }
    })
    return () => c.abort()
  }, [token])
  const leave = () => { localStorage.removeItem(TOKEN); setToken(''); setFound(null); setError('') }
  const wanted = plain(words).split(/\s+/).filter(Boolean)
  const books = found?.books?.filter((b) => { const s = plain(`${b.title} ${b.author}`); return wanted.every((w) => s.includes(w)) })
  const give = (value: string) => { setError(''); setToken(value.trim()); setTyped('') }
  const paste = async () => {
    const value = tokenIn(await navigator.clipboard.readText().catch(() => ''))
    if (value) give(value); else setError(t.mineNoToken)
  }
  if (!token && !found) return (
    <details className="own-library" open={!!error || undefined}>
      <summary>{t.mine}</summary>
      <p>{t.mineWhat(LIBRARY)}</p>
      <ol>
        <li>
          <a className="button main" href={TOKEN_PAGE} target="_blank" rel="noreferrer">{t.mineGet}</a>
          <p>{t.mineOnly(LIBRARY)}</p>
        </li>
        <li>
          <form onSubmit={(e) => { e.preventDefault(); give(typed) }}>
            <input type="password" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t.mineToken} aria-label={t.mineToken}
              onPaste={(e) => { const value = tokenIn(e.clipboardData.getData('text')); if (value) { e.preventDefault(); give(value) } }} />
            {/* Only pages with https may read what was copied. */}
            {typed.trim() || !navigator.clipboard?.readText ? <button type="submit" className="main" disabled={!typed.trim()}>{t.mineEnter}</button> : <button type="button" className="main" onClick={paste}>{t.minePaste}</button>}
          </form>
          {error && <p role="alert" className="error">{error}</p>}
          <p>{t.mineBack} {t.tokenKept}</p>
        </li>
      </ol>
    </details>
  )
  return (
    <section className="own-library" aria-labelledby="mine">
      <h2 id="mine">{t.mine}</h2>
      <p>{found && <>{found.login}/{LIBRARY}. </>}{token && <button type="button" onClick={leave}>{t.mineLeave}</button>}</p>
      {error && <p role="alert" className="error">{error}</p>}
      {!found && !error && <p className="looking"><span className="spin" aria-hidden="true" /> {t.looking}</p>}
      {found && !found.books && <p role="status">{t.mineNone(found.login, LIBRARY)}</p>}
      {books && <>
        <form role="search" onSubmit={(e) => e.preventDefault()}><input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder={t.mineFind} aria-label={t.mineFind} /></form>
        <p role="status">{t.freeCount(books.length)}</p>
        <ul className="cards">{books.map((b) => (
          <li key={b.id}>
            <span className="jacket"><span aria-hidden="true">{b.title}</span></span>
            <strong title={b.title}>{b.title}</strong>
            <small>{[b.author, t.megas(b.mine!.files.reduce((n, f) => n + f.size, 0), 0)].filter(Boolean).join(', ')}</small>
            <div className="acts">{taking?.book.id === b.id ? <Progress taking={taking} onGoOn={onGoOn} />
              : <button type="button" className="main" disabled={!!taking && taking.stopped !== 'failed'} onClick={() => onBook(b)} aria-label={`${t.readIt}: ${b.title}`}>{t.readIt}</button>}</div>
          </li>))}</ul>
      </>}
    </section>
  )
}
