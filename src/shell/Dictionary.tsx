import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { t } from '../i18n'
import { Board, type Move } from '../chess/Board'
import { LETTERS, spell } from '../chess/notation'
import { inLevel, type Level, type Term } from '../chess/terms'
import { VERSION } from '../version'

export type Tongue = 'en' | 'es' | 'de'
export const TONGUES: Record<Tongue, string> = { en: 'English', es: 'Español', de: 'Deutsch' }
export interface Entry { id: string; part: string; names: string[]; text: string; info?: string; result?: string; start?: string; line?: string[]; shown?: number; said?: Said[]; wiki?: { language: string; title: string; url: string }; photo?: { src: string; author: string; licence: string; page: string }; card?: [string, string][]; match?: string }
/** An entry in one of the four languages, with what its word means word for word. */
interface Said { language: string; names: string[]; word?: string; means?: string }
const FOUR: Record<string, string> = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français' }
interface Table { id: string; title: string; head: string[]; rows: string[][]; note: string }
export interface Book { language: Tongue; title: string; epub: string; markdown: string; source: string; parts: { id: string; name: string }[]; entries: Entry[]; tables: Table[] }

const books = new Map<Tongue, Promise<Book>>()
/** The dictionary of a language: a file beside the page, brought when it is first wanted. */
export function dictionaryOf(tongue: Tongue): Promise<Book> {
  let book = books.get(tongue)
  if (!book) {
    book = fetch(`dictionary/${tongue}.json?v=${VERSION}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Book> })
    book.catch(() => books.delete(tongue))
    books.set(tongue, book)
  }
  return book
}
const short = (text: string) => { const s = text.replaceAll('*', ''); if (s.length <= 260) return s; const end = s.slice(0, 260).lastIndexOf('. '); return end > 80 ? s.slice(0, end + 1) : `${s.slice(0, s.lastIndexOf(' ', 250))}…` }
export const termsOf = (book: Book, level: Level): Term[] => book.entries.filter((e) => inLevel(level, e)).map(({ id, names, text }) => ({ id, names, short: short(text) }))
const bare = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** What is found: first what is called so, then what only speaks of it. */
export function findEntries(book: Pick<Book, 'entries'>, said: string, part = ''): Entry[] {
  const q = bare(said.trim())
  const all = book.entries.filter((e) => !part || e.part === part)
  if (!q) return all
  const rank = (e: Entry) => { const names = e.names.map(bare); return names.some((n) => n === q) ? 0 : names.some((n) => n.startsWith(q)) ? 1 : names.some((n) => n.includes(q)) ? 2 : bare(e.text).includes(q) ? 3 : 4 }
  return all.map((e) => [rank(e), e] as const).filter(([r]) => r < 4).sort((a, b) => a[0] - b[0]).map(([, e]) => e)
}
/** `#dictionary`, `#dictionary=zugzwang` or `#dictionary=zugzwang&lang=es`: an address for each entry. */
export function entryInHash(hash: string): { id: string | null; tongue: Tongue | null } | null {
  const m = /^#dictionary(?:=([\w-]*))?(?:&lang=(en|es|de))?$/.exec(hash)
  return m ? { id: m[1] || null, tongue: (m[2] as Tongue) ?? null } : null
}

interface Props { tongue: Tongue; entry: string | null; onOpen?: (epub: string, title: string) => void; onEntry?: (id: string, tongue: Tongue) => void; onClose: () => void }

export function Dictionary({ tongue: first, entry, onOpen, onEntry, onClose }: Props) {
  const box = useRef<HTMLDialogElement>(null)
  const [tongue, setTongue] = useState(first)
  const [book, setBook] = useState<Book | null>(null)
  const [failed, setFailed] = useState(false)
  const [said, setSaid] = useState('')
  const [part, setPart] = useState('')
  const [id, setId] = useState(entry)
  const [was, setWas] = useState(entry)
  if (entry !== was) { setWas(entry); setId(entry) }
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); d.querySelector<HTMLElement>('h2')?.focus() }, [])
  useEffect(() => { let on = true; dictionaryOf(tongue).then((b) => { if (on) { setBook(b); setFailed(false) } }, () => { if (on) setFailed(true) }); return () => { on = false } }, [tongue])
  const list = useMemo(() => (book ? findEntries(book, said, part) : []), [book, said, part])
  const tables = book && (!part || part === 'tables') && !said ? book.tables : []
  const shown = book?.entries.find((e) => e.id === id)
  const table = book?.tables.find((x) => x.id === id)
  const go = (next: string | null) => { setId(next); if (next) onEntry?.(next, tongue) }
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { body.current?.scrollTo({ top: 0 }); box.current?.querySelector('nav [aria-current]')?.scrollIntoView({ block: 'nearest' }) }, [id, book])
  const nameOf = (p: string) => book?.parts.find((x) => x.id === p)?.name ?? ''
  return (
    <dialog ref={box} className="settings dictionary" aria-labelledby="dictionary-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header>
        <h2 id="dictionary-title" tabIndex={-1}>{book?.title ?? t.dictionary}</h2>
        <select aria-label={t.language} value={tongue} onChange={(e) => { const next = e.target.value as Tongue; setTongue(next); if (id) onEntry?.(id, next) }}>{Object.entries(TONGUES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button>
      </header>
      {failed && <p role="alert" className="error">{t.noDictionary}</p>}
      {book && <div className={id ? 'pages one' : 'pages'}>
        <nav aria-label={t.entries}>
          <input type="search" value={said} onChange={(e) => setSaid(e.target.value)} placeholder={t.findTerm} aria-label={t.findTerm} />
          <select aria-label={t.subject} value={part} onChange={(e) => setPart(e.target.value)}><option value="">{t.everything}</option>{book.parts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}<option value="tables">{t.tables}</option></select>
          <ul>
            {part !== 'tables' && list.map((e, i) => <li key={e.id}>
              {!said && !part && e.part !== list[i - 1]?.part && <h3>{nameOf(e.part)}</h3>}
              <button type="button" aria-current={e.id === id || undefined} onClick={() => go(e.id)}>{e.names[0]}</button>
            </li>)}
            {tables.length > 0 && <li><h3>{t.tables}</h3></li>}
            {tables.map((x) => <li key={x.id}><button type="button" aria-current={x.id === id || undefined} onClick={() => go(x.id)}>{x.title}</button></li>)}
            {!list.length && part !== 'tables' && <li>{t.nothing}</li>}
          </ul>
        </nav>
        <div className="entry" ref={body}>
          {id && <button type="button" className="to-list" onClick={() => go(null)}>← {t.entries}</button>}
          {shown && <article key={`${shown.id}-${tongue}`}>
            <h3>{shown.names[0]}</h3>
            {shown.names.length > 1 && <p className="also">{shown.names.slice(1).join(', ')}</p>}
            {shown.info && <p className="also">{shown.info}</p>}
            <Person entry={shown} />
            {shown.text.split('\n').map((p, i) => <p key={i}>{p.split('*').map((s, k) => (k % 2 ? <em key={k}>{s}</em> : s))}</p>)}
            {shown.match && <h4>{shown.match}</h4>}
            {shown.start && <Study entry={shown} tongue={tongue} />}
            <Words entry={shown} />
            {shown.wiki && <p className="also"><a href={shown.wiki.url} target="_blank" rel="noopener">Wikipedia: {shown.wiki.title}</a></p>}
          </article>}
          {table && <article>
            <h3>{table.title}</h3>
            <div className="wide"><table><thead><tr>{table.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((x, k) => <td key={k}>{x}</td>)}</tr>)}</tbody></table></div>
            {table.note && <p>{table.note}</p>}
          </article>}
          {!shown && !table && <article>
            <p>{t.dictionaryLead(book.entries.length)}</p>
            <p className="controls">
              {onOpen && <button type="button" onClick={() => onOpen(`dictionary/${book.epub}`, book.title)}>{t.asBook}</button>}
              <a href={`dictionary/${book.epub}`} download>EPUB</a> <a href={`dictionary/${book.markdown}`} download>Markdown</a>
            </p>
            <p className="also">{book.source}</p>
          </article>}
        </div>
      </div>}
    </dialog>
  )
}

/** The photo of a player with its licence, and the lines of the card. */
function Person({ entry: { photo, card, names } }: { entry: Entry }) {
  if (!photo && !card) return null
  return (
    <div className="person">
      {photo && <figure><img src={`dictionary/${photo.src}`} alt={names[0]} /><figcaption><a href={photo.page} target="_blank" rel="noopener">{[photo.author, photo.licence].filter(Boolean).join(', ')}</a></figcaption></figure>}
      {card && <dl>{card.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>}
    </div>
  )
}
/** How it is said in each language; a person whose name is written alike in all of them needs no table. */
function Words({ entry: { said = [], part } }: { entry: Entry }) {
  const person = part === 'champion' || part === 'player'
  if (!said.length || (person && new Set(said.map((s) => s.names[0])).size < 2)) return null
  return (
    <dl className="tongues" aria-label={t.inLanguages}>
      {said.map((s) => <div key={s.language}>
        <dt>{FOUR[s.language]}</dt>
        <dd lang={s.language}>{(person ? s.names.slice(0, 1) : s.names).join(', ')}{s.means && <span className="means"> {t.means(s.names.length > 1 || s.word !== s.names[0] ? s.word! : '', s.means.replaceAll('*', ''))}</span>}</dd>
      </div>)}
    </dl>
  )
}

/** The line of an entry on a board: it is played with the buttons or the arrows, and any other move can be tried from it. */
function Study({ entry, tongue }: { entry: Entry; tongue: Tongue }) {
  const line = useMemo(() => { const c = new Chess(entry.start); return (entry.line ?? []).map((san) => { const m = c.move(san); return { san: m.san, from: m.from as string, to: m.to as string, fen: c.fen() } }) }, [entry])
  // A game is seen from its beginning; an opening where it is defined.
  const [at, setAt] = useState(entry.part === 'game' || entry.match ? 0 : entry.shown ?? 0)
  const [tried, setTried] = useState<Move[]>([])
  const [flipped, setFlipped] = useState(false)
  const now = tried.at(-1) ?? line[at - 1] ?? null
  const fen = now?.fen ?? entry.start!
  const step = (by: number) => { if (tried.length) { setTried(by < 0 ? tried.slice(0, -1) : tried); return } setAt(Math.max(0, Math.min(line.length, at + by))) }
  const first = entry.start!.split(' ')
  const ply = (Number(first[5] ?? 1) - 1) * 2 + (first[1] === 'b' ? 1 : 0)
  const number = (i: number, begins: boolean) => { const p = ply + i; return p % 2 === 0 ? `${p / 2 + 1}.` : begins ? `${(p + 1) / 2}…` : '' }
  const word = (san: string) => (tongue in LETTERS ? spell(san, tongue) : san)
  const play = (m: Move) => { if (!tried.length && line[at]?.san === m.san) setAt(at + 1); else setTried([...tried, m]) }
  const icon = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
  return (
    <div className="study" onKeyDown={(e) => { if ((e.target as HTMLElement).closest('input, select')) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1) } }}>
      <Board fen={fen} flipped={flipped} last={now ? { from: now.from, to: now.to } : null} onMove={play} />
      <div className="controls">
        <button type="button" aria-label={t.start} title={t.start} disabled={!at && !tried.length} onClick={() => { setTried([]); setAt(0) }}>{icon('M7 5v14M19 5l-9 7 9 7z')}</button>
        <button type="button" aria-label={t.previous} title={t.previous} disabled={!at && !tried.length} onClick={() => step(-1)}>{icon('M16 5l-9 7 9 7z')}</button>
        <button type="button" aria-label={t.next} title={t.next} disabled={!!tried.length || at >= line.length} onClick={() => step(1)}>{icon('M8 5l9 7-9 7z')}</button>
        <button type="button" aria-label={t.end} title={t.end} disabled={!!tried.length || at >= line.length} onClick={() => setAt(line.length)}>{icon('M17 5v14M5 5l9 7-9 7z')}</button>
        <button type="button" aria-label={t.flip} title={t.flip} onClick={() => setFlipped(!flipped)}>{icon('M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4')}</button>
        <a href={`https://lichess.org/analysis/standard/${fen.replaceAll(' ', '_')}`} target="_blank" rel="noopener">Lichess</a>
      </div>
      {line.length > 0 && <p className="line">{line.map((m, i) => <span key={i}>{number(i, !i)}<button type="button" aria-current={(!tried.length && at === i + 1) || undefined} onClick={() => { setTried([]); setAt(i + 1) }}>{word(m.san)}</button> </span>)}{entry.result}</p>}
      {tried.length > 0 && <p className="line tried">{t.yours}: {tried.map((m, i) => `${number(at + i, !i)}${word(m.san)}`).join(' ')} <button type="button" className="plain" onClick={() => setTried([])}>{t.returnLine}</button></p>}
    </div>
  )
}
