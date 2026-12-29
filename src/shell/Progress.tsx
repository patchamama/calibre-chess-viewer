import { useSyncExternalStore } from 'react'
import { t } from '../i18n'
import { taking as job, type Taking } from './download'

export const useTaking = () => useSyncExternalStore(job.subscribe, job.now, job.now)

/** How much of a book has come, and what to do with it. */
export const Progress = ({ taking: { book, come, whole, stopped, why, link }, onGoOn }: { taking: Taking; onGoOn: () => void }) => stopped === 'failed' ? (
  <span className="taking">
    <small role="status">{!link && `${t.cut} `}{why}</small>
    {link ? <a className="button" href={link} target="_blank" rel="noreferrer">{t.takeThere}</a> : <button type="button" className="main" onClick={onGoOn}>{t.goOn}</button>}
    <button type="button" onClick={job.stop}>{t.close}</button>
  </span>
) : (
  <span className="taking">
    <progress value={whole ? come / whole : undefined} max={1} aria-label={book.title} /> <small>{t.megas(come, whole)}{stopped === 'waiting' && ` ${t.waiting}`}</small>{' '}
    <button type="button" onClick={job.stop}>{t.stop}</button>
  </span>
)
