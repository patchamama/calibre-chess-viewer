/** The script that a page starts with; its name changes with each version. */
export const scriptOf = (html: string) => /assets\/index-[\w-]+\.js/.exec(html)?.[0] ?? null

/**
 * Many servers do not say for how long a page may be kept, and phones go on showing an old one. The page
 * asks for itself again, past what is kept, and opens anew when another version was published.
 */
export function keepFresh(mine: string | null = scriptOf(import.meta.url)): void {
  if (!mine) return
  let asked = 0
  const ask = async (first: boolean) => {
    if (Date.now() - asked < 60000) return
    asked = Date.now()
    try {
      const answer = await fetch(location.pathname, { cache: 'reload' })
      const now = answer.ok ? scriptOf(await answer.text()) : null
      // Never in the middle of a book, and only once for each version.
      if (!now || now === mine || sessionStorage.getItem('fresh') === now || (!first && location.hash)) return
      sessionStorage.setItem('fresh', now)
      location.reload()
    } catch { /* without a network the kept page is good */ }
  }
  void ask(true)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void ask(false) })
}
