import { useEffect } from 'react'
import { t } from '../i18n'

/** The title of the tab: the open book, or how much of one has come, first of all since a tab shows little. */
export const titleOf = (name: string, part?: number) => [part === undefined ? '' : `${Math.floor(Math.min(1, part) * 100)}%`, name, t.title].filter(Boolean).join(' · ')
export function sayTitle(name: string, part?: number) { document.title = titleOf(name, part) }
/** `null`: another part of the page says it. */
export function useTitle(name: string | null, part?: number) {
  useEffect(() => { if (name !== null) sayTitle(name, part) }, [name, part])
}
