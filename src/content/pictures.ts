import type { FromText } from '../chess/protocol'

/** The pictures of a page: those that fill it are shown at half their size, and each one can be opened large. */
type Picture = HTMLImageElement | SVGSVGElement
interface Size { width: number; height: number }

export const PICTURES_STYLE = `a.cv-zoom{position:fixed;width:30px;height:30px;box-sizing:border-box;border-radius:7px;cursor:pointer;background:#fffd url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231f3b4d' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5 21 21M10.5 7.8v5.4M7.8 10.5h5.4'/%3E%3C/svg%3E") center/20px no-repeat;border:1px solid #1f3b4d66;box-shadow:0 1px 5px #0004}
a.cv-zoom:hover{border-color:#1f3b4d}a.cv-zoom:focus-visible{outline:3px solid #2e8b6f;outline-offset:1px}img.cv-large{cursor:zoom-in}`

/** Whether a picture takes the whole page, or nearly. */
export const fills = (shown: Size, page: Size) => shown.height >= page.height * 0.72 || (shown.width >= page.width * 0.8 && shown.height >= page.height * 0.42)
/** The letters and signs that some books have as pictures are not to be looked at. */
export const worthSeeing = (shown: Size) => shown.width >= 80 && shown.height >= 60

/** Where the sign of a picture goes: on its corner, or beside a diagram, whose corners have pieces. Null when it is not on the screen. */
export function signAt(r: { left: number; top: number; right: number; bottom: number }, page: Size, diagram: boolean): { left: number; top: number } | null {
  if (r.right <= 0 || r.left >= page.width || r.bottom <= 0 || r.top >= page.height) return null
  const beside = diagram && r.right + 38 <= page.width
  const left = beside ? r.right + 5 : r.right - 35
  const top = Math.max(r.top + (beside ? 0 : 5), 4)
  return left < 0 || left + 30 > page.width || top + 30 > Math.min(r.bottom, page.height) ? null : { left, top }
}

/** The styles that the book gave to the pictures that were made smaller. */
const before = new WeakMap<Element, string | null>()
export const isHalved = (p: Element) => before.has(p)
export function halve(p: Picture) {
  if (before.has(p)) return
  const r = p.getBoundingClientRect()
  let block = p.parentElement
  while (block && block !== document.body && getComputedStyle(block).display === 'inline') block = block.parentElement
  if (!r.width || !fills(r, { width: Math.min(block?.clientWidth || window.innerWidth, window.innerWidth), height: window.innerHeight })) return
  before.set(p, p.getAttribute('style'))
  // It is by itself in its page, so it goes in the middle.
  for (const [name, value] of Object.entries({ width: `${Math.round(r.width / 2)}px`, height: p instanceof SVGSVGElement ? `${Math.round(r.height / 2)}px` : 'auto', 'min-width': '0', 'min-height': '0', 'max-width': '100%', display: 'block', 'margin-left': 'auto', 'margin-right': 'auto' })) p.style.setProperty(name, value, 'important')
}
export function unhalve(p: Picture) {
  if (!before.has(p)) return
  const style = before.get(p)!
  before.delete(p)
  if (style === null) p.removeAttribute('style')
  else p.setAttribute('style', style)
}

/** Its file, to be shown out of this frame, which has its own addresses. */
async function fileOf(p: Picture): Promise<Blob | null> {
  const src = p instanceof HTMLImageElement ? p.currentSrc || p.src : p.querySelector('image')?.href.baseVal
  return src ? fetch(src).then((r) => r.blob(), () => null) : null
}
export async function enlarge(p: Picture, say: (m: FromText) => void) {
  const file = await fileOf(p)
  if (file) say({ chessViewer: 'picture', file, name: (p instanceof HTMLImageElement && (p.alt || p.title)) || '' })
}

/** Puts a sign on each picture of the page that is on the screen. They are out of the text, whose places calibre counts. */
export function signs(link: (className: string, open: (e: MouseEvent) => void) => HTMLAnchorElement, say: (m: FromText) => void, words: () => string) {
  const layer = document.createElement('div')
  const made = new Map<Picture, HTMLAnchorElement>()
  let asked = 0
  const place = () => {
    asked = 0
    if (layer.parentNode !== document.documentElement) document.documentElement.appendChild(layer)
    const page = { width: window.innerWidth, height: window.innerHeight }
    for (const [p, a] of made) {
      if (!p.isConnected) { a.remove(); made.delete(p); continue }
      const r = p.getBoundingClientRect()
      const at = worthSeeing(r) ? signAt(r, page, !!p.closest('a.cv-diagram')) : null
      a.style.display = at ? 'block' : 'none'
      if (!at) continue
      a.style.left = `${at.left}px`
      a.style.top = `${at.top}px`
      a.title = words()
      a.setAttribute('aria-label', words())
    }
  }
  const refresh = () => { asked ||= requestAnimationFrame(place) }
  window.addEventListener('scroll', refresh, true)
  window.addEventListener('resize', refresh)
  const sized = new ResizeObserver(refresh)
  return {
    refresh,
    /** The pictures of a new page. */
    watch(pictures: Picture[]) {
      sized.disconnect()
      made.clear()
      layer.replaceChildren()
      // The text around moves them too.
      sized.observe(document.body)
      for (const p of pictures) {
        const a = link('cv-zoom', () => void enlarge(p, say))
        a.style.display = 'none'
        made.set(p, a)
        layer.append(a)
        sized.observe(p)
        p.addEventListener('load', refresh)
        if (p instanceof HTMLImageElement && !p.closest('a')) {
          p.classList.add('cv-large')
          // A diagram opens the board instead: by then it is inside its link.
          p.addEventListener('click', (e) => { if (!p.closest('a') && worthSeeing(p.getBoundingClientRect())) { e.stopPropagation(); void enlarge(p, say) } })
        }
      }
      refresh()
    },
  }
}
