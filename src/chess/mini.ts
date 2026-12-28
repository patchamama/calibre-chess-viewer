import { squaresOf } from './fen'
import { capturedOf } from './state'

/** The small board over a move: what it shows and its colours. */
export interface Mini { on: boolean; size: number; light: string; dark: string; lastColour: string; ledColour: string; last: boolean; led: boolean; captured: boolean; names: boolean }
export const FIRST_MINI: Mini = { on: true, size: 220, light: '#f0d9b5', dark: '#b58863', lastColour: '#f6c945', ledColour: '#22e06b', last: true, led: true, captured: true, names: false }
export function miniFrom(said: Partial<Mini> | undefined): Mini {
  const out = { ...FIRST_MINI }
  for (const key of ['on', 'last', 'led', 'captured', 'names'] as const) if (typeof said?.[key] === 'boolean') out[key] = said[key]!
  for (const key of ['light', 'dark', 'lastColour', 'ledColour'] as const) if (/^#[0-9a-f]{6}$/i.test(String(said?.[key]))) out[key] = said![key]!
  if (typeof said?.size === 'number' && said.size >= 120 && said.size <= 400) out.size = said.size
  return out
}

/** A position and the move that led to it. */
export interface Shown { fen: string; from?: string; to?: string }
/** The drawings are data addresses, which have quotes inside. */
const safe = (url: string) => url.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const SQUARE = /^[a-h][1-8]$/
const STRIP = 34

/** The board as SVG. Above and below it, for each side: a light that is on when it is to move, and what it has taken. */
export function miniSvg({ fen, from = '', to = '' }: Shown, m: Mini, piece: (letter: string) => string, turned = false): string {
  const squares = squaresOf(fen)
  const strip = m.led || m.captured ? STRIP : 0
  const out: string[] = []
  const place = (square: string) => { const [x, y] = [square.charCodeAt(0) - 97, 8 - Number(square[1])]; return turned ? [7 - x, 7 - y] : [x, y] }
  for (let i = 0; i < 64; i++) out.push(`<rect x="${(i % 8) * 40}" y="${strip + (i >> 3) * 40}" width="40" height="40" fill="${((i % 8) + (i >> 3)) % 2 ? m.dark : m.light}"/>`)
  if (m.last) for (const s of [from, to]) if (SQUARE.test(s)) { const [x, y] = place(s); out.push(`<rect data-last="${s}" x="${x * 40 + 1.5}" y="${strip + y * 40 + 1.5}" width="37" height="37" fill="${m.lastColour}" fill-opacity=".55" stroke="${m.lastColour}" stroke-width="3"/>`) }
  squares.forEach((p, i) => { const k = turned ? 63 - i : i; if (p) out.push(`<image href="${safe(piece(p))}" x="${(k % 8) * 40}" y="${strip + (k >> 3) * 40}" width="40" height="40"/>`) })
  if (m.names) for (let i = 0; i < 8; i++) out.push(`<text x="2" y="${strip + i * 40 + 11}" class="n">${turned ? i + 1 : 8 - i}</text><text x="${i * 40 + 38}" y="${strip + 317}" class="n" text-anchor="end">${'abcdefgh'[turned ? 7 - i : i]}</text>`)
  if (strip) {
    const { white, black, ahead } = capturedOf(fen)
    const side = (isWhite: boolean, y: number) => {
      const turn = (fen.split(' ')[1] === 'b') !== isWhite
      let x = 8
      if (m.led) {
        out.push(`<circle data-led="${isWhite ? 'w' : 'b'}${turn ? '-on' : ''}" cx="16" cy="${y}" r="8" fill="${turn ? m.ledColour : '#4a4742'}" stroke="#0008"${turn ? ' filter="url(#cv-glow)"' : ''}/>`)
        x = 34
      }
      if (!m.captured) return
      const taken = isWhite ? black : white
      const step = Math.min(17, (270 - x) / Math.max(1, taken.length))
      taken.forEach((p, i) => out.push(`<image href="${safe(piece(p))}" x="${x + i * step}" y="${y - 12}" width="24" height="24"/>`))
      const more = isWhite ? ahead : -ahead
      if (more > 0) out.push(`<text x="312" y="${y + 6}" class="m" text-anchor="end">+${more}</text>`)
    }
    side(turned, STRIP / 2)
    side(!turned, STRIP * 1.5 + 320)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${320 + strip * 2}" width="${m.size}" aria-hidden="true"><defs><filter id="cv-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><style>.n{font:700 10px sans-serif;fill:#0009}.m{font:700 17px sans-serif;fill:#fff}</style>${out.join('')}</svg>`
}

/** Where it goes: over the move, or under it when there is no room, always inside the window. */
export function placeOver(move: { left: number; top: number; bottom: number; width: number }, width: number, height: number, screenWidth: number, screenHeight: number): { left: number; top: number } {
  const above = move.top - height - 8
  const under = move.bottom + 8
  return { left: Math.max(6, Math.min(move.left + move.width / 2 - width / 2, screenWidth - width - 6)), top: above >= 4 || under + height > screenHeight ? Math.max(4, above) : under }
}

/** Shows the small board over the moves of a document: with the pointer or the keys on them, or with a long press of a finger. */
export function watchMoves(doc: Document, selector: string, shownOf: (e: HTMLElement) => Shown | null, piece: (letter: string) => string, options: () => { mini: Mini; turned?: boolean } | null): () => void {
  const view = doc.defaultView!
  const box = doc.createElement('div')
  box.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;display:none;background:#77736c;border-radius:6px;overflow:hidden;box-shadow:0 6px 24px #0008;line-height:0;margin:0;padding:0'
  let on: HTMLElement | null = null
  let timer = 0
  let pressed = false
  const hide = () => { view.clearTimeout(timer); on = null; box.style.display = 'none' }
  const show = (e: HTMLElement) => {
    const o = options()
    const shown = o?.mini.on ? shownOf(e) : null
    if (!o || !shown) { hide(); return }
    on = e
    box.innerHTML = miniSvg(shown, o.mini, piece, o.turned)
    // A dialog is over everything but what it holds.
    const home = e.closest('dialog') ?? doc.documentElement
    if (box.parentNode !== home) home.appendChild(box)
    box.style.display = 'block'
    const at = [...e.getClientRects()].find((r) => r.width) ?? e.getBoundingClientRect()
    const place = placeOver(at, box.offsetWidth, box.offsetHeight, view.innerWidth, view.innerHeight)
    box.style.left = `${place.left}px`
    box.style.top = `${place.top}px`
  }
  const moveOf = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>(selector) ?? null
  const over = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const m = moveOf(e); if (m && m !== on) show(m); else if (!m && on) hide() }
  const down = (e: PointerEvent) => { pressed = false; if (e.pointerType !== 'touch') return; const m = moveOf(e); if (m) timer = view.setTimeout(() => { pressed = true; show(m) }, 380) }
  const up = (e: PointerEvent) => { if (e.pointerType === 'touch') hide() }
  // The finger that asked for the small board has not pressed the move.
  const click = (e: Event) => { if (pressed && moveOf(e)) { e.preventDefault(); e.stopImmediatePropagation() } pressed = false }
  const menu = (e: Event) => { if (pressed || (timer && on)) e.preventDefault() }
  const focus = (e: Event) => { const m = moveOf(e); if (m?.matches(':focus-visible')) show(m) }
  const list: [string, (e: never) => void][] = [['pointerover', over], ['pointerdown', down], ['pointerup', up], ['pointercancel', up], ['click', click], ['contextmenu', menu], ['focusin', focus], ['focusout', hide], ['scroll', hide]]
  for (const [name, f] of list) doc.addEventListener(name, f as EventListener, true)
  doc.documentElement.addEventListener('pointerleave', hide)
  return () => { for (const [name, f] of list) doc.removeEventListener(name, f as EventListener, true); doc.documentElement.removeEventListener('pointerleave', hide); hide(); box.remove() }
}
