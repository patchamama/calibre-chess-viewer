import { useEffect, useRef, useState } from 'react'
import { Link } from './Link'
import { Progress, useTaking } from './Progress'
import { t } from '../i18n'
import { booksHere, findBooks, KINDS, LANGS, PAGE, SOURCES, type FreeBook, type Kind, type Source } from './library'
import { LETTER_NAMES } from '../chess/notation'
import { catalogue, type Catalogue } from './gutenberg'

const PLACES = [['Project Gutenberg', 'https://www.gutenberg.org/ebooks/search/?query=chess'], ['Internet Archive', 'https://archive.org/search?query=chess&and[]=mediatype%3A%22texts%22'], ['Open Library', 'https://openlibrary.org/search?q=chess&has_fulltext=true'], ['Wikisource', 'https://en.wikisource.org/wiki/Portal:Chess'], ['HathiTrust', 'https://catalog.hathitrust.org/Search/Home?lookfor=chess&ft=ft']]

/** A language by its own name. */
const nameOf = (l: string) => { if (l in LETTER_NAMES) return LETTER_NAMES[l as keyof typeof LETTER_NAMES]; try { const n = new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l; return n[0].toUpperCase() + n.slice(1) } catch { return l } }

/** Free books, by pages: of chess at first, or of any other subject. The chosen one goes to the shelf and opens. */
export function Free({ onBook, onGoOn }: { onBook: (book: FreeBook) => void; onGoOn: () => void }) {
  const [words, setWords] = useState('')
  const [asked, setAsked] = useState({ words: '', lang: '', page: 0, kind: 'chess' as Kind, source: '' as Source })
  const [here, setHere] = useState<FreeBook[]>([])
  const [found, setFound] = useState<{ total: number; books: FreeBook[] } | null>(null)
  const [error, setError] = useState('')
  const taking = useTaking()
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => { void booksHere().then(setHere)}, [])
  // Its catalogue is brought when it is first wanted.
  const [listed, setListed] = useState<Catalogue | null>(null)
  useEffect(() => { if (asked.source === 'gutenberg') void catalogue().then(setListed) }, [asked.source])
  const languages = asked.source === 'gutenberg' && listed ? ['', ...Object.entries(listed.languages).filter(([, n]) => n > 9).sort((a, b) => b[1] - a[1]).map(([l]) => l)] : LANGS
  useEffect(() => {
    const c = new AbortController()
    findBooks(asked.words, asked.lang, asked.page, c.signal, asked.kind, asked.source).then((f) => { setFound(f); setError('') }, (e) => { if (!c.signal.aborted) { setFound(null); setError(`${t.freeError} (${(e as Error).message})`) } })
    return () => c.abort()
  }, [asked])
  const ask = (c: Partial<typeof asked>) => { setFound(null); setAsked({ ...asked, page: 0, ...c }) }
  const turn = (page: number) => { ask({ page }); top.current?.scrollIntoView({ block: 'start' }) }
  const list = (books: FreeBook[]) => (
    <ul className="cards">{books.map((b) => (
      <li key={b.id}>
        <span className="jacket"><span aria-hidden="true">{b.title}</span><img src={b.cover} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} /></span>
        <strong title={b.title}>{b.title}</strong>
        <small>{[b.author, b.year].filter(Boolean).join(', ')}</small>
        {(b.old || b.scan) && <small className="tag">{[b.old && t.oldTag, b.scan && t.scanTag].filter(Boolean).join('. ')}</small>}
        <div className="acts">
          {taking?.book.id === b.id ? <Progress taking={taking} onGoOn={onGoOn} />
            : <button type="button" className="main" disabled={!!taking && taking.stopped !== 'failed'} onClick={() => onBook(b)} aria-label={`${t.readIt}: ${b.title}`}>{t.readIt}</button>}
          <Link book={b} />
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
        <select value={asked.kind} onChange={(e) => ask({ kind: e.target.value as Kind, words, ...(asked.kind === 'chess' ? { source: 'gutenberg' as const } : {}) })} aria-label={t.about}>{(Object.keys(KINDS) as Kind[]).map((k) => <option key={k} value={k}>{t.kinds[k]}</option>)}</select>
        <select value={asked.source} onChange={(e) => ask({ source: e.target.value as Source, words, lang: '' })} aria-label={t.where}>{SOURCES.map((s) => <option key={s} value={s}>{s ? 'Project Gutenberg' : 'Internet Archive'}</option>)}</select>
        <select value={asked.lang} onChange={(e) => ask({ lang: e.target.value, words })} aria-label={t.language}>{languages.map((l) => <option key={l} value={l}>{l ? nameOf(l) : t.anyLanguage}</option>)}</select>
        <button type="submit" className="main">{t.find}</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {!found && !error && <p className="looking"><span className="spin" aria-hidden="true" /> {t.looking}</p>}
      {found && <>
        <p role="status">{t.freeCount(found.total)}{asked.source === 'gutenberg' && listed && `. ${t.catalogueOf(listed.made)}`}</p>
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
