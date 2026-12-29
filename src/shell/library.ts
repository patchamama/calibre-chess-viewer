import { t } from '../i18n'
import type { Own } from './ownLibrary'
import { catalogue, epubLink, numberOf, searchCatalogue } from './gutenberg'

/** Free books, of chess or not, that a page can read: copies beside this page, and the Internet Archive, which lets any page take its files. */
export interface FreeBook { id: string; title: string; author: string; year: string; lang: string; cover: string; /** A copy beside this page. */ file?: string; old?: boolean; /** Read by a machine from a scan. */ scan?: boolean; /** It is of the reader's own library on GitHub (ownLibrary.ts). */ mine?: Own }
export const LANGS = ['', 'en', 'es', 'de', 'fr', 'it', 'pt', 'ru'] as const
export const PAGE = 24
const CODES: Record<string, string> = { en: 'eng OR English OR en', es: 'spa OR Spanish OR es', de: 'ger OR German OR de', fr: 'fre OR French OR fr', it: 'ita OR Italian OR it', pt: 'por OR Portuguese OR pt', ru: 'rus OR Russian OR ru' }
const CHESS = ['chess', 'ajedrez', 'schach', 'schachspiel', 'schachspiels', 'échecs', 'echecs', 'scacchi', 'xadrez', 'шахматы', 'шахматной']

/** What a book is about, in the words that libraries use for it. Chess first: it is what this page is for. */
export const KINDS = {
  chess: CHESS,
  any: [],
  fiction: ['fiction', 'novel', 'novels', 'novela', 'roman', 'romans', 'romanzo', 'erzählung'],
  adventure: ['adventure', '"adventure stories"', 'aventuras', 'aventures', 'abenteuer'],
  mystery: ['mystery', 'detective', 'crime', 'policiaca', 'policier', 'kriminal'],
  scifi: ['"science fiction"', 'fantasy', 'utopias', '"ciencia ficción"'],
  children: ['"juvenile fiction"', '"children\'s stories"', '"fairy tales"', 'cuentos', 'märchen', '"contes de fées"'],
  poetry: ['poetry', 'poesía', 'poésie', 'gedichte', 'lyrik', 'poesia'],
  drama: ['drama', 'theater', 'theatre', 'teatro', 'théâtre', 'plays'],
  history: ['history', 'historia', 'histoire', 'geschichte', 'storia'],
  lives: ['biography', 'autobiography', 'biografía', 'biographie', 'memoirs', 'correspondence'],
  philosophy: ['philosophy', 'filosofía', 'philosophie', 'filosofia', 'ethics'],
  religion: ['religion', 'theology', 'bible', 'religión', 'teología'],
  science: ['science', 'mathematics', 'physics', '"natural history"', 'ciencia', 'matemáticas', 'wissenschaft'],
  art: ['art', 'music', 'painting', 'architecture', 'arte', 'música', 'musik', 'kunst'],
  travel: ['travel', '"description and travel"', 'voyages', 'viajes', 'reisen'],
  games: ['games', 'puzzles', '"amusements"', 'juegos', 'spiele', 'jeux', 'checkers'],
  cooking: ['cooking', 'cookery', 'recipes', 'cocina', 'cuisine', 'kochbuch'],
} satisfies Record<string, string[]>
export type Kind = keyof typeof KINDS
/** Where they are looked for: everything of the Archive, or its copy of the whole Project Gutenberg, whose own site does not let a page take its files. */
export const SOURCES = ['', 'gutenberg'] as const
export type Source = (typeof SOURCES)[number]

/** Books whose rights are over in the United States, by their year, or that are given with a free licence. The Archive also keeps others, which are left out. */
export function queryOf(words: string, lang: string, year = new Date().getFullYear(), kind: Kind = 'chess', source: Source = ''): string {
  const any = `(${KINDS[kind].join(' OR ')})`
  // A word of the title and another of the author, together.
  const own = (words.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => `(title:(${w}) OR creator:(${w}) OR subject:(${w}))`)
  return [
    ...(kind === 'any' ? [] : kind === 'chess' ? [`(title:${any} OR subject:${any})`] : [`subject:${any}`]), 'mediatype:texts', 'format:EPUB', '-access-restricted-item:true',
    ...(source === 'gutenberg' ? ['collection:gutenberg'] : []),
    // Those that nobody asked for by a word are not shown at the top of a list.
    ...(kind !== 'chess' && !own.length ? ['-subject:(erotic OR erotica OR "erotic literature" OR "erotic stories" OR pornography OR sex)', '-title:(erotic OR lust OR dirne)'] : []),
    `(date:[1400-01-01 TO ${year - 96}-12-31] OR collection:gutenberg OR licenseurl:*creativecommons* OR licenseurl:*publicdomain*)`,
    ...own, ...(CODES[lang] ? [`language:(${CODES[lang]})`] : []),
  ].join(' AND ')
}

const first = (v: unknown) => String((Array.isArray(v) ? v[0] : v) ?? '')
export async function findBooks(words: string, lang: string, page: number, signal: AbortSignal, kind: Kind = 'chess', source: Source = ''): Promise<{ total: number; books: FreeBook[] }> {
  const own = source === 'gutenberg' ? await catalogue() : null
  if (own) return searchCatalogue(own, words, lang, kind, page, PAGE)
  const ask = new URLSearchParams({ q: queryOf(words, lang, undefined, kind, source), rows: String(PAGE), page: String(page + 1), output: 'json' })
  for (const f of ['identifier', 'title', 'creator', 'year', 'language']) ask.append('fl[]', f)
  ask.append('sort[]', 'downloads desc')
  const answer = await fetch(`https://archive.org/advancedsearch.php?${ask}`, { signal })
  if (!answer.ok) throw new Error(`archive.org: ${answer.status}`)
  const { response } = await answer.json() as { response: { numFound: number; docs: Record<string, unknown>[] } }
  return { total: response.numFound, books: response.docs.map((d) => ({ id: first(d.identifier), title: first(d.title), author: first(d.creator), year: first(d.year), lang: first(d.language), cover: `https://archive.org/services/img/${encodeURIComponent(first(d.identifier))}` })) }
}

/** The books beside this page (scripts/free-books.mjs), when whoever put it there took them. */
export async function booksHere(): Promise<FreeBook[]> {
  try { const answer = await fetch('free/books.json'); return answer.ok ? await answer.json() as FreeBook[] : [] } catch { return [] }
}

/** The book cannot be taken by a page: its reader takes it from this address, and opens the file. */
export class ByHand extends Error { constructor(readonly link: string) { super(t.byHand) } }

/** Where the file of a book is: for this page (`url`), and to be copied (`link`), since the Archive has another address for each. */
export async function addressOf(book: FreeBook, signal: AbortSignal): Promise<{ url: string; link: string; size: number }> {
  const beside = (file: string) => ({ url: file, link: new URL(file, location.href).href, size: 0 })
  if (book.file) return beside(book.file)
  let found = book.id
  const number = numberOf(book)
  const mine = number && (await booksHere()).find((b) => b.id === book.id)?.file
  if (mine) return beside(mine)
  if (number) {
    if ((await catalogue())?.relay) return { url: `free/gutenberg.php?id=${number}`, link: epubLink(number), size: 0 }
    // The site of the Project does not let a page take its files; the Archive keeps a copy of many of them.
    const copy = await fetch(`https://archive.org/advancedsearch.php?${new URLSearchParams({ q: `identifier:*${number}gut AND collection:gutenberg`, 'fl[]': 'identifier', rows: '20', output: 'json' })}`, { signal })
    const { response } = await copy.json() as { response: { docs: { identifier: string }[] } }
    const kept = response.docs.find((d) => new RegExp(`(^|\\D)0*${number}gut$`).test(d.identifier))
    if (!kept) throw new ByHand(epubLink(number))
    found = kept.identifier
  }
  const id = encodeURIComponent(found)
  const answer = await fetch(`https://archive.org/metadata/${id}/files`, { signal })
  if (!answer.ok) throw new Error(`archive.org: ${answer.status}`)
  const { result = [] } = await answer.json() as { result?: { name: string; size?: string }[] }
  const epubs = result.filter((f) => /\.epub$/i.test(f.name))
  // The one with its pictures, for the diagrams.
  const file = epubs.find((f) => /images\.epub$/i.test(f.name)) ?? epubs[0]
  // A third of its copies of the Project have only the text: to ask again would not help.
  if (!file && number) throw new ByHand(epubLink(number))
  if (!file) throw new Error('archive.org: EPUB?')
  const path = `${id}/${file.name.split('/').map(encodeURIComponent).join('/')}`
  return { url: `https://archive.org/cors/${path}`, link: `https://archive.org/download/${path}`, size: Number(file.size) || 0 }
}
