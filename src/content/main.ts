import { extractProseText, piecesByTextNode, planMoveTargets, type MoveTarget } from '../chess/proseText'
import type { FromText, ToText } from '../chess/protocol'
import { DIAGRAM_MARK, recognizeGames, unanchoredMoves, type RecognizedGame } from '../chess/shared'
import { squaresOf } from '../chess/fen'
import { boardsIn, type Box } from './findBoards'
import { fenOfDiagram, findNode, turnIn } from './position'
import { placementOf, readPicture, seenFromBlack } from './readPieces'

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

function openDiagram(image: HTMLImageElement, at: number, box: Box) {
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
  if (said) { say({ chessViewer: 'diagram', fen: said, source: 'text', turned, picture, game: -1, node: null }); return }
  // A square or two can be badly printed or badly read: the game says what they are.
  const place = squares && (findNode(games, squares, at) ?? findNode(games, squares, at, reading.sure > 0.9 ? 1 : 2))
  if (place) { mark(`${place.game}:${place.node}`); say({ chessViewer: 'diagram', fen: null, source: 'game', turned, picture, ...place }); return }
  say({ chessViewer: 'diagram', fen: squares && fenOfDiagram(squares, turnIn(text.slice(0, at), text.slice(at))), source: 'picture', turned, picture, game: -1, node: null })
}

function read() {
  marks = []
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
