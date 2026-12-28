// Takes a few free chess books from Project Gutenberg, which does not let a page of another site
// read its files, and leaves them beside this page: node scripts/free-books.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { unzipSync } from 'fflate'

const BOOKS = [
  { n: 33870, title: 'Chess Fundamentals', author: 'José Raúl Capablanca', year: '1921', old: true },
  { n: 78804, title: 'Studies of Chess', author: 'Peter Pratt', year: '1803' },
  { n: 16377, title: 'The Blue Book of Chess', author: 'Howard Staunton', year: '1910' },
  { n: 34180, title: 'The Exploits and Triumphs, in Europe, of Paul Morphy', author: 'Frederick Milnes Edge', year: '1859' },
  { n: 4902, title: 'Chess History and Reminiscences', author: 'Henry Edward Bird', year: '1893' },
  { n: 10672, title: 'Game and Playe of the Chesse', author: 'Jacobus de Cessolis', year: '1474' },
]
const to = new URL('../public/free/', import.meta.url)
mkdirSync(to, { recursive: true })
const list = []
for (const { n, ...book } of BOOKS) {
  const answer = await fetch(`https://www.gutenberg.org/ebooks/${n}.epub3.images`, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; reader)' } })
  const bytes = new Uint8Array(await answer.arrayBuffer())
  if (!answer.ok || !unzipSync(bytes, { filter: (f) => f.name === 'META-INF/container.xml' })['META-INF/container.xml']) { console.error(`${n}: ${answer.status}`); continue }
  writeFileSync(new URL(`pg${n}.epub`, to), bytes)
  list.push({ id: `pg${n}`, ...book, lang: 'en', cover: `https://www.gutenberg.org/cache/epub/${n}/pg${n}.cover.medium.jpg`, file: `free/pg${n}.epub` })
  console.log(n, book.title, Math.round(bytes.length / 1024), 'KB')
}
writeFileSync(new URL('books.json', to), JSON.stringify(list, null, 1))
