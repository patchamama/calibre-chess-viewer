import interfaceData from './interface-data.json'
import { renderBook, type Rendered } from './render'
import { getBoards, getBook, openBook } from './store'

/** What the content server of calibre answers to its viewer, worked out here from the books kept in the browser. */
export type Answer = { body: string | Uint8Array | Blob; type: string } | null

let last: { id: number; rendered: Promise<Rendered> } | null = null

async function render(id: number): Promise<Rendered> {
  const book = await openBook(id)
  if (!book) throw new Error('This book is no longer in the browser')
  const { card, epub } = book
  const boards = await getBoards(id)
  const read = Object.values(boards).reduce((n, p) => n + p.filter(Boolean).length, 0)
  return renderBook(epub, {
    uid: crypto.randomUUID?.() ?? String(Math.random()).slice(2), hash: { size: card.size, mtime: String(card.added), hash: `${card.hash}${read ? `-${read}` : ''}` },
    metadata: { title: card.title, authors: card.author ? card.author.split(' & ') : [], languages: card.lang ? [card.lang] : [], formats: ['epub'], id }, boards,
  })
}

function rendered(id: number, again = false): Promise<Rendered> {
  if (again || last?.id !== id) {
    const mine = { id, rendered: render(id) }
    last = mine
    mine.rendered.catch(() => { if (last === mine) last = null })
  }
  return last!.rendered
}

const json = (value: unknown): Answer => ({ body: JSON.stringify(value), type: 'application/json' })

/** Drawn when the book has no picture of a cover: the viewer always asks for one. */
async function plainCover(title: string): Promise<Blob> {
  const canvas = Object.assign(document.createElement('canvas'), { width: 600, height: 800 })
  const c = canvas.getContext('2d')!
  c.fillStyle = '#22443b'; c.fillRect(0, 0, 600, 800)
  c.fillStyle = '#f2ead8'; c.font = '600 44px Georgia, serif'; c.textAlign = 'center'
  let line = ''
  let y = 300
  for (const word of title.split(' ')) { if (c.measureText(`${line} ${word}`).width > 500) { c.fillText(line, 300, y); y += 56; line = '' } line = `${line} ${word}`.trim() }
  c.fillText(line, 300, y)
  return new Promise((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.9))
}

/** Undefined: not an address of the server. Null: not found. */
export async function answer(path: string, query: URLSearchParams): Promise<Answer | undefined> {
  const [first, second = '', ...rest] = path.split('/').map(decodeURIComponent)
  if (path === 'ajax-setup') return json({ auto_reload_port: 0, allow_console_print: false, ajax_timeout: 300 })
  if (path === 'interface-data/init' || path === 'interface-data/books-init') return json(interfaceData)
  if (first === 'interface-data') return json(second === 'update' || second === 'newly-added' ? interfaceData : {})
  if (first === 'reader-profiles') return json({})
  if (first === 'book-manifest') {
    try { return json((await rendered(Number(second), query.has('force_reload'))).manifest) } catch (e) { return json({ job_status: 'finished', aborted: false, traceback: (e as Error).message }) }
  }
  if (first === 'book-file') {
    const { files, types } = await rendered(Number(second))
    const name = rest.slice(3).join('/')
    const body = files.get(name)
    return body === undefined ? null : { body, type: types.get(name) ?? 'application/octet-stream' }
  }
  if (first === 'get' && second === 'cover') {
    const card = await getBook(Number(rest[0]))
    const body = card?.cover ?? (await plainCover(card?.title ?? ''))
    return { body, type: body.type }
  }
  if (/^book-(set-last-read-position|get-last-read-position|update-annotations|get-annotations|set-storage|get-storage)$/.test(first)) return json({})
  return undefined
}
