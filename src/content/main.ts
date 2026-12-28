import { Chess } from 'chess.js'
import { extractProseText, piecesByTextNode, planMoveTargets, type MoveTarget } from '../chess/proseText'
import type { FromText, Opinion, ToText } from '../chess/protocol'
import { engineSafeFen } from '../chess/safeFen'
import { DIAGRAM_MARK, recognizeGames, unanchoredMoves, type RecognizedGame } from '../chess/shared'
import { squaresOf } from '../chess/fen'
import { fenAt } from '../chess/tree'
import { boardsIn, type Box } from './findBoards'
import { fenOfDiagram, findNode, turnIn, nameOf } from './position'
import { placementOf, readPicture, seenFromBlack } from './readPieces'
import { layout, redraw, type Known } from './redraw'
import { TEXT_SKINS } from './skins'
import { stepTo } from './steps'

/**
 * Runs in the frame where calibre shows the text. Reads the games of each page and makes its
 * moves and diagrams open on the board. The marks are links that calibre takes for wrappers of
 * its own (data-calibre-range-wrapper), so bookmarks and highlights do not count them.
 */
const say = (message: FromText) => window.parent.postMessage(message, '*')
const FEN = /(?:[pnbrqkPNBRQK1-8]{1,8}\/){7}[pnbrqkPNBRQK1-8]{1,8}(?: [wb](?: (?:K?Q?k?q?|-)(?: (?:[a-h][36]|-)(?: \d+ \d+)?)?)?)?/

const STYLE = `a.cv-move{color:inherit;text-decoration:none;cursor:pointer;border-radius:3px;box-shadow:inset 0 -.12em color-mix(in srgb,#2e8b6f 55%,transparent)}
a.cv-move:hover{background:color-mix(in srgb,#2e8b6f 22%,transparent)}a.cv-move.cv-line{box-shadow:inset 0 -.12em color-mix(in srgb,#b0812b 55%,transparent)}
a.cv-move.cv-loose{box-shadow:none;border-bottom:1px dotted currentColor}a.cv-move.cv-now{background:#f6c945!important;color:#1a1a1a!important}
a.cv-diagram{cursor:pointer}a.cv-diagram img:hover,a.cv-diagram image:hover{outline:3px solid #2e8b6f;outline-offset:2px}`

let marks: HTMLElement[] = []
let games: RecognizedGame[] = []
let text = ''
let now: string | null = null
let settings: Extract<ToText, { chessViewer: 'settings' }> | null = null
const opinions = new Map<string, Opinion>()

/** A diagram of a picture: what it says, once it has been looked at, and the picture that it is in the book. */
type Seen = Omit<Extract<FromText, { chessViewer: 'diagram' }>, 'chessViewer'> & { sure: boolean; sureTurn: boolean }
interface Pictured { image: HTMLImageElement; at: number; boards: Box[]; /** Where the boards are now, which changes when it is drawn again. */ places: Box[]; seen: (Seen | null)[]; original: { src: string; style: string | null; width: number; height: number; copy: HTMLCanvasElement } | null; turn: number; url: string | null; left: number; done: number }
let pictured: Pictured[] = []

function link(className: string, open: (e: MouseEvent) => void): HTMLAnchorElement {
  const a = document.createElement('a')
  a.className = className
  a.href = 'javascript:void(0)'
  a.dataset.calibreRangeWrapper = 'chess'
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(e) })
  return a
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
        else if (target.kind === 'iso') say({ chessViewer: 'square', square: target.iso.square, piece: target.iso.piece, game: target.gameIndex })
      })
      if (target.kind === 'node') a.dataset.cv = `${target.gameIndex}:${target.node.id}`
      a.append(whole.slice(start, end))
      if (start > done) parts.push(document.createTextNode(whole.slice(done, start)))
      parts.push(a)
      done = end
      marks.push(a)
    }
    if (done < whole.length) parts.push(document.createTextNode(whole.slice(done)))
    node.replaceWith(...parts)
  }
}

function look(image: HTMLImageElement, at: number, box: Box): Seen {
  const said = [image.dataset.fen, image.alt, image.title].map((t) => FEN.exec(t ?? '')?.[0]).find(Boolean) ?? null
  const reading = readPicture(image, box)
  const turned = !!reading && seenFromBlack(reading.squares)
  const squares = reading && squaresOf(placementOf(reading.squares))
  const canvas = document.createElement('canvas')
  const { naturalWidth: w, naturalHeight: h } = image
  canvas.width = Math.round(w * box.width)
  canvas.height = Math.round(h * box.height)
  canvas.getContext('2d')!.drawImage(image, -w * box.x, -h * box.y, w, h)
  const picture = canvas.toDataURL('image/png')
  if (said) return { fen: said, source: 'text', turned, picture, game: -1, node: null, sure: true, sureTurn: / [wb]/.test(said) }
  // A square or two can be badly printed or badly read: the game says what they are.
  const place = squares && (findNode(games, squares, at) ?? findNode(games, squares, at, reading.sure > 0.9 ? 1 : 2))
  if (place) return { fen: null, source: 'game', turned, picture, ...place, sure: true, sureTurn: true }
  const turn = turnIn(text.slice(0, at), text.slice(at))
  const kings = squares && squares.filter((s) => s === 'K').length === 1 && squares.filter((s) => s === 'k').length === 1
  return { fen: squares && fenOfDiagram(squares, turn), source: 'picture', turned, picture, game: -1, node: null, sure: !!kings && reading.sure > 0.9, sureTurn: turn !== null }
}
const seenOf = (p: Pictured, k: number) => (p.seen[k] ??= look(p.image, p.at, p.boards[k]))

function openDiagram(p: Pictured, k: number) {
  const { fen, source, turned, picture, game, node } = seenOf(p, k)
  if (source === 'game') mark(`${game}:${node}`)
  say({ chessViewer: 'diagram', fen, source, turned, picture, game, node })
}

const playable = (fen: string) => engineSafeFen(fen) && new Chess(fen).moves().length > 0

/** Draws a picture of the page as the reader asked, or puts back the one of the book. */
async function dress(p: Pictured) {
  const turn = ++p.turn
  const wanted = settings?.diagrams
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
  const known: (Known & { k: number })[] = []
  p.boards.forEach((box, k) => {
    const s = seenOf(p, k)
    const fen = s.source === 'game' ? fenAt(games[s.game].tree, s.node) : s.fen
    // What was not read for sure stays as it is printed: a wrong board is worse than an old one.
    if (s.sure && fen) known.push({ k, box, fen: / /.test(fen) ? fen : `${fen} w - - 0 1`, turned: s.turned, sureTurn: s.sureTurn, numbered: s.source === 'game', legal: playable(/ /.test(fen) ? fen : `${fen} w - - 0 1`) })
  })
  p.done = known.length
  p.left = p.boards.length - known.length
  report()
  if (!known.length) return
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
  const blob = await redraw(copy, width, height, known, wanted, opinions, settings!.words)
  if (!blob || turn !== p.turn) return
  const old = p.url
  p.url = URL.createObjectURL(blob)
  p.image.src = p.url
  const place = layout(width, height, known.map((b) => b.box), wanted)
  Object.assign(p.image.style, { width: `${Math.round(place.width)}px`, height: 'auto', maxWidth: '100%' })
  p.places = p.boards.map((b) => ({ x: (place.left + b.x * width) / place.width, y: (b.y * height) / place.height, width: (b.width * width) / place.width, height: (b.height * height) / place.height }))
  if (old) URL.revokeObjectURL(old)
}

const skinStyle = document.createElement('style')
/** Calibre empties the head for each page, so the look is put back with it. */
function wear() {
  skinStyle.textContent = (settings?.skin && TEXT_SKINS[settings.skin]?.css) || ''
  if (!skinStyle.isConnected) document.head.appendChild(skinStyle)
}

function report() {
  say({ chessViewer: 'redrawn', done: pictured.reduce((n, p) => n + p.done, 0), left: pictured.reduce((n, p) => n + p.left, 0) })
}

function read() {
  marks = []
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
  paint(targets, map)
  performance.mark('cv-paint')
  // Pictures are looked at when the reader comes near them: a page can have hundreds.
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      const image = target as HTMLImageElement
      if (!isIntersecting) continue
      watch.unobserve(image)
      if (!image.naturalWidth) { image.addEventListener('load', () => watch.observe(image), { once: true }); continue }
      const boards = boardsIn(image)
      if (!boards.length) continue
      const p: Pictured = { image, at: at[pictures.indexOf(image)], boards, places: boards, seen: boards.map(() => null), original: null, turn: 0, url: null, left: 0, done: 0 }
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
    }
  }, { rootMargin: '100%' })
  pictures.forEach((image) => watch.observe(image))
  const named = (g: RecognizedGame) => nameOf(text.slice(0, g.charStart).replaceAll(DIAGRAM_MARK, ''))
  const style = document.createElement('style')
  style.textContent = STYLE
  document.head.appendChild(style)
  wear()
  say({ chessViewer: 'games', page: String(Date.now()), games: games.map((g) => ({ ...g, source: '' })), labels: games.map((g) => named(g)) })
}

function mark(key: string) {
  now = key
  for (const m of marks) m.classList.toggle('cv-now', m.dataset.cv === key)
}

window.addEventListener('message', (event) => {
  const message = event.data as ToText
  if (!message?.chessViewer) return
  event.stopImmediatePropagation()
  if (message.chessViewer === 'show') mark(`${message.game}:${message.node}`)
  if (message.chessViewer === 'settings') {
    const before = JSON.stringify(settings?.diagrams)
    settings = message
    wear()
    if (before !== JSON.stringify(message.diagrams)) { pictured.forEach((p) => void dress(p)); report() }
  }
  if (message.chessViewer === 'opinion') {
    opinions.set(message.opinion.fen, message.opinion)
    for (const p of pictured) if (p.done && p.seen.some((s) => s && (s.source === 'game' ? fenAt(games[s.game].tree, s.node) : s.fen)?.startsWith(message.opinion.fen.split(' ')[0]))) void dress(p)
  }
}, true)

// The arrow keys go through the moves while the board is there and there are moves on the screen.
window.addEventListener('keydown', (e) => {
  const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!by || !settings?.board || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || (e.target as HTMLElement).closest?.('input, textarea, select')) return
  const inside = (m: HTMLElement) => { const r = m.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.left < window.innerWidth && r.top >= 0 && r.top < window.innerHeight }
  const moves = marks.filter((m) => m.dataset.cv)
  const to = stepTo(moves.map((m) => ({ key: m.dataset.cv!, seen: inside(m) })), now, by, games)
  if (to < 0) return
  const key = moves[to].dataset.cv!
  mark(key)
  say({ chessViewer: 'open', game: Number(key.split(':')[0]), node: key.slice(key.indexOf(':') + 1) })
  const paged = document.documentElement.scrollWidth > window.innerWidth + 1 || document.body.scrollWidth > window.innerWidth + 1
  // The move is on another page: calibre turns it, with this same key.
  if (!inside(moves[to]) && paged) return
  e.preventDefault()
  e.stopImmediatePropagation()
  if (!inside(moves[to])) moves[to].scrollIntoView({ block: 'center' })
}, true)

// calibre builds each page in this same document and says so with this event.
let waiting = 0
document.addEventListener('DOMContentLoaded', () => { window.clearTimeout(waiting); waiting = window.setTimeout(read, 60) })
