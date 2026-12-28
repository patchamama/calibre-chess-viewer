import { useSyncExternalStore } from 'react'
import { t } from '../i18n'
import { taking as job, type Taking } from './download'

export const useTaking = () => useSyncExternalStore(job.subscribe, job.now)

/** How much of a book has come, and what to do with it. */
export const Progress = ({ taking: { book, come, whole, stopped } }: { taking: Taking }) => (
  <span className="taking">
    <progress value={whole ? come / whole : undefined} max={1} aria-label={book.title} /> <small>{t.megas(come, whole)}{stopped === 'waiting' && ` ${t.waiting}`}</small>{' '}
    <button type="button" onClick={job.stop}>{t.stop}</button>
  </span>
)
