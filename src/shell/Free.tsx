import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { booksHere, findBooks, LANGS, PAGE, takeBook, type FreeBook } from './library'
import { sayTitle } from './title'
import { LETTER_NAMES } from '../chess/notation'

const PLACES = [['Project Gutenberg', 'https://www.gutenberg.org/ebooks/search/?query=chess'], ['Internet Archive', 'https://archive.org/search?query=chess&and[]=mediatype%3A%22texts%22'], ['Open Library', 'https://openlibrary.org/search?q=chess&has_fulltext=true'], ['Wikisource', 'https://en.wikisource.org/wiki/Portal:Chess'], ['HathiTrust', 'https://catalog.hathitrust.org/Search/Home?lookfor=chess&ft=ft']]

/** Free chess books, by pages. The chosen one goes to the shelf and opens. */
export function Free({ onBook }: { onBook: (read: () => Promise<Uint8Array>, name: string) => Promise<void> }) {
  const [words, setWords] = useState('')
  const [asked, setAsked] = useState({ words: '', lang: '', page: 0 })
  const [here, setHere] = useState<FreeBook[]>([])
  const [found, setFound] = useState<{ total: number; books: FreeBook[] } | null>(null)
  const [error, setError] = useState('')
  const [taking, setTaking] = useState<{ id: string; come: number; whole: number } | null>(null)
  const stop = useRef<AbortController | null>(null)
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => { void booksHere().then(setHere); return () => stop.current?.abort() }, [])
  useEffect(() => {
    const c = new AbortController()
    findBooks(asked.words, asked.lang, asked.page, c.signal).then((f) => { setFound(f); setError('') }, (e) => { if (!c.signal.aborted) { setFound(null); setError(`${t.freeError} (${(e as Error).message})`) } })
    return () => c.abort()
  }, [asked])
  const ask = (c: Partial<typeof asked>) => { setFound(null); setAsked({ ...asked, page: 0, ...c }) }
  const turn = (page: number) => { ask({ page }); top.current?.scrollIntoView({ block: 'start' }) }
  const take = async (b: FreeBook) => {
    const c = (stop.current = new AbortController())
    setTaking({ id: b.id, come: 0, whole: 0 })
    setError('')
    try {
      const { bytes, name } = await takeBook(b, (come, whole) => { setTaking({ id: b.id, come, whole }); sayTitle(b.title, whole ? come / whole : 0) }, c.signal)
      await onBook(async () => bytes, name)
    } catch (e) { sayTitle(''); if (!c.signal.aborted) setError(`${t.freeError} (${(e as Error).message})`) }
    setTaking(null)
  }
  const list = (books: FreeBook[]) => (
    <ul className="free-list">{books.map((b) => (
      <li key={b.id}>
        <img src={b.cover} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
        <div>
          <strong>{b.title}</strong>
          <span>{[b.author, b.year].filter(Boolean).join(', ')}</span>
          {b.old && <span className="tag">{t.oldTag}</span>}
          {b.scan && <span className="tag">{t.scanTag}</span>}
          {taking?.id === b.id ? <span className="taking"><progress value={taking.whole ? taking.come / taking.whole : undefined} max={1} aria-label={b.title} /> <small>{t.megas(taking.come, taking.whole)}</small> <button type="button" onClick={() => stop.current?.abort()}>{t.stop}</button></span>
            : <button type="button" disabled={!!taking} onClick={() => take(b)} aria-label={`${t.readIt}: ${b.title}`}>{t.readIt}</button>}
        </div>
      </li>))}</ul>
  )
  const pages = found ? Math.max(1, Math.ceil(found.total / PAGE)) : 1
  return (
    <section className="free" aria-labelledby="free">
      <h2 id="free" ref={top}>{t.free}</h2>
      <p>{t.freeWhat} {t.freeSlow}</p>
      {here.length > 0 && <><h3>{t.freeHere}</h3>{list(here)}</>}
      <h3>{t.freeFind}</h3>
      <form role="search" onSubmit={(e) => { e.preventDefault(); ask({ words }) }}>
        <input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder={t.freeHint} aria-label={t.freeFind} />
        <select value={asked.lang} onChange={(e) => ask({ lang: e.target.value })} aria-label={t.language}>{LANGS.map((l) => <option key={l} value={l}>{l ? LETTER_NAMES[l] : t.anyLanguage}</option>)}</select>
        <button type="submit" className="main">{t.find}</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {!found && !error && <p className="looking"><span className="spin" aria-hidden="true" /> {t.looking}</p>}
      {found && <>
        <p role="status">{t.freeCount(found.total)}</p>
        {list(found.books)}
        {pages > 1 && <nav className="pages" aria-label={t.pages}>
          <button type="button" disabled={!asked.page} onClick={() => turn(asked.page - 1)}>{t.before}</button>
          <select value={asked.page} onChange={(e) => turn(Number(e.target.value))} aria-label={t.pages}>{Array.from({ length: pages }, (_, i) => <option key={i} value={i}>{t.pageOf(i + 1, pages)}</option>)}</select>
          <button type="button" disabled={asked.page + 1 >= pages} onClick={() => turn(asked.page + 1)}>{t.after}</button>
        </nav>}
      </>}
      <p className="places">{t.freeMore} {PLACES.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</p>
    </section>
  )
}
