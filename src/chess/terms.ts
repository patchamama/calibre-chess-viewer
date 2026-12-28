/** An entry of the dictionary as the text of a book needs it: its words, and what is said in short. */
export interface Term { id: string; names: string[]; short: string }

/** What every chess book says on every page is not explained. */
export const PLAIN = new Set(['board', 'file', 'rank', 'diagonal', 'centre', 'king', 'queen', 'rook', 'bishop', 'knight', 'pawn', 'exchange-values', 'castling', 'check', 'checkmate', 'draw', 'resign', 'variation', 'fide', 'sacrifice', 'development', 'theory', 'clock', 'problem', 'study', 'space', 'chain', 'signs', 'pgn', 'fen', 'exchange', 'simplify', 'titles', 'overload', 'removing', 'interference', 'clearance', 'legal', 'reti', 'engine', 'transposition', 'threefold', 'opening-phase', 'middlegame', 'endgame-phase', 'minor-major', 'material', 'threat', 'strategy-tactics', 'counterattack', 'illegal-move', 'arbiter', 'scoresheet', 'coordination', 'forced-move', 'norm', 'second', 'friendly', 'light-dark', 'plan', 'tension', 'trap', 'analysis', 'intuition', 'visualisation', 'variant', 'main-line', 'move-order', 'evaluation', 'draw-offer', 'critical-position'])

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
const COMMON: Record<string, RegExp> = { es: /^(que|los|las|del|una|por|con|para|como|pero)$/, en: /^(the|and|of|that|this|with|was|from|have|which)$/, de: /^(der|die|und|das|ist|nicht|mit|den|ein|auf)$/ }
/** The language of a text among those of the dictionary. */
export function languageOf(text: string): 'en' | 'es' | 'de' | null {
  const words = text.slice(0, 40000).toLowerCase().match(/\p{L}+/gu) ?? []
  const [[lang, n]] = Object.entries(COMMON).map(([l, x]) => [l, words.filter((w) => x.test(w)).length] as const).sort((a, b) => b[1] - a[1])
  return n > words.length * 0.04 ? (lang as 'en') : null
}

export interface Found { id: string; start: number; end: number }
/** Where each term is said for the first time. A name (with a capital, as "Tal" or "Lucena") must have it in the book too. */
export function findTerms(text: string, terms: Term[]): Found[] {
  const by = new Map<string, { id: string; name: string }>()
  for (const { id, names } of terms) for (const name of names) if (name.length > 2 && !by.has(plain(name).toLowerCase())) by.set(plain(name).toLowerCase(), { id, name })
  if (!by.size) return []
  const all = [...by.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'))
  // Each letter of the text keeps its place without its accent.
  const flat = [...text].length === text.length ? Array.from(text, (c) => { const p = plain(c); return p.length === 1 ? p : c }).join('') : text
  const out: Found[] = []
  const seen = new Set<string>()
  // The plural of a term of one language or another: "clavadas", "forks", "alfiles malos".
  for (const m of flat.matchAll(new RegExp(`(?<![\\p{L}\\p{N}-])(${all.join('|')})(?:e?s|en|n)?(?![\\p{L}\\p{N}])`, 'giu'))) {
    const { id, name } = by.get(m[1].toLowerCase().replace(/\s+/g, ' '))!
    if (seen.has(id)) continue
    const proper = name[0] !== name[0].toLowerCase()
    if (proper && m[0][0] === m[0][0].toLowerCase()) continue
    // "Tal vez", "Ding dong": a short name that begins a sentence may be any word.
    if (proper && name.length <= 4 && !/\p{L}[,;]?\s$/u.test(flat.slice(Math.max(0, m.index - 3), m.index))) continue
    seen.add(id)
    out.push({ id, start: m.index, end: m.index + m[0].length })
  }
  return out
}

/** Which words of a text are called: none, all, only those that a beginner may not know, or only people. */
export const LEVELS = ['off', 'all', 'advanced', 'players'] as const
export type Level = (typeof LEVELS)[number]
export function inLevel(level: Level, { id, part }: { id: string; part: string }): boolean {
  const person = part === 'champion' || part === 'player'
  return level === 'all' || (level === 'players' && person) || (level === 'advanced' && !person && !PLAIN.has(id))
}
