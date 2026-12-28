import { findTerms, type Term } from '../chess/terms'

/** The numbered calls to the dictionary: a wrapper of the word whose number is not text of the book, so nothing that counts its letters changes. */
export const TERMS_STYLE = `a.cv-term.cv-term.cv-term{color:inherit!important;font-weight:inherit!important;text-decoration:none!important;cursor:help}
a.cv-term::after{content:attr(data-n);font:700 .62em/1 system-ui,sans-serif;vertical-align:super;margin-left:.12em;padding:0 .3em;border-radius:.6em;background:color-mix(in srgb,#2f7fb5 22%,transparent);color:#1f6a9c}
:root[data-cv-night] a.cv-term::after{color:#9ccdf0}`

const SKIP = 'a, h1, h2, h3, h4, h5, h6, script, style, .cv-move, sup, sub, code, table'
export function unmark(root: ParentNode) {
  for (const a of root.querySelectorAll<HTMLElement>('a.cv-term')) { const home = a.parentNode!; a.replaceWith(...a.childNodes); home.normalize() }
}
/** Marks the first time of each term in each chapter, and numbers them from 1 in each. */
export function markTerms(root: HTMLElement, terms: Term[]): number {
  unmark(root)
  if (!terms.length) return 0
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  const chapters: { node: Text; at: number }[][] = [[]]
  let length = 0
  const texts = ['']
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n instanceof Element) {
      // A chapter begins with its heading; those that follow at once are part of it.
      if (/^H[12]$/i.test(n.tagName) && texts.at(-1)!.trim()) { chapters.push([]); texts.push(''); length = 0 }
      else if (/^(P|DIV|LI|H\d|TD|BLOCKQUOTE|BR)$/i.test(n.tagName)) { texts[texts.length - 1] += '\n'; length++ }
      continue
    }
    const node = n as Text
    if (node.parentElement?.closest(SKIP)) { texts[texts.length - 1] += '\u0001'; length++; continue }
    chapters.at(-1)!.push({ node, at: length })
    texts[texts.length - 1] += node.data
    length += node.data.length
  }
  let count = 0
  chapters.forEach((nodes, k) => {
    const found = findTerms(texts[k], terms).flatMap((f) => {
      const home = nodes.find(({ node, at }) => at <= f.start && f.end <= at + node.data.length)
      return home ? [{ ...f, home }] : []
    })
    count += found.length
    // From the end, so that the places before it stay as they were.
    found.map((f, i) => ({ ...f, n: i + 1 })).reverse().forEach(({ id, start, end, home, n }) => {
      const word = home.node.splitText(start - home.at)
      word.splitText(end - start)
      const a = document.createElement('a')
      a.className = 'cv-term'
      a.dataset.calibreRangeWrapper = 'term'
      a.dataset.term = id
      a.dataset.n = String(n)
      a.tabIndex = 0
      a.setAttribute('role', 'button')
      word.replaceWith(a)
      a.append(word)
    })
  })
  return count
}

/** The small window over a term. `more` opens the whole entry. */
export function watchTerms(termOf: (id: string) => Term | undefined, words: () => { more: string; close: string }, more: (id: string) => void) {
  const box = document.createElement('div')
  box.setAttribute('role', 'tooltip')
  box.style.cssText = 'position:fixed;z-index:2147483645;display:none;box-sizing:border-box;width:min(320px,calc(100vw - 16px));padding:11px 13px;border-radius:10px;background:#fff;color:#16231e;border:1px solid #9bbdd4;box-shadow:0 8px 28px #0005;font:400 14px/1.45 system-ui,sans-serif;text-align:left;text-indent:0'
  let on: HTMLElement | null = null
  let timer = 0
  const hide = () => { window.clearTimeout(timer); on = null; box.style.display = 'none' }
  const show = (a: HTMLElement) => {
    window.clearTimeout(timer)
    const term = termOf(a.dataset.term!)
    if (!term || on === a) return
    on = a
    const name = document.createElement('strong')
    name.textContent = term.names[0]
    const said = document.createElement('p')
    said.textContent = term.short
    said.style.cssText = 'margin:4px 0 9px;color:inherit;font:inherit;text-align:left;text-indent:0'
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = words().more
    button.style.cssText = 'font:600 13px/1 system-ui,sans-serif;padding:7px 12px;border-radius:6px;border:0;background:#1f6a9c;color:#fff;cursor:pointer'
    button.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const { id } = term; hide(); more(id) })
    box.replaceChildren(name, said, button)
    if (box.parentNode !== document.documentElement) document.documentElement.appendChild(box)
    box.style.display = 'block'
    const at = [...a.getClientRects()].find((r) => r.width) ?? a.getBoundingClientRect()
    const above = at.top - box.offsetHeight - 6
    box.style.left = `${Math.max(8, Math.min(at.left + at.width / 2 - box.offsetWidth / 2, window.innerWidth - box.offsetWidth - 8))}px`
    box.style.top = `${above >= 4 ? above : Math.min(at.bottom + 6, window.innerHeight - box.offsetHeight - 4)}px`
  }
  const of = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>('a.cv-term') ?? null
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return
    const a = of(e)
    if (a) show(a)
    else if (on && !box.contains(e.target as Node)) { window.clearTimeout(timer); timer = window.setTimeout(hide, 250) }
    else window.clearTimeout(timer)
  }, true)
  document.addEventListener('focusin', (e) => { const a = of(e); if (a?.matches(':focus-visible')) show(a) }, true)
  document.addEventListener('scroll', hide, true)
  // With a mouse the word opens the entry; with a finger, first the small window. calibre must not turn the page.
  let touch = false
  document.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch' }, true)
  for (const name of ['click', 'touchstart', 'touchend'] as const) document.addEventListener(name, (e) => {
    if (box.contains(e.target as Node)) { if (name !== 'click') e.stopPropagation(); return }
    const a = of(e)
    if (!a) { if (name === 'click' || (name === 'touchend' && on)) hide(); return }
    e.stopPropagation()
    if (name !== 'click') return
    e.preventDefault()
    if (touch) show(a)
    else { hide(); more(a.dataset.term!) }
  }, true)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && on) { hide(); e.stopImmediatePropagation(); e.preventDefault() }
    const a = of(e)
    if (a && e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); hide(); more(a.dataset.term!) }
  }, true)
  return hide
}
