// Takes a few free chess books from Project Gutenberg, which does not let a page of another site
// read its files, and leaves them beside this page: node scripts/free-books.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { unzipSync } from 'fflate'

const BOOKS = [
  { n: 33870, title: 'Chess Fundamentals', author: 'José Raúl Capablanca', year: '1921', old: true },
  { n: 78804, title: 'Studies of Chess', author: 'Peter Pratt', year: '1803' },
  { n: 16377, title: 'The Blue Book of Chess', author: 'Howard Staunton', year: '1910', old: true },
  { n: 34180, title: 'The Exploits and Triumphs, in Europe, of Paul Morphy', author: 'Frederick Milnes Edge', year: '1859' },
  { n: 4902, title: 'Chess History and Reminiscences', author: 'Henry Edward Bird', year: '1893', old: true },
  { n: 10672, title: 'Game and Playe of the Chesse', author: 'Jacobus de Cessolis', year: '1474' },
]
/** From the Internet Archive, by its name there: scans, so their old notation is read only in part. */
const SCANS = [
  { id: 'commonsenseinche00laskrich', title: 'Common Sense in Chess', author: 'Emanuel Lasker', year: '1910', lang: 'en', old: true, scan: true },
  { id: 'morphysgamesofch00morpiala', title: 'Morphy’s Games of Chess', author: 'Paul Morphy, Johann Löwenthal', year: '1898', lang: 'en', old: true, scan: true },
  { id: 'grandinternation00unse', title: 'The Grand International Masters’ Chess Tournament at St. Petersburg', author: '—', year: '1914', lang: 'en', old: true, scan: true },
  { id: 'analisisdeljueg00vzgoog', title: 'Análisis del juego de ajedrez', author: 'Andrés Clemente Vázquez', year: '1874', lang: 'es', old: true, scan: true },
]
const to = new URL('../public/free/', import.meta.url)
mkdirSync(to, { recursive: true })
const list = []
// Written after each book: a slow site does not lose those that already came.
const add = (book) => { list.push(book); writeFileSync(new URL('books.json', to), JSON.stringify(list, null, 1)) }
for (const { n, ...book } of BOOKS) {
  const answer = await fetch(`https://www.gutenberg.org/ebooks/${n}.epub3.images`, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; reader)' } })
  const bytes = new Uint8Array(await answer.arrayBuffer())
  if (!answer.ok || !unzipSync(bytes, { filter: (f) => f.name === 'META-INF/container.xml' })['META-INF/container.xml']) { console.error(`${n}: ${answer.status}`); continue }
  writeFileSync(new URL(`pg${n}.epub`, to), bytes)
  add({ id: `pg${n}`, ...book, lang: 'en', cover: `https://www.gutenberg.org/cache/epub/${n}/pg${n}.cover.medium.jpg`, file: `free/pg${n}.epub` })
  console.log(n, book.title, Math.round(bytes.length / 1024), 'KB')
}
for (const book of SCANS) {
  const { result } = await (await fetch(`https://archive.org/metadata/${book.id}/files`)).json()
  const epub = result.find((f) => /\.epub$/i.test(f.name))
  const answer = epub && await fetch(`https://archive.org/cors/${book.id}/${encodeURIComponent(epub.name)}`)
  if (!answer?.ok) { console.error(`${book.id}: ${answer?.status}`); continue }
  const bytes = new Uint8Array(await answer.arrayBuffer())
  writeFileSync(new URL(`${book.id}.epub`, to), bytes)
  add({ ...book, cover: `https://archive.org/services/img/${book.id}`, file: `free/${book.id}.epub` })
  console.log(book.title, Math.round(bytes.length / 1024), 'KB')
}
