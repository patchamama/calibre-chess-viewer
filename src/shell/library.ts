/** Free chess books that a page can read: copies beside this page, and the Internet Archive, which lets any page take its files. */
export interface FreeBook { id: string; title: string; author: string; year: string; lang: string; cover: string; /** A copy beside this page. */ file?: string; old?: boolean; /** Read by a machine from a scan. */ scan?: boolean }
export const LANGS = ['', 'en', 'es', 'de', 'fr', 'it', 'pt', 'ru'] as const
export const PAGE = 24
const CODES: Record<string, string> = { en: 'eng OR English OR en', es: 'spa OR Spanish OR es', de: 'ger OR German OR de', fr: 'fre OR French OR fr', it: 'ita OR Italian OR it', pt: 'por OR Portuguese OR pt', ru: 'rus OR Russian OR ru' }
const CHESS = ['chess', 'ajedrez', 'schach', 'schachspiel', 'schachspiels', 'échecs', 'echecs', 'scacchi', 'xadrez', 'шахматы', 'шахматной']

/** Books whose rights are over in the United States, by their year, or that are given with a free licence. The Archive also keeps others, which are left out. */
export function queryOf(words: string, lang: string, year = new Date().getFullYear()): string {
  const any = `(${CHESS.join(' OR ')})`
  // A word of the title and another of the author, together.
  const own = (words.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => `(title:(${w}) OR creator:(${w}) OR subject:(${w}))`)
  return [
    `(title:${any} OR subject:${any})`, 'mediatype:texts', 'format:EPUB', '-access-restricted-item:true',
    `(date:[1400-01-01 TO ${year - 96}-12-31] OR collection:gutenberg OR licenseurl:*creativecommons* OR licenseurl:*publicdomain*)`,
    ...own, ...(CODES[lang] ? [`language:(${CODES[lang]})`] : []),
  ].join(' AND ')
}

const first = (v: unknown) => String((Array.isArray(v) ? v[0] : v) ?? '')
export async function findBooks(words: string, lang: string, page: number, signal: AbortSignal): Promise<{ total: number; books: FreeBook[] }> {
  const ask = new URLSearchParams({ q: queryOf(words, lang), rows: String(PAGE), page: String(page + 1), output: 'json' })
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

/** Reads an address, telling how much of it has come. */
async function take(url: string, size: number, progress: (come: number, whole: number) => void, signal: AbortSignal): Promise<Uint8Array> {
  const answer = await fetch(url, { signal })
  if (!answer.ok) throw new Error(`${new URL(url, location.href).hostname}: ${answer.status}`)
  return whole(answer, progress, size)
}

/** The body of an answer, telling how much of it has come. */
export async function whole(answer: Response, progress: (come: number, whole: number) => void, size = 0): Promise<Uint8Array> {
  if (!answer.body) return new Uint8Array(await answer.arrayBuffer())
  const all = size || Number(answer.headers.get('content-length')) || 0
  const parts: Uint8Array[] = []
  let come = 0
  for (const reader = answer.body.getReader(); ;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    come += value.length
    progress(come, Math.max(all, all && come))
  }
  if (size && come < size) throw new Error(`${come} / ${size}`)
  return new Uint8Array(await new Blob(parts as BlobPart[]).arrayBuffer())
}

export async function takeBook(book: FreeBook, progress: (come: number, whole: number) => void, signal: AbortSignal): Promise<{ bytes: Uint8Array; name: string }> {
  const name = `${book.title}.epub`
  if (book.file) return { bytes: await take(book.file, 0, progress, signal), name }
  const id = encodeURIComponent(book.id)
  const answer = await fetch(`https://archive.org/metadata/${id}/files`, { signal })
  const { result = [] } = await answer.json() as { result?: { name: string; size?: string }[] }
  const epubs = result.filter((f) => /\.epub$/i.test(f.name))
  // The one with its pictures, for the diagrams.
  const file = epubs.find((f) => /images\.epub$/i.test(f.name)) ?? epubs[0]
  if (!file) throw new Error('archive.org: EPUB?')
  return { bytes: await take(`https://archive.org/cors/${id}/${file.name.split('/').map(encodeURIComponent).join('/')}`, Number(file.size) || 0, progress, signal), name }
}
