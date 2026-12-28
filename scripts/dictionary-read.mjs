/** Reads the source of the dictionary (dictionary/*.txt) and plays every move in it. */
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'

const START = new Chess().fen()
export const LANGS = ['en', 'es', 'de']
/** Plays moves and gives each with the position after it. A move that cannot be played stops everything. */
export function playAll(fen, sans, where) {
  const chess = new Chess(fen)
  return sans.map((san) => {
    let m
    try { m = chess.move(san) } catch { throw new Error(`${where}: ${san} cannot be played in ${chess.fen()}`) }
    if (san.endsWith('#') !== m.san.endsWith('#')) throw new Error(`${where}: ${san} is printed, and the move is ${m.san}`)
    return { san: m.san, from: m.from, to: m.to, fen: chess.fen() }
  })
}
const movesOf = (s) => s.replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter((x) => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x))

export function readEntries(file) {
  const out = []
  let e = null
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line[0] === '#') continue
    if (line[0] === '@') {
      const [id, part, ...names] = line.slice(1).split('|').map((x) => x.trim())
      if (names.length !== 3) throw new Error(`${id}: names in three languages are needed`)
      if (out.some((x) => x.id === id)) throw new Error(`${id} is twice`)
      e = { id, part, names: Object.fromEntries(LANGS.map((l, i) => [l, names[i].split(';').map((x) => x.trim())])), text: [] }
      out.push(e)
      continue
    }
    const [, key, value] = /^(board|play|claim|info|by|result):\s*(.*)$/.exec(line) ?? []
    if (!key) e.text.push(line.trim())
    else e[key] = value
  }
  for (const x of out) {
    if (x.board !== undefined) {
      const [, first] = /^start\s*(.*)$/.exec(x.board) ?? []
      x.start = first !== undefined ? START : x.board
      // A line from the beginning is played whole; it is shown where it ends.
      x.line = playAll(x.start, [...movesOf(first ?? ''), ...movesOf(x.play ?? '')], x.id)
      x.shown = first !== undefined ? movesOf(first).length : 0
      if (!x.text.length) throw new Error(`${x.id} has no text`)
    }
  }
  return out
}
/** All the entries, in the order they are printed. */
export function entriesOf(folder) {
  const all = ['terms.txt', 'openings.txt', 'champions.txt'].flatMap((f) => readEntries(`${folder}/${f}`)).map((e) => ({ ...e, text: e.text.join('\n') }))
  const twice = all.find((e, i) => all.findIndex((x) => x.id === e.id) !== i)
  if (twice) throw new Error(`${twice.id} is twice`)
  return all
}
