import { useState } from 'react'
import { t } from '../i18n'
import { addressOf, ByHand, type FreeBook } from './library'

/** Copies what a field shows. Pages without https have no clipboard: there the field itself does it. */
export async function copyFrom(field: HTMLInputElement): Promise<boolean> {
  field.select()
  try { if (navigator.clipboard) { await navigator.clipboard.writeText(field.value); return true } } catch { /* the old way */ }
  return document.execCommand('copy')
}

/** The address of a book, to be copied, and its file, to be kept. */
export function Link({ book }: { book: FreeBook }) {
  const [url, setUrl] = useState<string | null>(null)
  const [said, setSaid] = useState('')
  const open = async () => {
    if (url !== null || said) { setUrl(null); setSaid(''); return }
    setSaid(t.looking)
    try { setUrl((await addressOf(book, new AbortController().signal)).link); setSaid('') } catch (e) { if (e instanceof ByHand) { setUrl(e.link); setSaid('') } else setSaid(`${t.freeError} (${(e as Error).message})`) }
  }
  return <>
    <button type="button" className="icon" aria-expanded={url !== null} onClick={open} aria-label={`${t.linkOf}: ${book.title}`} title={t.linkOf}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" /></svg>
    </button>
    {url !== null && <span className="link-of">
      <input readOnly value={url} aria-label={t.linkOf} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" onClick={async (e) => setSaid(await copyFrom(e.currentTarget.previousElementSibling as HTMLInputElement) ? t.copied : t.copyByHand)}>{t.copy}</button>
      <a className="button" href={url} download={`${book.title}.epub`} target="_blank" rel="noreferrer">{t.takeFile}</a>
    </span>}
    {said && <small role="status">{said}</small>}
  </>
}
