import { extractProseText, piecesByTextNode, planMoveTargets, type MoveTarget } from '../chess/proseText'
import { notationCss, respell } from '../chess/notation'
import type { FromText, Opinion, ToText } from '../chess/protocol'
import { watchMoves } from '../chess/mini'
import { pgnOf } from '../chess/pgnOut'
import { DIAGRAM_MARK, parseGameHeader, recognizeGames, unanchoredMoves, type RecognizedGame } from '../chess/shared'
import { stepFrom } from '../chess/tree'
import { boardsIn, type Box } from './findBoards'
import { knownOf, look, type Seen } from './look'
import { halve, isHalved, PICTURES_STYLE, signs, unhalve } from './pictures'
import { nameOf, playersIn } from './position'
import { DRAWINGS, layout, redraw, type Known, type Reading } from './redraw'
import { textSkin } from './skins'
import { languageOf, type Term } from '../chess/terms'
import { markTerms, TERMS_STYLE, unmark, watchTerms } from './terms'
import { stepTo } from './steps'

/**
 * Runs in the frame where calibre shows the text. Reads the games of each page and makes its
 * moves and diagrams open on the board. The marks are links that calibre takes for wrappers of
 * its own (data-calibre-range-wrapper), so bookmarks and highlights do not count them.
 */
const say = (message: FromText) => window.parent.postMessage(message, '*')

const STYLE = `a.cv-move{color:inherit;text-decoration:none;cursor:pointer;border-radius:3px;box-shadow:inset 0 -.12em color-mix(in srgb,#2e8b6f 55%,transparent)}
a.cv-move:hover{background:color-mix(in srgb,#2e8b6f 22%,transparent)}a.cv-move.cv-line{box-shadow:inset 0 -.12em color-mix(in srgb,#b0812b 55%,transparent)}
a.cv-move.cv-loose{box-shadow:none;border-bottom:1px dotted currentColor}a.cv-move.cv-now{background:#f6c945!important;color:#1a1a1a!important}
a.cv-wait{position:relative;display:inline-block;max-width:100%}a.cv-wait::after{content:'';position:absolute;left:var(--cv-x,calc(50% - 8px));top:var(--cv-y,calc(50% - 8px));width:15px;height:15px;box-sizing:border-box;border-radius:50%;border:2.5px solid color-mix(in srgb,#2e8b6f 30%,transparent);border-top-color:#2e8b6f;background:var(--cv-paper,transparent);animation:cv-turn .8s linear infinite}@keyframes cv-turn{to{transform:rotate(1turn)}}@media (prefers-reduced-motion:reduce){a.cv-wait::after{animation-duration:4s}}
a.cv-move{-webkit-touch-callout:none}a.cv-diagram{cursor:pointer}a.cv-diagram img:hover,a.cv-diagram image:hover{outline:3px solid #2e8b6f;outline-offset:2px}`

let marks: HTMLElement[] = []
/** What the book says in each move, and the move that it is. */
let printed: { a: HTMLElement; words: string; san: string }[] = []
/** The moves printed in the old notation, with the modern ones (figurines). */
let olds: { a: HTMLElement; words: string; san: string }[] = []
const PIECES: Record<string, string> = { '♔': 'K', '♕': 'Q', '♖': 'R', '♗': 'B', '♘': 'N' }
const write = () => {
  for (const { a, words, san } of olds) {
    const modern = respell(san, san.replace(/[♔-♙]/g, (f) => PIECES[f] ?? ''), settings?.letters ?? 'asis')
    const now = settings?.old === 'modern' ? modern : words
    if (a.textContent !== now) a.textContent = now
    a.title = settings?.old === 'modern' ? words : modern
  }
  for (const { a, words, san } of printed) { const now = respell(words, san, settings?.letters ?? 'asis'); if (a.textContent !== now) a.textContent = now }
}
let games: RecognizedGame[] = []
let text = ''
let now: string | null = null
let settings: Extract<ToText, { chessViewer: 'settings' }> | null = null
const opinions = new Map<string, Opinion>()
let terms: { list: Term[]; words: { more: string; close: string } } = { list: [], words: { more: '', close: '' } }

interface Pictured { image: HTMLImageElement; at: number; boards: Box[]; /** Where the boards are now, which changes when it is drawn again. */ places: Box[]; seen: (Seen | null)[]; /** Its boards read for sure, once they have been. */ known: Known[] | null; original: { src: string; style: string | null; width: number; height: number; copy: HTMLCanvasElement } | null; turn: number; url: string | null; left: number; done: number }
let pictured: Pictured[] = []

function link(className: string, open: (e: MouseEvent) => void): HTMLAnchorElement {
  const a = document.createElement('a')
  a.className = className
  a.href = 'javascript:void(0)'
  a.dataset.calibreRangeWrapper = 'chess'
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(e) })
  return a
}

const zooms = signs(link, say, () => settings?.words.large ?? '')
/** The pictures of the page at the size that the reader asked for. */
function size(image: HTMLImageElement | SVGSVGElement) {
  if (!settings || (image instanceof HTMLImageElement && !image.naturalWidth)) return
  if (settings.halve === isHalved(image)) return
  const p = pictured.find((x) => x.image === image)
  // It is measured as the book has it.
  if (p?.original) { p.turn++; p.image.src = p.original.src; if (p.original.style === null) image.removeAttribute('style'); else image.setAttribute('style', p.original.style); p.original = null }
  if (settings.halve) halve(image)
  else unhalve(image)
  if (p && settings.diagrams.redraw) void dress(p)
}

function paint(targets: MoveTarget[], map: ReturnType<typeof extractProseText>['map']) {
  for (const [node, pieces] of piecesByTextNode(map, targets)) {
    // Each text is changed once for all its moves: a page can have thousands.
    const whole = node.data
    const parts: Node[] = []
    let done = 0
    for (const { start, end, target } of pieces) {
      if (start < done) continue
      const main = target.kind === 'node' && target.tree.mainline.includes(target.node.id)
      const a = link(`cv-move${target.kind === 'node' ? (main ? '' : ' cv-line') : ' cv-loose'}`, () => {
        if (target.kind === 'node') { mark(a.dataset.cv!); say({ chessViewer: 'open', game: target.gameIndex, node: target.node.id }) }
        // A line of a remark in the old notation: where it leads was found when the book was read.
        else if (a.closest<HTMLElement>('[data-after]')) { marks.forEach((m) => m.classList.toggle('cv-now', m === a)); say({ chessViewer: 'diagram', fen: a.closest<HTMLElement>('[data-after]')!.dataset.after!, source: 'text', turned: false, picture: '', game: -1, node: null }) }
        else if (target.kind === 'iso') say({ chessViewer: 'square', square: target.iso.square, piece: target.iso.piece, game: target.gameIndex })
      })
      if (target.kind === 'node') a.dataset.cv = `${target.gameIndex}:${target.node.id}`
      const words = whole.slice(start, end)
      a.append(words)
      const san = target.kind === 'node' ? target.node.san : target.kind === 'iso' && target.iso.piece ? target.iso.piece.toUpperCase() : null
      if (san) printed.push({ a, words, san })
      if (start > done) parts.push(document.createTextNode(whole.slice(done, start)))
      parts.push(a)
      done = end
      marks.push(a)
    }
    if (done < whole.length) parts.push(document.createTextNode(whole.slice(done)))
    node.replaceWith(...parts)
  }
}

const seenOf = (p: Pictured, k: number) => (p.seen[k] ??= look(p.image, p.at, p.boards[k], text, games))

/** What was worked out of a picture another day comes with the page. */
function keptOf(image: HTMLImageElement): Reading | null {
  const said = image.dataset.boards
  if (!said) return null
  image.removeAttribute('data-boards')
  try { return JSON.parse(said) as Reading } catch { return null }
}

function openDiagram(p: Pictured, k: number) {
  const { fen, source, turned, picture, game, node } = seenOf(p, k)
  if (source === 'game') mark(`${game}:${node}`)
  say({ chessViewer: 'diagram', fen, source, turned, picture, game, node })
}

/** A picture that will be drawn again is not seen as it was printed. */
const free = (image: Element) => image.classList.remove('cv-hold')
const holdStyle = document.createElement('style')
holdStyle.textContent = 'img.cv-hold{opacity:0!important}'
/** Before the page is painted: the settings of the first one have not come yet, and this frame cannot read the store, so its pictures wait for them. */
function hold() {
  if (settings && !settings.diagrams.redraw) return
  document.head.appendChild(holdStyle)
  document.querySelectorAll('img').forEach((image) => { if (!image.closest('a')) image.classList.add('cv-hold') })
  // Whatever goes wrong, the pictures of the book are there.
  if (!settings) window.setTimeout(() => { if (!settings) document.querySelectorAll('.cv-hold').forEach(free) }, 3000)
}
/** Draws a picture of the page as the reader asked, or puts back the one of the book. */
async function dress(p: Pictured) {
  const turn = p.turn + 1
  // When it is asked for again meanwhile, the last turn shows it.
  try { await draw(p) } finally { if (turn === p.turn) free(p.image) }
}
async function draw(p: Pictured) {
  const turn = ++p.turn
  const wanted = settings?.diagrams
  const box = p.image.closest('a')
  box?.classList.toggle('cv-wait', !!wanted?.redraw)
  if (!wanted?.redraw) {
    if (p.original) {
      p.image.src = p.original.src
      if (p.original.style === null) p.image.removeAttribute('style')
      else p.image.setAttribute('style', p.original.style)
      p.places = p.boards
      if (p.url) URL.revokeObjectURL(p.url)
      p.original = p.url = null
    }
    p.done = p.left = 0
    return
  }
  const known = (p.known ??= p.boards.flatMap((_, k) => knownOf(p.boards[k], seenOf(p, k), games) ?? []))
  p.done = known.length
  p.left = p.boards.length - known.length
  report()
  if (!known.length) { box?.classList.remove('cv-wait'); return }
  if (!p.original) {
    const { image } = p
    const shown = image.getBoundingClientRect()
    const width = shown.width || image.naturalWidth
    const copy = document.createElement('canvas')
    copy.width = image.naturalWidth
    copy.height = image.naturalHeight
    copy.getContext('2d')!.drawImage(image, 0, 0)
    p.original = { src: image.src, style: image.getAttribute('style'), width, height: (width * image.naturalHeight) / image.naturalWidth, copy }
  }
  const { copy, width, height } = p.original
  if (wanted.caption || wanted.bar) for (const { fen, legal } of known) if (legal && !opinions.has(fen)) say({ chessViewer: 'evaluate', fen })
  // On the paper and with the ink of the page, whoever gave them.
  const around = getComputedStyle(p.image.closest('a')?.parentElement ?? document.body)
  const blob = await redraw(copy, width, height, known, wanted, { ...settings!.look, ink: around.color, font: settings!.look.font || around.fontFamily }, opinions, { ...settings!.words, letters: settings!.letters })
  if (!blob || turn !== p.turn) return
  const old = p.url
  p.url = URL.createObjectURL(blob)
  const ready = new Image()
  ready.src = p.url
  await ready.decode().catch(() => {})
  if (turn !== p.turn) return
  p.image.src = p.url
  const place = layout(width, height, known.map((b) => b.box), wanted, known.every((b) => b.told))
  Object.assign(p.image.style, { width: `${Math.round(place.width)}px`, height: 'auto', maxWidth: '100%', background: 'none', mixBlendMode: 'normal', filter: 'none' })
  p.places = p.boards.map((b) => ({ x: (place.old.x + b.x * width) / place.width, y: (place.old.y + b.y * height) / place.height, width: (b.width * width) / place.width, height: (b.height * height) / place.height }))
  if (old) URL.revokeObjectURL(old)
  // The sign stays where the score will be, until the engine says it.
  box?.classList.toggle('cv-wait', (wanted.caption || wanted.bar) && known.some((b) => b.legal && !opinions.has(b.fen)))
  const at = wanted.caption ? { x: place.captions[0].x + place.captions[0].width - 16, y: place.captions[0].y + 1 } : { x: place.boards[0].x + 6, y: place.boards[0].y + 6 }
  box?.style.setProperty('--cv-x', `${(at.x / place.width) * 100}%`)
  box?.style.setProperty('--cv-y', `${(at.y / place.height) * 100}%`)
}

const skinStyle = document.createElement('style')
/** Calibre empties the head for each page, so the look is put back with it. */
function wear() {
  skinStyle.textContent = settings?.skin ? textSkin(settings.skin, settings.mode, settings.custom).css : ''
  if (settings) skinStyle.textContent += notationCss(settings.lines, settings.main, settings.marks)
  if (settings?.mode === 'dark' && settings.skin) document.documentElement.dataset.cvNight = ''
  else delete document.documentElement.dataset.cvNight
  if (!skinStyle.isConnected) document.head.appendChild(skinStyle)
}

function report() {
  say({ chessViewer: 'redrawn', done: pictured.reduce((n, p) => n + p.done, 0), left: pictured.reduce((n, p) => n + p.left, 0) })
}

function read() {
  marks = []
  printed = []
  olds = []
  now = null
  for (const p of pictured) { p.turn++; if (p.url) URL.revokeObjectURL(p.url) }
  pictured = []
  const root = document.body
  if (!root) return
  performance.mark('cv-read')
  const prose = extractProseText(root)
  const { map } = prose
  text = prose.text
  const pictures = [...root.querySelectorAll('img')].filter((i) => !i.closest('a'))
  games = recognizeGames(text, { algorithm: 2 })
  const range = document.createRange()
  const placeOf = (image: Element) => {
    // The last character of the text that is before the picture.
    range.setStart(root, 0)
    range.setEndBefore(image)
    let low = 0
    let high = map.length
    while (low < high) {
      const mid = (low + high) >> 1
      let k = mid
      while (k < high && !map[k]) k++
      if (k === high) { high = mid; continue }
      if (range.comparePoint(map[k]!.node, map[k]!.offset) <= 0) low = k + 1
      else high = mid
    }
    return low
  }
  const at = pictures.map(placeOf)
  const targets = planMoveTargets(text, games, unanchoredMoves(text, games))
  const spans = [...root.querySelectorAll<HTMLElement>('[data-san]')]
  paint(targets, map)
  olds = spans.map((s) => { const a = s.querySelector<HTMLElement>('a.cv-move') ?? s; return { a, words: a.textContent ?? '', san: s.dataset.san! } })
  printed = printed.filter(({ a }) => !a.closest('[data-san]'))
  write()
  if (terms.list.length) markTerms(root, terms.list)
  performance.mark('cv-paint')
  // Pictures are looked at when the reader comes near them: a page can have hundreds.
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      const image = target as HTMLImageElement
      if (!isIntersecting) continue
      watch.unobserve(image)
      if (!image.naturalWidth) { image.addEventListener('load', () => watch.observe(image), { once: true }); continue }
      size(image)
      const kept = keptOf(image)
      const boards = kept?.boxes ?? boardsIn(image)
      if (!boards.length) { free(image); continue }
      const p: Pictured = { image, at: at[pictures.indexOf(image)], boards, places: boards, seen: boards.map(() => null), known: kept?.boards ?? null, original: null, turn: 0, url: null, left: 0, done: 0 }
      const a = link('cv-diagram', (e) => {
        const box = image.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width
        const far = (b: Box) => Math.abs(b.x + b.width / 2 - x)
        openDiagram(p, p.places.reduce((a, b, k) => (far(b) < far(p.places[a]) ? k : a), 0))
      })
      image.replaceWith(a)
      a.appendChild(image)
      pictured.push(p)
      if (settings?.diagrams.redraw) void dress(p)
      else if (settings) free(image)
    }
  }, { rootMargin: '100%' })
  zooms.watch([...pictures, ...drawn()])
  drawn().forEach(size)
  pictures.forEach((image) => { image.addEventListener('error', () => free(image), { once: true }); watch.observe(image) })
  const style = document.createElement('style')
  style.textContent = STYLE + TERMS_STYLE + PICTURES_STYLE
  document.head.appendChild(style)
  wear()
  say({ chessViewer: 'games', page: String(Date.now()), games: games.map((g) => ({ ...g, source: '' })), labels: games.map((g) => nameOf(beforeOf(g))), old: olds.length, language: languageOf(text) })
}

/** Pictures inside a drawing, as many books have their cover. */
const drawn = () => [...document.querySelectorAll<SVGSVGElement>('body svg')].filter((s) => s.querySelector('image'))

function mark(key: string) {
  now = key
  for (const m of marks) m.classList.toggle('cv-now', m.dataset.cv === key)
}

const press = (key: string) => document.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true }))
const inside = (m: HTMLElement) => { const r = m.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.left < window.innerWidth && r.top >= 0 && r.top < window.innerHeight }
const paged = () => document.documentElement.scrollWidth > window.innerWidth + 1 || document.body.scrollWidth > window.innerWidth + 1
/** Brings the marked move to the screen; with pages, calibre turns them as with its keys. */
function reveal(turns = 60) {
  const m = marks.find((x) => x.dataset.cv === now)
  if (!m || inside(m)) return
  if (!paged()) { m.scrollIntoView({ block: 'center' }); return }
  const r = m.getBoundingClientRect()
  const before = window.scrollX
  press(r.left < 0 ? 'PageUp' : 'PageDown')
  window.setTimeout(() => { if (turns && window.scrollX !== before) reveal(turns - 1) }, 30)
}
/** The board is asking which line to follow. */
let asking = false
const offer = document.createElement('div')
offer.style.cssText = 'position:fixed;z-index:2147483646;display:none;flex-wrap:wrap;gap:4px;padding:5px;max-width:min(92vw,420px);border-radius:8px;background:#f6c945;box-shadow:0 4px 18px #0006;font:600 14px/1.2 system-ui,sans-serif'
/** The lines to choose, beside the move that they leave. */
function offerLines(lines: string[], pick: number) {
  const m = marks.find((x) => x.dataset.cv === now)
  if (!lines.length || !m || !inside(m)) { offer.style.display = 'none'; return }
  offer.replaceChildren(...lines.map((line, i) => {
    const a = link('cv-choice', () => say({ chessViewer: 'choose', key: `#${i}` }))
    a.textContent = line
    a.style.cssText = 'padding:7px 10px;border-radius:5px;text-decoration:none;cursor:pointer'
    // The look of the page gives its own colour to the links.
    a.style.setProperty('color', i === pick ? '#fff' : '#1a1a1a', 'important')
    a.style.setProperty('background', i === pick ? '#1f3b4d' : '#fff', 'important')
    return a
  }))
  if (offer.parentNode !== document.documentElement) document.documentElement.appendChild(offer)
  offer.style.display = 'flex'
  const at = [...m.getClientRects()].at(-1) ?? m.getBoundingClientRect()
  const beside = at.right + 8 + offer.offsetWidth <= window.innerWidth
  offer.style.left = `${Math.max(4, beside ? at.right + 8 : Math.min(at.left, window.innerWidth - offer.offsetWidth - 4))}px`
  offer.style.top = `${Math.max(4, beside ? Math.min(at.top + at.height / 2 - offer.offsetHeight / 2, window.innerHeight - offer.offsetHeight - 4) : at.bottom + 4)}px`
}
let offered: { lines: string[]; pick: number } = { lines: [], pick: 0 }
window.addEventListener('scroll', () => offerLines(offered.lines, offered.pick), true)
window.addEventListener('resize', () => offerLines(offered.lines, offered.pick))

window.addEventListener('message', (event) => {
  const message = event.data as ToText
  if (!message?.chessViewer) return
  event.stopImmediatePropagation()
  if (message.chessViewer === 'show') { mark(`${message.game}:${message.node}`); reveal() }
  if (message.chessViewer === 'asking') { asking = message.lines.length > 0; offered = message; offerLines(message.lines, message.pick) }
  if (message.chessViewer === 'settings') {
    const halved = settings?.halve
    const before = JSON.stringify([settings?.diagrams, settings?.letters, settings?.look, settings?.skin, settings?.mode])
    settings = message
    wear()
    write()
    if (!message.diagrams.redraw) document.querySelectorAll('.cv-hold').forEach(free)
    if (before !== JSON.stringify([message.diagrams, message.letters, message.look, message.skin, message.mode])) { pictured.forEach((p) => void dress(p)); report() }
    if (halved !== message.halve) document.querySelectorAll('img').forEach((i) => { if (!i.closest('a:not(.cv-diagram)')) size(i) })
    if (halved !== message.halve) drawn().forEach(size)
    zooms.refresh()
  }
  if (message.chessViewer === 'pgn') say({ chessViewer: 'pgn', games: pgns(message.book) })
  if (message.chessViewer === 'terms') {
    const same = JSON.stringify(terms.list) === JSON.stringify(message.terms)
    terms = { list: message.terms, words: message.words }
    if (!same && document.body) { if (terms.list.length) markTerms(document.body, terms.list); else unmark(document.body) }
  }
  if (message.chessViewer === 'key') press(message.key)
  if (message.chessViewer === 'opinion') {
    opinions.set(message.opinion.fen, message.opinion)
    for (const p of pictured) if (p.done && p.known?.some((b) => b.fen === message.opinion.fen)) void dress(p)
  }
}, true)

// The arrow keys go through the moves while the board is there and there are moves on the screen.
window.addEventListener('keydown', (e) => {
  if (asking && /^(Arrow(Up|Down|Left|Right)|Enter|Escape)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); say({ chessViewer: 'choose', key: e.key }); return }
  const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!by || !settings?.board || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || (e.target as HTMLElement).closest?.('input, textarea, select')) return
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
  const here = marks.find((m) => m.dataset.cv === now)
  if (now !== null && (here ? inside(here) : now.endsWith(':null'))) {
    const [game, node] = [Number(now.split(':')[0]), here ? now.slice(now.indexOf(':') + 1) : null]
    if (games[game] && stepFrom(games[game].tree, node, by).to !== 'end') { stop(); say({ chessViewer: 'step', game, node, by }); return }
  }
  const moves = marks.filter((m) => m.dataset.cv)
  const to = stepTo(moves.map((m) => ({ key: m.dataset.cv!, seen: inside(m) })), now, by, settings.across)
  if (to === null) { stop(); return }
  if (to < 0) return
  const key = moves[to].dataset.cv!
  mark(key)
  say({ chessViewer: 'open', game: Number(key.split(':')[0]), node: key.slice(key.indexOf(':') + 1) })
  stop()
  reveal()
}, true)

// calibre builds each page in this same document and says so with this event.
watchMoves(document, 'a.cv-move[data-cv]', (a) => {
  const at = a.dataset.cv!.indexOf(':')
  const n = games[Number(a.dataset.cv!.slice(0, at))]?.tree.nodes.get(a.dataset.cv!.slice(at + 1))
  return n?.fen ? n : null
}, (letter) => DRAWINGS[letter], () => settings)

watchTerms((id) => terms.list.find((x) => x.id === id), () => terms.words, (id) => say({ chessViewer: 'term', id }))

/** The text before the first move of a game: a game may begin at its heading. */
function beforeOf(g: RecognizedGame): string {
  const first = Math.min(...[...g.tree.nodes.values()].flatMap((n) => (n.san && n.charStart !== undefined ? [n.charStart] : [])))
  return text.slice(0, Number.isFinite(first) ? first : g.charStart).replace(/\d+\s*[.…]*\s*$/, '').replaceAll(DIAGRAM_MARK, '')
}
/** Every game of the page as PGN. */
const pgns = (book: string) => games.map((g, i) => {
  const before = beforeOf(g)
  const name = nameOf(before)
  const h = parseGameHeader(before.split('\n').slice(-7))
  const ours = h && (h.white || h.event) ? h : null
  const pair = playersIn(before)
  return { name, pgn: pgnOf(g.tree, text, { name, book, white: pair?.white ?? ours?.white, black: pair?.black ?? ours?.black, event: ours?.event, site: pair?.place ?? ours?.place, date: pair?.year ? `${pair.year}.??.??` : ours?.date?.replaceAll('-', '.') ?? (ours?.year ? `${ours.year}.??.??` : undefined) }, games[i + 1]?.charStart) }
})

// Whoever reads is not disturbed by the work on the rest of the book.
let told = 0
for (const name of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) document.addEventListener(name, () => { if (Date.now() - told > 1000) { told = Date.now(); say({ chessViewer: 'busy' }) } }, { passive: true, capture: true })

let waiting = 0
document.addEventListener('DOMContentLoaded', () => { window.clearTimeout(waiting); hold(); waiting = window.setTimeout(read, 60) })
