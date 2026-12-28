import { useCallback, useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import type { FromText, ToText } from '../chess/protocol'
import { addBook, removeBook, type BookCard } from '../server/store'
import { Panel, type Chosen } from './Panel'
import { Shelf } from './Shelf'
import { useDiagrams } from './useDiagrams'

/** `#epub=<address>`: a book of this same site, opened by a link. An address of another site is not read. */
export function epubInHash(hash: string, here: string): string | null {
  const given = /^#epub=(.+)/.exec(hash)?.[1]
  if (!given) return null
  try {
    const url = new URL(decodeURIComponent(given), here)
    return url.origin === new URL(here).origin && /\.epub$/i.test(url.pathname) ? url.href : null
  } catch { return null }
}

const bookInHash = () => Number(/^#book=(\d+)/.exec(location.hash)?.[1]) || null

export function App() {
  const [open, setOpen] = useState(bookInHash)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [change, setChange] = useState(0)
  useEffect(() => {
    const go = () => setOpen(bookInHash())
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  const add = useCallback(async (read: () => Promise<Uint8Array>, name: string) => {
    setBusy(true)
    setError(null)
    try { location.hash = `book=${(await addBook(await read(), name)).id}` } catch (e) { setError((e as Error).message) }
    setBusy(false)
    setChange((n) => n + 1)
  }, [])
  const addFile = useCallback((file: File) => add(async () => new Uint8Array(await file.arrayBuffer()), file.name), [add])
  const addFrom = useCallback((url: string, name: string) => add(async () => {
    const answer = await fetch(url)
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`)
    return new Uint8Array(await answer.arrayBuffer())
  }, name), [add])
  const addSample = () => addFrom('sample.epub', 'sample.epub')
  useEffect(() => {
    const go = () => {
      const url = epubInHash(location.hash, location.href)
      if (!url) return
      // Taken from the address first: going back must not add the book again.
      history.replaceState(null, '', location.pathname + location.search)
      void addFrom(url, decodeURIComponent(url.split('/').pop()!))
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

  if (open) return <Reader key={open} id={open} />
  return <Shelf busy={busy} error={error} change={change} onFile={addFile} onSample={addSample} onOpen={(b: BookCard) => { location.hash = `book=${b.id}` }} onRemove={async (b) => { await removeBook(b.id); setChange((n) => n + 1) }} />
}

function Reader({ id }: { id: number }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [page, setPage] = useState<Extract<FromText, { chessViewer: 'games' }> | null>(null)
  const [chosen, setChosen] = useState<Chosen | null>(null)
  const [shown, setShown] = useState(true)

  const send = useCallback((message: ToText) => frame.current?.contentWindow?.postMessage(message, location.origin), [])
  const { hear: hearDiagram, ...diagrams } = useDiagrams(send, shown)

  useEffect(() => {
    const hear = (event: MessageEvent<FromText>) => {
      if (event.source !== frame.current?.contentWindow || !event.data?.chessViewer) return
      const m = event.data
      hearDiagram(m)
      if (m.chessViewer === 'closed') location.hash = ''
      // A new page keeps what is on the board: its games are chosen when one is pressed.
      else if (m.chessViewer === 'games') { setPage(m); setChosen((c) => (c ? { ...c, onPage: false } : c)) }
      else if (m.chessViewer !== 'redrawn' && m.chessViewer !== 'evaluate') { setChosen({ message: m, onPage: true, at: Date.now() }); setShown(true) }
    }
    window.addEventListener('message', hear)
    return () => window.removeEventListener('message', hear)
  }, [hearDiagram])
  const show = useCallback((game: number, node: string | null) => send({ chessViewer: 'show', game, node }), [send])

  return (
    <div className={shown ? 'reader' : 'reader alone'}>
      <iframe ref={frame} title={t.title} src={`read/index.html#book_id=${id}&fmt=EPUB&library_id=books&mode=read_book`} allow="fullscreen; clipboard-write" />
      {shown && <Panel page={page} chosen={chosen} diagrams={diagrams} onShow={show} onHide={() => setShown(false)} />}
      {!shown && <button type="button" className="show-board" onClick={() => setShown(true)}>{t.show}</button>}
    </div>
  )
}
