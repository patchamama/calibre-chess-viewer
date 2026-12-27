/**
 * What calibre does to the style of a book before showing it (srv/fast_css_transform.cpp):
 * absolute font sizes become rem so that the reader can change them, page breaks become
 * column breaks, the prefixed writing modes the standard one, and every address goes
 * through `url`. Port of the parts of the tokenizer that this needs.
 */
const DPI = 96
const UNITS: Record<string, number> = { px: 1, mm: DPI / 25.4, cm: DPI / 2.54, in: DPI, pt: DPI / 72, pc: DPI / 6, q: DPI / 101.6 }
const KEYWORDS: Record<string, string> = { 'xx-small': '0.5rem', 'x-small': '0.625rem', small: '0.8rem', medium: '1rem', large: '1.125rem', 'x-large': '1.5rem', 'xx-large': '2rem', 'xxx-large': '2.55rem' }
const WRITING = new Set(['-webkit-writing-mode', '-epub-writing-mode'])
const PAGE_BREAK = /^page-break-(before|after|inside)$/

const COMMENT = String.raw`\/\*[\s\S]*?(?:\*\/|$)`
const STRING = String.raw`"(?:[^"\\]|\\[\s\S])*(?:"|$)|'(?:[^'\\]|\\[\s\S])*(?:'|$)`
const URL_TOKEN = String.raw`[uU][rR][lL]\(\s*(?:${STRING}|(?:[^)\\"']|\\[\s\S])*)\s*(?:\)|$)`
/** The pieces that a declaration cannot be cut through. */
const PIECES = new RegExp(`${COMMENT}|${URL_TOKEN}|${STRING}|\\\\[\\s\\S]|[{};@(),]|[^{};@(),"'\\\\/uU]+|[\\s\\S]`, 'g')

const unescape = (s: string) => s.replace(/\\(?:([0-9a-fA-F]{1,6})\s?|\r?\n|([\s\S]))/g, (_, hex?: string, char?: string) => (hex ? String.fromCodePoint(Math.min(parseInt(hex, 16) || 0xfffd, 0x10ffff)) : char ?? ''))
const quoted = (s: string) => `"${s.replace(/["\\]/g, '\\$&').replace(/\n/g, '\\a ')}"`

type Url = (url: string) => string

/** The address of a url(…) token or a string. */
function addressOf(token: string): string {
  const inner = /^url\(/i.test(token) ? token.replace(/^url\(\s*/i, '').replace(/\s*\)$/, '') : token
  const s = /^["']/.test(inner) ? inner.slice(1, inner.length > 1 && inner.endsWith(inner[0]) ? -1 : undefined) : inner
  return unescape(s)
}

const withUrls = (text: string, url?: Url, strings = false): string => {
  if (!url) return text
  return text.replace(new RegExp(`${COMMENT}|(${URL_TOKEN})|(${STRING})`, 'g'), (all, address?: string, string?: string) => {
    if (address) { const old = addressOf(address); return old ? `url(${quoted(url(old))})` : all }
    return string && strings ? quoted(url(addressOf(string))) : all
  })
}

const number = (n: number) => String(Number(n.toPrecision(15)))

function fontSize(value: string): string {
  return value.replace(new RegExp(`${COMMENT}|${URL_TOKEN}|${STRING}|(?<![\\w.#-])([+-]?(?:\\d*\\.)?\\d+(?:e[+-]?\\d+)?)(px|mm|cm|in|pt|pc|q)(?![\\w-])|(?<![\\w-])(xxx?-large|xx?-small|x-large|small|medium|large)(?![\\w-])`, 'gi'), (all, size?: string, unit?: string, word?: string) => {
    if (size && unit) return `${number((Number(size) * UNITS[unit.toLowerCase()]) / 16)}rem`
    return word ? KEYWORDS[word.toLowerCase()] : all
  })
}

function declaration(text: string, url?: Url): string {
  const m = /^((?:\s|\/\*[\s\S]*?\*\/)*)([-\w\\\u0080-\uffff]+)((?:\s|\/\*[\s\S]*?\*\/)*):([\s\S]*)$/.exec(text)
  if (!m) return withUrls(text, url)
  const [, before, written, space, rest] = m
  const name = unescape(written).toLowerCase()
  const value = withUrls(rest, url)
  if (name === 'font-size' || name === 'font') return `${before}${written}${space}:${fontSize(value)}`
  if (WRITING.has(name)) return `${before}writing-mode${space}:${value}`
  const page = PAGE_BREAK.exec(name)
  if (!page) return `${before}${written}${space}:${value}`
  const plain = value.trimEnd()
  return `${before}break-${page[1]}${space}:${plain}; -webkit-column-break-${page[1]}:${plain}${value.slice(plain.length)}`
}

/** A style sheet, or the declarations of a style attribute, as calibre serves it. */
export function transformCss(css: string, options: { url?: Url; declarations?: boolean } = {}): string {
  const { url } = options
  let out = ''
  let piece = ''
  let round = 0
  // Whether the text being read can be a declaration: always in an attribute, in a sheet inside a block.
  let depth = options.declarations ? 1 : 0
  const flush = (end: string) => {
    const rule = /^\s*@/.test(piece.replace(/\/\*[\s\S]*?\*\//g, ''))
    if (rule || end === '{' || depth === 0) out += withUrls(piece, url, /^\s*@import\b/i.test(piece.replace(/\/\*[\s\S]*?\*\//g, '')))
    else out += declaration(piece, url)
    piece = ''
    out += end
  }
  for (const token of css.match(PIECES) ?? []) {
    if (token === '(') round++
    if (token === ')') round = Math.max(0, round - 1)
    if (round > 0 || !/^[{};]$/.test(token)) { piece += token; continue }
    flush(token)
    if (token === '{') depth++
    if (token === '}') depth = Math.max(options.declarations ? 1 : 0, depth - 1)
  }
  flush('')
  return out
}
