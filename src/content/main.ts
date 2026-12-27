import { extractProseText, nodeBeforeOffset, piecesByTextNode, planMoveTargets, type MoveTarget } from '../chess/proseText'
import type { FromText, ToText } from '../chess/protocol'
import { DIAGRAM_MARK, recognizeGames, unanchoredMoves, type RecognizedGame } from '../chess/shared'
import { boardsIn, type Box } from './findBoards'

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

function link(className: string, open: (e: MouseEvent) => void): HTMLAnchorElement {
  const a = document.createElement('a')
  a.className = className
  a.href = 'javascript:void(0)'
  a.dataset.calibreRangeWrapper = 'chess'
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(e) })
  return a
}

function paint(targets: MoveTarget[], map: ReturnType<typeof extractProseText>['map']) {
  for (const [text, pieces] of piecesByTextNode(map, targets)) {
    // Each text is changed once for all its moves: a page can have thousands.
    const whole = text.data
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
    text.replaceWith(...parts)
  }
}

function openDiagram(image: Element, at: number, box: Box) {
  const said = [image.getAttribute('data-fen'), image.getAttribute('alt'), image.getAttribute('title')].map((t) => FEN.exec(t ?? '')?.[0]).find(Boolean) ?? null
  // Else the position of the game that surrounds it.
  const index = games.reduce((best, g, i) => (g.charStart <= at && (best < 0 || g.charStart > games[best].charStart) ? i : best), -1)
  const node = index < 0 ? null : nodeBeforeOffset(games[index].tree, at)
  let picture: string | null = null
  try {
    const source = image as HTMLImageElement
    const canvas = document.createElement('canvas')
    const { naturalWidth: w, naturalHeight: h } = source
    canvas.width = Math.round(w * box.width)
    canvas.height = Math.round(h * box.height)
    canvas.getContext('2d')!.drawImage(source, -w * box.x, -h * box.y, w, h)
    picture = canvas.width ? canvas.toDataURL('image/png') : null
  } catch { /* an SVG drawing, or a picture that cannot be read */ }
  say({ chessViewer: 'diagram', fen: said, guess: node?.fen ?? null, picture, game: index, node: node?.id ?? null })
}

function read() {
  marks = []
  const root = document.body
  if (!root) return
  performance.mark('cv-read')
  const { text, map } = extractProseText(root)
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
      const a = link('cv-diagram', (e) => {
        const box = image.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width
        const far = (b: Box) => Math.abs(b.x + b.width / 2 - x)
        openDiagram(image, at[pictures.indexOf(image)], boards.reduce((a, b) => (far(b) < far(a) ? b : a)))
      })
      image.replaceWith(a)
      a.appendChild(image)
    }
  }, { rootMargin: '100%' })
  pictures.forEach((image) => watch.observe(image))
  const lines = (g: RecognizedGame) => text.slice(0, g.charStart).split('\n').filter((l) => l.trim() && !l.includes(DIAGRAM_MARK)).slice(-1)[0]?.trim() ?? ''
  const style = document.createElement('style')
  style.textContent = STYLE
  document.head.appendChild(style)
  say({ chessViewer: 'games', page: String(Date.now()), games: games.map((g) => ({ ...g, source: '' })), labels: games.map((g) => lines(g).slice(0, 90)) })
}

function mark(key: string) {
  for (const m of marks) m.classList.toggle('cv-now', m.dataset.cv === key)
}

window.addEventListener('message', (event) => {
  const message = event.data as ToText
  if (message?.chessViewer === 'show') { event.stopImmediatePropagation(); mark(`${message.game}:${message.node}`) }
}, true)

// calibre builds each page in this same document and says so with this event.
let waiting = 0
document.addEventListener('DOMContentLoaded', () => { window.clearTimeout(waiting); waiting = window.setTimeout(read, 60) })
