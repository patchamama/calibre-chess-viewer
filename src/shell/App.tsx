import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { lang, t } from '../i18n'
import type { FromText, ToText } from '../chess/protocol'
import { addBook, getBook, removeBook, type BookCard } from '../server/store'
import { Games, type Written } from './Games'
import { Ready } from './Ready'
import { Panel, type Chosen, type Steer } from './Panel'
import { Shelf } from './Shelf'
import { Divider } from './Divider'
import type { Mode } from '../chess/looks'
import { Dialog } from './Dialog'
import { Dictionary, dictionaryOf, entryInHash, termsOf, type Tongue } from './Dictionary'
import { Downloads } from './Downloads'
import { narrator, Player } from './Player'
import { Voice } from './Voice'
import { useVoice, type VoiceChange } from './useVoice'
import type { VoiceSettings } from '../voice/api'
import { Picture } from './Picture'
import { Settings } from './Settings'
import { VERSION } from '../version'
import { useTitle } from './title'
import { taking as job } from './download'
import { lentBook } from './ownLibrary'
import { ENDING } from '../convert/toEpub'
import { useTaking } from './Progress'
import type { FreeBook } from './library'
import { diagramLook, styleFrom, useDiagrams } from './useDiagrams'
import { FIRST, useOptions, type Change, type Options } from './useOptions'
import { SMALL, STACKED, useScreen } from './screen'

/** `#epub=<address>`: a book of this same site, opened by a link. An address of another site is not read. */
export function epubInHash(hash: string, here: string): string | null {
  const given = /^#epub=(.+)/.exec(hash)?.[1]
  if (!given) return null
  try {
    const url = new URL(decodeURIComponent(given), here)
    return url.origin === new URL(here).origin && /\.(epub|mobi|azw3?|prc|fb2)$/i.test(url.pathname) ? url.href : null
  } catch { return null }
}

type As = 'read' | 'aloud' | 'video'
/** `#book=3`, `#book=3&as=aloud` (read aloud in the text) or `#book=3&as=video` (it plays by itself, with the board). */
const inHash = () => { const m = /^#book=(\d+)(?:&as=(aloud|video))?/.exec(location.hash); return m ? { id: Number(m[1]), as: (m[2] ?? 'read') as As } : null }

export function App() {
  const [open, setOpen] = useState(inHash)
  const [looked, setLooked] = useState(() => entryInHash(location.hash))
  const [options, setOptions, mode] = useOptions()
  const [voice, setVoice] = useVoice()
  const [taking, setTaking] = useState<BookCard | null>(null)
  const leave = useCallback(() => { location.hash = '' }, [])
  const [setting, setSetting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [change, setChange] = useState(0)
  const coming = useTaking()
  useTitle(open ? null : busy ? t.opening : coming ? coming.book.title : '', !busy && coming?.whole ? coming.come / coming.whole : undefined)
  // A book that comes while another is read goes to the shelf.
  const reading = useRef(false)
  useEffect(() => { reading.current = !!open }, [open])
  useEffect(() => {
    const go = () => { setOpen(inHash()); setLooked(entryInHash(location.hash)) }
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  const add = useCallback(async (read: () => Promise<Uint8Array>, name: string) => {
    setBusy(true)
    setError(null)
    try { const { id } = await addBook(await read(), name); if (!reading.current) location.hash = `book=${id}` } catch (e) { setError((e as Error).message) }
    setBusy(false)
    setChange((n) => n + 1)
  }, [])
  const addFile = useCallback((file: File) => add(async () => new Uint8Array(await file.arrayBuffer()), file.name), [add])
  const done = useCallback((bytes: Uint8Array, name: string) => add(async () => bytes, name), [add])
  const addFree = useCallback((book: FreeBook) => { setError(null); void job.start(book, done) }, [done])
  const addFrom = useCallback((url: string, name: string) => addFree({ id: url, title: name.replace(ENDING, ''), author: '', year: '', lang: '', cover: '', file: url }), [addFree])
  const goOn = useCallback(() => { void job.resume(done) }, [done])
  // What was left half taken when the page was closed goes on by itself.
  useEffect(() => { if (!epubInHash(location.hash, location.href) && location.hash !== '#lent') goOn() }, [goOn])
  // A book of the program that shows this page in a frame: it takes the place of this address, so that going back leaves the frame.
  useEffect(() => {
    if (location.hash !== '#lent') return
    history.replaceState(null, '', location.pathname + location.search)
    setBusy(true)
    lentBook().then(({ bytes, name }) => addBook(bytes, name)).then(({ id }) => location.replace(`#book=${id}&lent`), (e) => setError((e as Error).message)).finally(() => { setBusy(false); setChange((n) => n + 1) })
  }, [])
  const addSample = () => addFrom('sample.epub', 'sample.epub')
  useEffect(() => {
    const go = () => {
      const url = epubInHash(location.hash, location.href)
      if (!url) return
      // Taken from the address first: going back must not add the book again.
      history.replaceState(null, '', location.pathname + location.search)
      addFrom(url, decodeURIComponent(url.split('/').pop()!))
    }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [addFrom])

  useEffect(() => {
    const over = (e: DragEvent) => e.preventDefault()
    const drop = (e: DragEvent) => { e.preventDefault(); const file = e.dataTransfer?.files[0]; if (file) void addFile(file) }
    window.addEventListener('dragover', over)
    window.addEventListener('drop', drop)
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('drop', drop) }
  }, [addFile])

  const kept = styleFrom(localStorage.getItem('diagrams'))
  if (open?.as === 'video') return <>
    <Rough />
    <Ready key={open.id} id={open.id}><Player id={open.id} options={options} voice={voice} onVoice={setVoice} onSettings={() => setSetting(true)} onClose={leave} /></Ready>
    {setting && <Settings mode={mode} options={options} onChange={setOptions} onClose={() => setSetting(false)}><Voice voice={voice} onChange={setVoice} /></Settings>}
  </>
  if (open) return <Ready key={open.id} id={open.id}><Reader id={open.id} aloud={open.as === 'aloud'} mode={mode} options={options} onOptions={setOptions} voice={voice} onVoice={setVoice} /></Ready>
  return <>
    <Rough />
    {setting && <Settings mode={mode} options={options} onChange={setOptions} onClose={() => setSetting(false)}><Voice voice={voice} onChange={setVoice} /></Settings>}
    {taking && <Dialog title={taking.title} onClose={() => setTaking(null)}><Downloads id={taking.id} style={kept} look={diagramLook(kept, options, mode)} letters={options.letters} old={options.old} voice={voice} onVoice={setVoice} /><Voice voice={voice} onChange={setVoice} /></Dialog>}
    {looked && <Dictionary tongue={looked.tongue ?? lang} entry={looked.id} onClose={() => { if (entryInHash(location.hash)) leave() }} onEntry={(id, l) => { history.replaceState(null, '', `#dictionary=${id}&lang=${l}`) }} onOpen={(url, title) => { leave(); addFrom(url, title) }} />}
    <Shelf onDictionary={() => { location.hash = 'dictionary' }} onBook={addFree} onGoOn={goOn} onTake={setTaking} options={options} onOptions={setOptions} onSettings={() => setSetting(true)} busy={busy} error={error} change={change} onFile={addFile} onSample={addSample} onOpen={(b: BookCard, as?: As) => { if (as) narrator.unlock(); location.hash = `book=${b.id}${as && as !== 'read' ? `&as=${as}` : ''}` }} onRemove={async (b) => { await removeBook(b.id); setChange((n) => n + 1) }} />
  </>
}

/** Makes the lines of the sketch tremble. */
const Rough = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter></svg>

function Reader({ id, aloud, mode, options, onOptions, voice, onVoice }: { id: number; aloud: boolean; mode: Mode; options: Options; onOptions: Change; voice: VoiceSettings; onVoice: VoiceChange }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [page, setPage] = useState<Extract<FromText, { chessViewer: 'games' }> | null>(null)
  const [chosen, setChosen] = useState<Chosen | null>(null)
  // A book that another program lends may be of anything: the board waits for a move to be pressed, or for its button.
  const [shown, setShown] = useState(() => !location.hash.endsWith('&lent'))
  const steer = useRef<Steer | null>(null)
  const stacked = useScreen(STACKED)
  const small = useScreen(SMALL)
  // A phone has no room for a window over the text.
  const beside = shown && (small || !options.floating)
  const share = stacked ? 'tall' : 'split'
  const [term, setTerm] = useState<string | null>(null)
  const [large, setLarge] = useState<{ file: Blob; name: string } | null>(null)
  const [setting, setSetting] = useState(false)
  const [written, setWritten] = useState<{ games: Written[] | null; first: number } | null>(null)
  const [title, setTitle] = useState('')
  useEffect(() => { getBook(id).then((b) => setTitle(b?.title ?? ''), () => {}) }, [id])
  useTitle(title || null)

  const send = useCallback((message: ToText) => frame.current?.contentWindow?.postMessage(message, location.origin), [])
  const { hear: hearDiagram, ...diagrams } = useDiagrams(id, send, shown, options, mode)

  // The dictionary of the language of the book; of a book in another language, that of the page.
  const tongue: Tongue = page?.language ?? lang
  useEffect(() => {
    if (!page) return
    if (options.terms === 'off') { send({ chessViewer: 'terms', terms: [], words: { more: '', close: '' } }); return }
    let on = true
    dictionaryOf(tongue).then((b) => { if (on) send({ chessViewer: 'terms', terms: termsOf(b, options.terms), words: { more: t.enlarge, close: t.close } }) }, () => {})
    return () => { on = false }
  }, [options.terms, page, send, tongue])

  useEffect(() => {
    const hear = (event: MessageEvent<FromText>) => {
      if (event.source !== frame.current?.contentWindow || !event.data?.chessViewer) return
      const m = event.data
      hearDiagram(m)
      if (m.chessViewer === 'closed') location.hash = ''
      else if (m.chessViewer === 'pgn') setWritten((w) => w && { ...w, games: m.games })
      else if (m.chessViewer === 'step') steer.current?.step(m.game, m.node, m.by)
      else if (m.chessViewer === 'choose') steer.current?.choose(m.key)
      else if (m.chessViewer === 'options') setSetting(true)
      else if (m.chessViewer === 'term') setTerm(m.id)
      else if (m.chessViewer === 'picture') setLarge(m)
      // A new page keeps what is on the board: its games are chosen when one is pressed.
      else if (m.chessViewer === 'games') { setPage(m); setChosen((c) => (c ? { ...c, onPage: false } : c)) }
      else if (m.chessViewer !== 'redrawn' && m.chessViewer !== 'busy' && m.chessViewer !== 'evaluate') { setChosen({ message: m, onPage: true, at: Date.now() }); setShown(true) }
    }
    window.addEventListener('message', hear)
    return () => window.removeEventListener('message', hear)
  }, [hearDiagram])
  /** The keys go back to the text. */
  const toText = useCallback(() => {
    const page = frame.current?.contentDocument
    const text = [...(page?.querySelectorAll('iframe') ?? [])].find((f) => f.offsetWidth)
    ;(text?.contentWindow ?? frame.current?.contentWindow)?.focus()
  }, [])
  useEffect(() => {
    // With the keys on the board, those that turn the page still do.
    const press = (e: KeyboardEvent) => {
      if (!/^(PageUp|PageDown)$/.test(e.key) || (e.target as HTMLElement).closest('dialog, select, input, textarea')) return
      e.preventDefault()
      toText()
      send({ chessViewer: 'key', key: e.key })
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [send, toText])
  // Opened to be heard: calibre's Read aloud starts with the first page.
  const started = useRef(!aloud)
  useEffect(() => {
    if (started.current || !page) return
    started.current = true
    const timer = setTimeout(() => (frame.current?.contentWindow as unknown as { chessReaderView?: { start_read_aloud: () => void } })?.chessReaderView?.start_read_aloud(), 600)
    return () => clearTimeout(timer)
  }, [page])
  const asking = useCallback((lines: string[], pick: number) => send({ chessViewer: 'asking', lines, pick }), [send])
  const show = useCallback((game: number, node: string | null) => send({ chessViewer: 'show', game, node }), [send])

  return (
    <div className={beside ? 'reader beside' : 'reader alone'} style={{ '--split': options[share] } as CSSProperties}>
      <Rough />
      <iframe ref={frame} title={t.title} src={`read/index.html?v=${VERSION}#book_id=${id}&fmt=EPUB&library_id=books&mode=read_book`} allow="fullscreen; clipboard-write" />
      {beside && <Divider key={share} split={options[share]} first={FIRST[share]} stacked={stacked} onChange={(part) => onOptions({ [share]: part })} />}
      {shown && <Panel small={small} steer={steer} onAsking={asking} page={page} chosen={chosen} diagrams={diagrams} options={options} onOptions={onOptions} onGames={(first) => { setWritten({ games: null, first }); send({ chessViewer: 'pgn', book: title }) }} onSettings={() => setSetting(true)} onShow={show} onHide={() => setShown(false)} />}
      {!shown && <button type="button" className="show-board" onClick={() => setShown(true)}>{t.show}</button>}
      {large && <Picture file={large.file} name={large.name} onClose={() => { setLarge(null); toText() }} />}
      {term && <Dictionary tongue={tongue} entry={term} onClose={() => { setTerm(null); toText() }} />}
      {written && <Games {...written} book={title} onClose={() => { setWritten(null); toText() }} />}
      {setting && <Settings mode={mode} options={options} onChange={onOptions} diagrams={diagrams} onClose={() => { setSetting(false); toText() }}><Voice voice={voice} onChange={onVoice} /><Downloads id={id} style={diagrams.style} look={diagramLook(diagrams.style, options, mode)} letters={options.letters} old={options.old} voice={voice} onVoice={onVoice} /></Settings>}
    </div>
  )
}
