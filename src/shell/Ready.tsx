import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { readOld, VERSION } from '../book/oldNotation'
import { t } from '../i18n'
import { getOld, keepOld, openBook } from '../server/store'
import { OldBook } from './oldBook'
import { sayTitle } from './title'

/** Before a book opens: when it uses the old notation, its moves are worked out, once. The rest of the books only wait for the look. */
export function Ready({ id, children }: { id: number; children: ReactNode }) {
  const [state, setState] = useState<{ told: number; left: number; skipped: boolean } | null>(null)
  const [part, setPart] = useState(0)
  const [turn, setTurn] = useState(0)
  const stop = useRef<AbortController | null>(null)
  useEffect(() => {
    const c = (stop.current = new AbortController())
    let skipped = false
    void (async () => {
      const had = await getOld(id)
      if (had?.version === VERSION) return had
      const book = await openBook(id)
      if (!book) return null
      book.epub.old = {}
      const old = await readOld(book.epub, (p) => { setPart(p); sayTitle(book.card.title, p) }, c.signal)
      await keepOld(id, old)
      return old
    })().catch((e) => { skipped = c.signal.aborted; if (!skipped) console.error(e); return null })
      .then((old) => { if (stop.current === c) setState({ told: old?.told ?? 0, left: old?.left ?? 0, skipped }) })
    return () => { stop.current = null; c.abort() }
  }, [id, turn])
  const convert = useCallback(() => { setPart(0.001); setState(null); setTurn((n) => n + 1) }, [])
  const old = useMemo(() => state && { ...state, convert }, [state, convert])
  if (old) return <OldBook value={old}>{children}</OldBook>
  return (
    <main className="wait" aria-busy="true">
      {part > 0 && <>
        <h1>{t.oldFound}</h1>
        <p>{t.oldWhat}</p>
        <progress value={part} max={1} aria-label={t.oldFound} />
        <p className="part">{Math.floor(part * 100)}%</p>
        <button type="button" onClick={() => stop.current?.abort()}>{t.oldSkip}</button>
      </>}
    </main>
  )
}
