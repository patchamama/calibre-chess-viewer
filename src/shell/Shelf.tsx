import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { getBook, listBooks, type BookCard } from '../server/store'
import { VERSION } from '../version'
import { Free } from './Free'
import type { FreeBook } from './library'
import { Progress, useTaking } from './Progress'
import { Language, Modes, Skins } from './Choose'
import type { Change, Options } from './useOptions'

interface Props { onBook: (book: FreeBook) => void; onGoOn: () => void; busy: boolean; error: string | null; change: number; onFile: (f: File) => void; onSample: () => void; onOpen: (b: BookCard, as?: 'read' | 'aloud' | 'video') => void; onTake: (b: BookCard) => void; onRemove: (b: BookCard) => void; onSettings: () => void; onDictionary: () => void; options: Options; onOptions: Change }

export function Shelf({ onBook, onGoOn, busy, error, change, onFile, onSample, onOpen, onTake, onRemove, onSettings, onDictionary, options, onOptions }: Props) {
  const [free, setFree] = useState(() => location.hash === '#free')
  const taking = useTaking()
  const input = useRef<HTMLInputElement>(null)
  const [books, setBooks] = useState<BookCard[] | null>(null)
  useEffect(() => { let on = true; listBooks().then((b) => on && setBooks(b), () => on && setBooks([])); return () => { on = false } }, [change])
  return (
    <main className="shelf">
      <div className="choose">
        <span aria-hidden="true">{t.look}</span>
        <Skins options={options} onChange={onOptions} />
        <Modes options={options} onChange={onOptions} />
        <Language />
      </div>
      <header>
        <h1>{t.lead}</h1>
        <p>{t.how} {t.private}</p>
        <div className="actions">
          <button type="button" className="main" disabled={busy} onClick={() => input.current?.click()}>{busy ? t.adding : t.open}</button>
          <button type="button" disabled={busy} onClick={onSample}>{t.sample}</button>
          <button type="button" aria-expanded={free} onClick={() => setFree(!free)}>{t.free}</button>
          <button type="button" onClick={onDictionary}>{t.dictionary}</button>
          <button type="button" onClick={onSettings}>{t.settings}</button>
          <span>{t.drop}</span>
        </div>
        <input ref={input} type="file" accept=".epub,application/epub+zip" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f) }} />
        {taking && <p className="coming" role="status"><strong>{taking.stopped === 'failed' ? t.cut : t.coming}</strong> {taking.book.title} <Progress taking={taking} />{taking.stopped === 'failed' && <> {taking.link ? <a className="button" href={taking.link} target="_blank" rel="noreferrer">{t.takeThere}</a> : <button type="button" className="main" onClick={onGoOn}>{t.goOn}</button>} <small>{taking.why}</small></>}</p>}
        {error && <p role="alert" className="error">{error}</p>}
      </header>
      {free && <Free onBook={onBook} />}
      <section aria-labelledby="books">
        <h2 id="books">{t.shelf}</h2>
        {books?.length === 0 && <p>{t.empty}</p>}
        <ul className="cards">{books?.map((b) => <Book key={b.id} book={b} onOpen={(as) => onOpen(b, as)} onTake={() => onTake(b)} onRemove={() => onRemove(b)} />)}</ul>
      </section>
      <footer>{t.credits} <a href="https://github.com/patchamama/calibre-chess-viewer">{t.source}</a> <a href="https://calibre-ebook.com">calibre</a> <span>v{VERSION}</span></footer>
    </main>
  )
}

function Book({ book, onOpen, onTake, onRemove }: { book: BookCard; onOpen: (as?: 'aloud' | 'video') => void; onTake: () => void; onRemove: () => void }) {
  const [cover, setCover] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    let url: string | null = null
    let on = true
    getBook(book.id).then((b) => { if (on && b?.cover) { url = URL.createObjectURL(b.cover); setCover(url) } }, () => {})
    return () => { on = false; if (url) URL.revokeObjectURL(url) }
  }, [book.id])
  return (
    <li>
      <button type="button" className="cover" onClick={() => onOpen()}>
        <span className="jacket"><span aria-hidden="true">{book.title}</span>{cover && <img src={cover} alt="" />}</span>
        <strong title={book.title}>{book.title}</strong>
        {book.author && <small>{book.author}</small>}
      </button>
      <div className="acts four">
        <button type="button" className="main" onClick={() => onOpen()} aria-label={`${t.readIt}: ${book.title}`}>{t.readIt}</button>
        <button type="button" onClick={() => onOpen('aloud')} aria-label={`${t.listen}: ${book.title}`} title={t.listenWhat}>{t.listen}</button>
        <button type="button" onClick={() => onOpen('video')} aria-label={`${t.video}: ${book.title}`} title={t.videoWhat}>{t.video}</button>
        <button type="button" onClick={onTake} aria-label={`${t.take}: ${book.title}`}>{t.take}</button>
      </div>
      {asking ? (
        <div role="group" aria-label={t.removeAsk} className="ask"><p>{t.removeAsk}</p><button type="button" onClick={onRemove}>{t.yes}</button> <button type="button" onClick={() => setAsking(false)}>{t.no}</button></div>
      ) : <button type="button" className="remove" aria-label={`${t.remove}: ${book.title}`} title={t.remove} onClick={() => setAsking(true)}><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>}
    </li>
  )
}
