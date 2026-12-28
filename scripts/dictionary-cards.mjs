/** What goes with the texts of the dictionary: the words of each entry in four languages, its article in Wikipedia, and the cards of the players. */
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { LANGS, playAll } from './dictionary-read.mjs'

export const FOUR = [...LANGS, 'fr']
/** words.txt: { id: { fr: [names], means: { language: { word, en, es, de } } } } */
export function wordsOf(file) {
  const out = {}
  let id
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line[0] === '#') continue
    const m = /^(en|es|de|fr) (.+?) = (.+)$/.exec(line)
    if (m) {
      const [en, es, de, ...more] = m[3].split('|').map((x) => x.trim())
      if (!id || !de || more.length) throw new Error(`words: ${line}`)
      out[id].means[m[1]] = { word: m[2], ...Object.fromEntries(Object.entries({ en, es, de }).filter(([, x]) => x !== '—')) }
      continue
    }
    const [name, fr, ...more] = line.split('|').map((x) => x.trim())
    if (!fr || more.length || out[name]) throw new Error(`words: ${line}`)
    id = name
    out[id] = { fr: fr.split(';').map((x) => x.trim()), means: {} }
  }
  return out
}
/** How an entry is called in the four languages, each with what its word means in the language of the reader. */
export const saidOf = (names, words, l) => FOUR.flatMap((k) => {
  const said = k === 'fr' ? words?.fr : names[k]
  if (!said?.length) return []
  const m = words?.means[k]
  return [{ language: k, names: said, ...(k !== l && m?.[l] && { word: m.word, means: m[l] }) }]
})
export function wikiOf(titles, l) {
  const language = titles?.[l] ? l : titles?.en ? 'en' : null
  if (!language) return null
  const [title, part] = titles[language].split('#')
  const safe = (s) => encodeURIComponent(s.replaceAll(' ', '_')).replace(/%2C/g, ',').replace(/%3A/g, ':')
  return { language, title, url: `https://${language}.wikipedia.org/wiki/${safe(title)}${part ? `#${safe(part)}` : ''}` }
}

const MONTHS = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'] }
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const dateOf = (s, l) => (l === 'en' ? s : EN.reduce((x, m, i) => x.replace(`${m} `, `${MONTHS[l][i]}${l === 'es' ? ' de ' : ' '}`), s))
const CARD = {
  en: { gm: 'Grandmaster since', elo: 'Highest Elo', est: 'Estimated strength', best: (n) => (n === 1 ? 'number 1 of the world' : `number ${n} of the world`), born: 'born' },
  es: { gm: 'Título de gran maestro', elo: 'Elo máximo', est: 'Fuerza estimada', best: (n) => `número ${n} del mundo`, born: 'n.' },
  de: { gm: 'Großmeistertitel', elo: 'Höchste Elo-Zahl', est: 'Geschätzte Stärke', best: (n) => `Nummer ${n} der Welt`, born: 'geb.' },
}
/** The lines of a card. Chessmetrics works the past out on a scale of its own, so it is never called Elo. */
export function cardOf(p, l) {
  const c = CARD[l]
  return [p.gm && [c.gm, String(p.gm)], p.elo && [c.elo, `${p.elo[0]} (${dateOf(p.elo[1], l)})`], p.est && [c.est, `${p.est[0]} (${dateOf(p.est[1], l)}; ${c.best(p.est[2])}) – Chessmetrics`]].filter(Boolean)
}
export const yearsOf = (p, l) => (p.died ? `${p.born}–${p.died}` : p.born ? `${CARD[l].born} ${p.born}` : '')

const START = new Chess().fen()
/** The players of players.json: those who were not champions are entries, and the champions have theirs already. */
export function playersOf(file) {
  const all = JSON.parse(readFileSync(file, 'utf8'))
  const cards = Object.fromEntries(all.map((p) => [p.id, p]))
  const entries = all.filter((p) => !p.champion).map((p) => ({
    id: p.id, part: 'player', texts: p.text, text: p.text.en,
    names: Object.fromEntries(LANGS.map((l) => [l, [p.local[l] ?? p.names[0], ...p.names.filter((n) => n !== (p.local[l] ?? p.names[0]))]])),
  }))
  return { cards, entries }
}
/** Puts the game of a player in its entry, played move by move. */
export function withGame(e, p) {
  if (!p?.game || e.start) return e
  const { white, black, place, year, result, moves } = p.game
  return { ...e, start: START, line: playAll(START, moves, e.id), shown: 0, result, match: { white, black, place, year } }
}
