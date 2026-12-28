import { useEffect, useRef, useState, type ReactNode } from 'react'
import { readOld, VERSION } from '../book/oldNotation'
import { t } from '../i18n'
import { getOld, keepOld, openBook } from '../server/store'

/** Before a book opens: when it uses the old notation, its moves are worked out, once. The rest of the books only wait for the look. */
export function Ready({ id, children }: { id: number; children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [part, setPart] = useState(0)
  const stop = useRef<AbortController | null>(null)
  useEffect(() => {
    const c = (stop.current = new AbortController())
    void (async () => {
      const had = await getOld(id)
      if (had?.version !== VERSION) {
        const book = await openBook(id)
        if (book) { book.epub.old = {}; await keepOld(id, await readOld(book.epub, setPart, c.signal)) }
      }
    })().catch((e) => { if (!c.signal.aborted) console.error(e) }).finally(() => { if (stop.current === c) setReady(true) })
    return () => { stop.current = null; c.abort() }
  }, [id])
  if (ready) return children
  return (
    <main className="wait" aria-busy="true">
      {part > 0 && <>
        <h1>{t.oldFound}</h1>
        <p>{t.oldWhat}</p>
        <progress value={part} max={1} aria-label={t.oldFound} />
        <button type="button" onClick={() => stop.current?.abort()}>{t.oldSkip}</button>
      </>}
    </main>
  )
}
