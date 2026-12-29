import { useSyncExternalStore } from 'react'

/** A narrow and high screen: the board goes under the text. The same words are in styles.css. */
export const STACKED = '(max-width: 760px) and (min-height: 501px)'
/** A phone, held in either way. */
export const SMALL = '(max-width: 760px), (max-height: 500px)'

export function useScreen(query: string): boolean {
  return useSyncExternalStore((changed) => {
    const m = window.matchMedia(query)
    m.addEventListener('change', changed)
    return () => m.removeEventListener('change', changed)
  }, () => window.matchMedia(query).matches, () => false)
}
