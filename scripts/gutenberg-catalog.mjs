#!/usr/bin/env node
/**
 * The whole catalogue of Project Gutenberg in one small file beside the page, public/free/gutenberg.bin, so that it is searched in the browser.
 * It comes from the list that Project Gutenberg publishes for this (https://www.gutenberg.org/ebooks/offline_catalogs.html), made again every day.
 *   node scripts/gutenberg-catalog.mjs [pg_catalog.csv.gz] [--relay]
 * --relay: the page is on a server with PHP. gutenberg.php is put beside it, and brings a chosen book, since the site of the Project lets no other page take its files.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'

const from = process.argv.slice(2).find((a) => !a.startsWith('--'))
const relay = process.argv.includes('--relay')
const bytes = from ? readFileSync(from) : Buffer.from(await (await fetch('https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz')).arrayBuffer())
const csv = gunzipSync(bytes).toString('utf8')

/** The rows of a CSV file, with line ends and quotes inside its fields. */
export function* rowsOf(text) {
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) { if (c !== '"') field += c; else if (text[i + 1] === '"') { field += '"'; i++ } else quoted = false; continue }
    if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); yield row; row = []; field = '' }
    else field += c
  }
  if (field || row.length) { row.push(field); yield row }
}

/** The subjects of the search, by the categories that the Project gives to its books. */
const KINDS = {
  fiction: /Novels|Short Stories|Romance/, adventure: /Adventure/, mystery: /Crime, Thrillers/, scifi: /Science-Fiction/, children: /Children/, poetry: /Poetry/, drama: /Plays/, history: /History - |Archaeology/,
  lives: /Biographies|Essays, Letters/, philosophy: /Philosophy/, religion: /Religio|Mythology/, science: /Science - |Mathematics|Engineering|Nature|Health/, art: /Category: (Art|Music|Architecture)/, travel: /Travel/, games: /Sports\/Hobbies/, cooking: /Cooking/,
}
const kinds = ['chess', ...Object.keys(KINDS), 'erotica', 'classic']
const clean = (s) => s.replace(/\s+/g, ' ').trim()
// "Carroll, Lewis, 1832-1898" and what each one did.
const authorOf = (s) => s.split(';').slice(0, 3).map((a) => clean(a).replace(/,? *-?\d{1,4}\??( BCE)?-? *(\d{1,4}\??( BCE)?)?(?=$| \[)/, '').replace(/ \[[^\]]*\]/, '')).filter(Boolean).join('; ')

const [head, ...rows] = rowsOf(csv)
const at = Object.fromEntries(head.map((h, i) => [h, i]))
for (const h of ['Text#', 'Type', 'Title', 'Language', 'Authors', 'Subjects', 'Bookshelves']) if (at[h] === undefined) throw new Error(`The catalogue has no column ${h}`)
const languages = {}
const lines = []
for (const r of rows) {
  if (r[at.Type] !== 'Text') continue
  const [title, language, subjects, shelves] = ['Title', 'Language', 'Subjects', 'Bookshelves'].map((h) => clean(r[at[h]]))
  const said = Object.entries(KINDS).flatMap(([k, x]) => (x.test(shelves) ? [k] : []))
  if (/\bchess(?!m)/i.test(`${title}; ${subjects}; ${shelves}`) || /\b(ajedrez|échecs|schachs?|shakki\w*|szachy)\b/i.test(title)) said.unshift('chess')
  if (/Erotica/.test(shelves) || /erotic/i.test(subjects)) said.push('erotica')
  if (/Classics of Literature/.test(shelves)) said.push('classic')
  for (const l of language.split('; ')) languages[l] = (languages[l] ?? 0) + 1
  lines.push([r[at['Text#']], title, authorOf(r[at.Authors]), language, said.map((k) => String.fromCharCode(97 + kinds.indexOf(k))).join(''), subjects.split('; ').map((s) => s.replace(/ -- /g, ', ')).slice(0, 3).join('; ')].join('\t'))
}
if (lines.length < 50000) throw new Error(`Only ${lines.length} books: the catalogue is not whole`)
const top = { made: new Date().toISOString().slice(0, 10), kinds, languages, relay }
mkdirSync('public/free', { recursive: true })
// Not called .gz, which some servers send as if it were the text itself.
const out = gzipSync([JSON.stringify(top), ...lines].join('\n'), { level: 9 })
writeFileSync('public/free/gutenberg.bin', out)
if (relay) copyFileSync('scripts/gutenberg.php', 'public/free/gutenberg.php')
console.log(lines.length, 'books,', Object.keys(languages).length, 'languages,', (out.length / 1e6).toFixed(1), 'MB')
