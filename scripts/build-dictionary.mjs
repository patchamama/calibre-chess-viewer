#!/usr/bin/env node
/**
 * Writes the dictionary from dictionary/: public/dictionary/<language>.json (for the page), <name>.md with its boards, and <name>.epub.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { strToU8, zipSync } from 'fflate'
import { cardOf, playersOf, saidOf, wikiOf, withGame, wordsOf, yearsOf } from './dictionary-cards.mjs'
import { entriesOf, LANGS } from './dictionary-read.mjs'

const OUT = 'public/dictionary'
const LETTERS = { en: 'KQRBN', es: 'RDTAC', de: 'KDTLS' }
const W = {
  en: { file: 'chess-dictionary', title: 'Chess dictionary', lead: 'The words of chess, the openings, famous traps and games, the champions and great players, and how the title is won, with each word in English, Spanish, German and French.', said: 'In other languages', means: 'word for word', game: 'A game', photo: 'Photo', tongues: { en: 'English', es: 'Spanish', de: 'German', fr: 'French' }, index: 'Index', play: 'It goes on:', result: 'Result', tables: 'Titles and tournaments',
    parts: { rules: 'Rules', notation: 'Notation', tactics: 'Tactics', strategy: 'Strategy', endgame: 'Endgames', play: 'Playing and tournaments', opening: 'Openings', trap: 'Traps', game: 'Famous games', championship: 'The championship', champion: 'Champions', player: 'Players' },
    head: { year: 'Year', place: 'Place', winner: 'Champion', score: 'Score', loser: 'Rival', won: 'Winner', second: 'Second', final: 'Final against', points: 'Points', player: 'Player', who: 'Holds the title from' },
    titles: 'World championships', women: "Women's world championships", standings: 'Candidates tournaments', matches: 'Candidates by matches', kinds: { tournament: 'tournament', knockout: 'knockout', forfeit: 'Fischer did not play', FIDE: 'FIDE title', split: 'outside FIDE' },
    notes: { titles: 'With 5–5, 12–12 or 7–7 the champion kept the title. In brackets, the tie-break. In tournaments the rival is the runner-up, and the score is that of the two of them.', matches: 'The score is that of the final. In 1974 and later cycles, whoever won it met the champion.', standings: 'The winner, first, went on to play for the title.' },
    asides: { playoff: 'Bronstein won the play-off against Boleslavsky 7½–6½.', tal: 'Tal left the tournament ill before the last quarter.', tiebreak: 'Carlsen came first by the number of wins.', pandemic: 'The pandemic interrupted it for more than a year.', carlsen: 'Carlsen gave up the title, so the first two, Nepomniachtchi and Ding, played for it.' },
    source: 'Results, dates, names and highest Elo checked with Wikipedia (CC BY-SA 4.0), which each entry links to. Estimated strength: Chessmetrics (Jeff Sonas), on a scale of its own. Photos: Wikimedia Commons, each with its author and licence. Texts of this dictionary: Calibre Chess Viewer, GPL-3.0.' },
  es: { file: 'diccionario-de-ajedrez', title: 'Diccionario de ajedrez', lead: 'Los términos del ajedrez, las aperturas, celadas y partidas famosas, los campeones y grandes jugadores, y cómo se gana el título, con cada término en español, inglés, alemán y francés.', said: 'En otros idiomas', means: 'literalmente', game: 'Una partida', photo: 'Foto', tongues: { en: 'inglés', es: 'español', de: 'alemán', fr: 'francés' }, index: 'Índice', play: 'Sigue:', result: 'Resultado', tables: 'Títulos y torneos',
    parts: { rules: 'Reglas', notation: 'Notación', tactics: 'Táctica', strategy: 'Estrategia', endgame: 'Finales', play: 'Juego y torneos', opening: 'Aperturas', trap: 'Celadas', game: 'Partidas famosas', championship: 'El campeonato', champion: 'Campeones', player: 'Jugadores' },
    head: { year: 'Año', place: 'Lugar', winner: 'Campeón', score: 'Marcador', loser: 'Rival', won: 'Ganó', second: 'Segunda', final: 'Final contra', points: 'Puntos', player: 'Jugador', who: 'Título desde' },
    titles: 'Campeonatos del mundo', women: 'Campeonatos del mundo femeninos', standings: 'Torneos de Candidatos', matches: 'Candidatos por matches', kinds: { tournament: 'torneo', knockout: 'eliminatorias', forfeit: 'Fischer no se presentó', FIDE: 'título de la FIDE', split: 'fuera de la FIDE' },
    notes: { titles: 'Con 5–5, 12–12 o 7–7, el campeón conservó el título. Entre paréntesis, el desempate. En los torneos, el rival es el segundo clasificado y el marcador, el de ambos.', matches: 'El marcador es el de la final. Quien la ganaba se enfrentaba al campeón.', standings: 'El ganador, primero de la lista, pasó a jugar por el título.' },
    asides: { playoff: 'Bronstein ganó el desempate contra Boleslavsky por 7½–6½.', tal: 'Tal dejó el torneo, enfermo, antes del último cuarto.', tiebreak: 'Carlsen quedó primero por el número de victorias.', pandemic: 'La pandemia lo interrumpió más de un año.', carlsen: 'Carlsen renunció al título, y lo disputaron los dos primeros, Nepomniachtchi y Ding.' },
    source: 'Resultados, fechas, nombres y Elo máximo comprobados con Wikipedia (CC BY-SA 4.0), enlazada en cada entrada. Fuerza estimada: Chessmetrics (Jeff Sonas), con una escala propia. Fotos: Wikimedia Commons, cada una con su autor y licencia. Textos de este diccionario: Calibre Chess Viewer, GPL-3.0.' },
  de: { file: 'schachlexikon', title: 'Schachlexikon', lead: 'Die Begriffe des Schachs, die Eröffnungen, berühmte Fallen und Partien, die Weltmeister und großen Spieler und der Weg zum Titel, mit jedem Begriff auf Deutsch, Englisch, Spanisch und Französisch.', said: 'In anderen Sprachen', means: 'wörtlich', game: 'Eine Partie', photo: 'Foto', tongues: { en: 'Englisch', es: 'Spanisch', de: 'Deutsch', fr: 'Französisch' }, index: 'Verzeichnis', play: 'Weiter:', result: 'Ergebnis', tables: 'Titel und Turniere',
    parts: { rules: 'Regeln', notation: 'Notation', tactics: 'Taktik', strategy: 'Strategie', endgame: 'Endspiele', play: 'Spielbetrieb und Turniere', opening: 'Eröffnungen', trap: 'Fallen', game: 'Berühmte Partien', championship: 'Die Weltmeisterschaft', champion: 'Weltmeister', player: 'Spieler' },
    head: { year: 'Jahr', place: 'Ort', winner: 'Weltmeister', score: 'Ergebnis', loser: 'Gegner', won: 'Gewonnen von', second: 'Zweite', final: 'Finale gegen', points: 'Punkte', player: 'Spieler', who: 'Titel seit' },
    titles: 'Weltmeisterschaften', women: 'Weltmeisterschaften der Frauen', standings: 'Kandidatenturniere', matches: 'Kandidatenwettkämpfe', kinds: { tournament: 'Turnier', knockout: 'K.-o.-System', forfeit: 'Fischer trat nicht an', FIDE: 'FIDE-Titel', split: 'außerhalb der FIDE' },
    notes: { titles: 'Bei 5–5, 12–12 oder 7–7 behielt der Weltmeister den Titel. In Klammern der Stichkampf. Bei Turnieren ist der Gegner der Zweite und das Ergebnis das der beiden.', matches: 'Angegeben ist das Finale. Wer es gewann, trat gegen den Weltmeister an.', standings: 'Der Sieger, an erster Stelle, spielte danach um den Titel.' },
    asides: { playoff: 'Bronstein gewann den Stichkampf gegen Boleslavsky mit 7½–6½.', tal: 'Tal schied krank vor dem letzten Viertel aus.', tiebreak: 'Carlsen wurde dank der größeren Zahl von Siegen Erster.', pandemic: 'Die Pandemie unterbrach das Turnier für mehr als ein Jahr.', carlsen: 'Carlsen verzichtete auf den Titel, und die beiden Ersten, Nepomniachtchi und Ding, spielten um ihn.' },
    source: 'Ergebnisse, Daten, Namen und höchste Elo-Zahlen mit Wikipedia abgeglichen (CC BY-SA 4.0), auf die jeder Eintrag verweist. Geschätzte Stärke: Chessmetrics (Jeff Sonas), mit eigener Skala. Fotos: Wikimedia Commons, jeweils mit Urheber und Lizenz. Texte dieses Lexikons: Calibre Chess Viewer, GPL-3.0.' },
}
const PLACES = { es: { 'Saint Petersburg': 'San Petersburgo', Petrograd: 'Petrogrado', Copenhagen: 'Copenhague', Breslau: 'Breslavia', Carlsbad: 'Carlsbad', Kyiv: 'Kiev', Nice: 'Niza', Skopje: 'Skopie', Thessaloniki: 'Salónica', Leipzig: 'Leipzig', Netherlands: 'Países Bajos', Groningen: 'Groninga', 'New York': 'Nueva York', 'Philadelphia': 'Filadelfia', Havana: 'La Habana', Moscow: 'Moscú', Munich: 'Múnich', Vienna: 'Viena', Berlin: 'Berlín', 'The Hague': 'La Haya', 'Reykjavík': 'Reikiavik', Merano: 'Merano', London: 'Londres', Leningrad: 'Leningrado', Seville: 'Sevilla', Amsterdam: 'Ámsterdam', Jakarta: 'Yakarta', Lausanne: 'Lausana', 'New Delhi': 'Nueva Delhi', Tehran: 'Teherán', Tripoli: 'Trípoli', Mexico: 'México', 'Dubai': 'Dubái', Astana: 'Astaná', Singapore: 'Singapur', Geneva: 'Ginebra', Hamburg: 'Hamburgo', Prague: 'Praga', Warsaw: 'Varsovia', Stockholm: 'Estocolmo', Tbilisi: 'Tiflis', Volgograd: 'Volgogrado', Sofia: 'Sofía', Yekaterinburg: 'Ekaterimburgo', Shanghai: 'Shanghái', Cyprus: 'Chipre', Belgrade: 'Belgrado', Zurich: 'Zúrich', 'Curaçao': 'Curazao', 'Monaco': 'Mónaco',
  '8 cities of the United States': '8 ciudades de Estados Unidos', 'Germany and the Netherlands': 'Alemania y Países Bajos', '12 cities of Germany': '12 ciudades de Alemania', '12 cities of the Netherlands': '12 ciudades de Países Bajos', '9 cities of the Netherlands': '9 ciudades de Países Bajos' },
de: { 'Saint Petersburg': 'Sankt Petersburg', Copenhagen: 'Kopenhagen', Carlsbad: 'Karlsbad', Kyiv: 'Kiew', Nice: 'Nizza', Thessaloniki: 'Thessaloniki', Netherlands: 'Niederlande', 'New York': 'New York', Havana: 'Havanna', Moscow: 'Moskau', Munich: 'München', Vienna: 'Wien', 'The Hague': 'Den Haag', Merano: 'Meran', Seville: 'Sevilla', 'New Delhi': 'Neu-Delhi', Tehran: 'Teheran', Tripoli: 'Tripolis', Mexico: 'Mexiko-Stadt', Singapore: 'Singapur', Geneva: 'Genf', Prague: 'Prag', Warsaw: 'Warschau', Tbilisi: 'Tiflis', Volgograd: 'Wolgograd', Yekaterinburg: 'Jekaterinburg', Cyprus: 'Zypern', Belgrade: 'Belgrad', Zurich: 'Zürich', Sochi: 'Sotschi', Lviv: 'Lwiw',
  '8 cities of the United States': '8 Städte der USA', 'Germany and the Netherlands': 'Deutschland und Niederlande', '12 cities of Germany': '12 Städte in Deutschland', '12 cities of the Netherlands': '12 Städte in den Niederlanden', '9 cities of the Netherlands': '9 Städte in den Niederlanden' }, en: { Mexico: 'Mexico City' } }

const { cards, entries: players } = playersOf('dictionary/players.json')
const words = wordsOf('dictionary/words.txt')
const links = JSON.parse(readFileSync('dictionary/links.json', 'utf8'))
const entries = [...entriesOf('dictionary'), ...players].map((e) => withGame(e, cards[e.id]))
for (const id of [...Object.keys(words), ...Object.keys(links), ...Object.keys(cards)]) if (!entries.some((e) => e.id === id)) throw new Error(`${id} has no entry`)
const tables = JSON.parse(readFileSync('dictionary/tables.json', 'utf8'))
const spell = (s, l) => s.replace(/[KQRBN](?=[a-h]?[1-8]?x?[a-h][1-8])|(?<==)[QRBN]/g, (p) => LETTERS[l]['KQRBN'.indexOf(p)])
/** "1.e4 e5 2.Nf3", from the move `from` of a line. */
const written = (start, line, from, to, l) => {
  const [, turn, , , , n] = start.split(' ')
  let ply = (Number(n) - 1) * 2 + (turn === 'b' ? 1 : 0) + from
  return line.slice(from, to).map((m, i) => { const w = ply % 2 === 0; const s = `${w ? `${ply / 2 + 1}.` : i ? '' : `${(ply + 1) / 2}...`}${spell(m.san, l)}`; ply++; return s }).join(' ')
}
const piece = (c) => readFileSync(`src/chess/pieces/${c === c.toUpperCase() ? 'w' : 'b'}${c.toUpperCase()}.svg`, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim()
function boardOf({ fen, from, to }) {
  const cells = fen.split(' ')[0].split('/').flatMap((r) => [...r].flatMap((c) => (/\d/.test(c) ? Array(+c).fill('') : [c])))
  const kinds = [...new Set(cells.filter(Boolean))]
  const last = [from, to].filter(Boolean).map((s) => s.charCodeAt(0) - 97 + (8 - Number(s[1])) * 8)
  const squares = cells.map((c, i) => `<rect x="${(i % 8) * 45}" y="${(i >> 3) * 45}" width="45" height="45" fill="${(i + (i >> 3)) % 2 ? '#a9c3d6' : '#f1f5f8'}"/>${last.includes(i) ? `<rect x="${(i % 8) * 45 + 1.5}" y="${(i >> 3) * 45 + 1.5}" width="42" height="42" fill="none" stroke="#e0a800" stroke-width="3"/>` : ''}${c ? `<use xlink:href="#${c === c.toUpperCase() ? 'w' : 'b'}${c.toUpperCase()}" x="${(i % 8) * 45}" y="${(i >> 3) * 45}"/>` : ''}`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="360" viewBox="0 0 360 360"><defs>${kinds.map((c) => `<g id="${c === c.toUpperCase() ? 'w' : 'b'}${c.toUpperCase()}">${piece(c)}</g>`).join('')}</defs>${squares}<rect width="360" height="360" fill="none" stroke="#1f3b4d" stroke-width="2"/></svg>`
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>')
/** What is printed: the board where the line ends, or the position of the entry. */
const shownOf = (e) => (e.line ? (e.part === 'game' || e.match || (e.shown && e.shown === e.line.length) ? e.line.at(-1) : e.shown ? e.line[e.shown - 1] : { fen: e.start }) : null)

rmSync(OUT, { recursive: true, force: true })
mkdirSync(`${OUT}/boards`, { recursive: true })
const boards = Object.fromEntries(entries.filter((e) => e.line).map((e) => [e.id, boardOf(shownOf(e))]))
mkdirSync(`${OUT}/photos`)
const photos = entries.filter((e) => cards[e.id]?.photo).map((e) => `${e.id}.jpg`)
for (const f of photos) copyFileSync(`dictionary/photos/${f}`, `${OUT}/photos/${f}`)
for (const [id, svg] of Object.entries(boards)) writeFileSync(`${OUT}/boards/${id}.svg`, svg)

for (const l of LANGS) {
  const w = W[l]
  const said = l === 'en' ? null : JSON.parse(readFileSync(`dictionary/${l}.json`, 'utf8'))
  const textOf = (e) => { if (e.texts) return spell(e.texts[l], l); const t = said ? said[e.id] : { en: e.text, text: e.text }; if (t?.en !== e.text) throw new Error(`${l}: ${e.id} has no translation of the present text`); return spell(t.text, l) }
  const place = (s) => (PLACES[l]?.[s] ?? s.split(', ').map((x) => PLACES[l]?.[x] ?? x).join(', '))
  const infoIn = (e) => { const info = e.info ? infoOf(e.info, l) : cards[e.id] ? yearsOf(cards[e.id], l) : ''; return info ? { info } : {} }
  /** The article, the photo and the card, and whose game it is. */
  const extraOf = (e) => {
    const p = cards[e.id]
    const wiki = wikiOf(p?.wiki ?? links[e.id], l)
    const card = p ? cardOf(p, l) : []
    return { ...(wiki && { wiki }), ...(p?.photo && { photo: { src: `photos/${e.id}.jpg`, author: p.credit[0], licence: p.credit[1], page: p.credit[2] } }), ...(card.length && { card }),
      ...(e.match && { match: `${e.match.white} – ${e.match.black}, ${[e.match.place && place(e.match.place), e.match.year].filter(Boolean).join(' ')}` }) }
  }
  const all = entries.map((e) => ({ id: e.id, part: e.part, names: [cap(e.names[l][0]), ...e.names[l].slice(1)], text: textOf(e), ...infoIn(e), said: saidOf(e.names, words[e.id] ?? { fr: [cards[e.id].local.fr ?? cards[e.id].names[0]], means: {} }, l), ...extraOf(e), ...(e.result && { result: e.result }),
    ...(e.line && { start: e.start, line: e.line.map((m) => m.san), shown: e.shown }) }))
  const h = w.head
  const kind = (k, line) => [k, line].filter(Boolean).map((x) => w.kinds[x]).join(', ')
  const lists = [
    { id: 'championships', title: w.titles, head: [h.year, h.place, h.winner, h.score, h.loser, ''], rows: tables.titles.map(([y, p, a, s, b, k, f]) => [y, place(p), a, s, b, kind(k, f)]), note: w.notes.titles },
    ...tables.candidates.map(([y, p, , rows, aside], i) => ({ id: `candidates-${y.slice(0, 4)}`, title: `${l === 'de' ? 'Kandidatenturnier' : l === 'es' ? 'Torneo de Candidatos' : 'Candidates Tournament'}, ${place(p)} ${y}`, head: ['', h.player, h.points], rows: rows.map(([n, x], k) => [String(k + 1), n, x]), note: [i ? '' : w.notes.standings, w.asides[aside]].filter(Boolean).join(' ') })),
    { id: 'candidates-matches', title: w.matches, head: [h.year, h.won, h.final, h.score], rows: tables.matches, note: w.notes.matches },
    { id: 'women', title: w.women, head: [h.year, h.place, l === 'es' ? 'Campeona' : l === 'de' ? 'Weltmeisterin' : h.winner, h.second], rows: tables.women.map(([y, p, a, b]) => [y, place(p), a, b]), note: '' },
  ].map((t) => ({ ...t, rows: t.rows.map((r) => r.map(String)) }))
  const parts = Object.entries(w.parts).map(([id, name]) => ({ id, name }))
  writeFileSync(`${OUT}/${l}.json`, JSON.stringify({ language: l, title: w.title, epub: `${w.file}.epub`, markdown: `${w.file}.md`, source: w.source, parts, entries: all, tables: lists }))

  const creditOf = (a) => `${w.photo}: ${[a.photo.author, a.photo.licence].filter(Boolean).join(', ')}`
  /** "French: fou (word for word: jester)". The names of people are told only where they differ. */
  const told = (a) => a.said.filter((s) => s.language !== l && !(cards[a.id] && s.names[0] === a.names[0])).map((s) => `${w.tongues[s.language]}: ${(cards[a.id] ? s.names.slice(0, 1) : s.names).join(', ')}${s.means ? ` (${s.names.length > 1 || s.word !== s.names[0] ? `*${s.word}*, ` : ''}${w.means}: ${s.means})` : ''}`)
  const movesOf = (e) => (e.line ? { main: e.shown ? written(e.start, e.line, 0, e.shown, l) : '', rest: written(e.start, e.line, e.shown, e.line.length, l) } : { main: '', rest: '' })
  const sorted = [...all].sort((a, b) => a.names[0].localeCompare(b.names[0], l))
  // Markdown
  const md = [`# ${w.title}`, '', w.lead, '']
  for (const p of parts) {
    md.push(`## ${p.name}`, '')
    entries.forEach((e, i) => {
      const a = all[i]
      if (e.part !== p.id) return
      const m = movesOf(e)
      md.push(`<a id="${e.id}"></a>`, '', `### ${a.names[0]}`, '')
      if (a.names.length > 1) md.push(`*${a.names.slice(1).join(', ')}*`, '')
      if (a.info) md.push(`*${a.info}*`, '')
      if (a.photo) md.push(`![${a.names[0]}](${a.photo.src})`, '', `*${creditOf(a)}* – [Wikimedia Commons](${a.photo.page})`, '')
      if (a.card) md.push(...a.card.map(([k, x]) => `- ${k}: ${x}`), '')
      md.push(a.text, '')
      if (a.match) md.push(`**${w.game}: ${a.match}${a.result ? ` (${a.result})` : ''}**`, '')
      if (m.main) md.push(`**${m.main}${e.result ? ` ${e.result}` : ''}**`, '')
      if (e.line) md.push(`![${a.names[0]}](boards/${e.id}.svg)`, '')
      if (m.rest) md.push(a.match ? m.rest : `${w.play} ${m.rest}`, '')
      if (told(a).length) md.push(`${w.said}: ${told(a).join('; ')}.`, '')
      if (a.wiki) md.push(`[Wikipedia: ${a.wiki.title}](${a.wiki.url})`, '')
    })
  }
  md.push(`## ${w.tables}`, '')
  for (const t of lists) md.push(`### ${t.title}`, '', `| ${t.head.map((x) => x || ' ').join(' | ')} |`, `|${t.head.map(() => '---').join('|')}|`, ...t.rows.map((r) => `| ${r.map((x) => x || ' ').join(' | ')} |`), '', ...(t.note ? [t.note, ''] : []))
  md.push(`## ${w.index}`, '', ...sorted.map((e) => `- [${e.names[0]}](#${e.id})`), '', '---', '', w.source, '')
  writeFileSync(`${OUT}/${w.file}.md`, md.join('\n'))

  // EPUB
  const page = (title, body) => `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${l}" xml:lang="${l}"><head><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>\n<body>${body}</body></html>`
  const chapter = Object.fromEntries(entries.map((e) => [e.id, `${e.part}.xhtml#${e.id}`]))
  const pages = parts.map((p) => [`${p.id}.xhtml`, p.name, `<h1>${esc(p.name)}</h1>\n${entries.map((e, i) => {
    if (e.part !== p.id) return ''
    const a = all[i]
    const m = movesOf(e)
    return `<section id="${e.id}"><h2>${esc(a.names[0])}</h2>${a.names.length > 1 ? `<p class="also">${esc(a.names.slice(1).join(', '))}</p>` : ''}${a.info ? `<p class="also">${esc(a.info)}</p>` : ''}
${a.photo ? `<div class="photo"><img src="${a.photo.src}" alt="${esc(a.names[0])}"/><p>${esc(creditOf(a))}, <a href="${esc(a.photo.page)}">Wikimedia Commons</a></p></div>` : ''}${a.card ? `<ul class="card">${a.card.map(([k, x]) => `<li>${esc(k)}: ${esc(x)}</li>`).join('')}</ul>` : ''}<p>${inline(a.text)}</p>${a.match ? `<p class="moves">${esc(`${w.game}: ${a.match}`)}${a.result ? ` (${a.result})` : ''}</p>` : ''}${m.main ? `<p class="moves">${esc(m.main)}${e.result ? ` ${e.result}` : ''}</p>` : ''}${e.line ? `<div class="diagram"><img src="boards/${e.id}.svg" alt="${esc(a.names[0])}"/></div>` : ''}${m.rest ? `<p>${a.match ? '' : `${esc(w.play)} `}${esc(m.rest)}</p>` : ''}${told(a).length ? `<p class="said">${esc(w.said)}: ${inline(told(a).join('; '))}.</p>` : ''}${a.wiki ? `<p class="said"><a href="${esc(a.wiki.url)}">Wikipedia: ${esc(a.wiki.title)}</a></p>` : ''}</section>`
  }).filter(Boolean).join('\n')}`])
  pages.push(['tables.xhtml', w.tables, `<h1>${esc(w.tables)}</h1>\n${lists.map((t) => `<section id="${t.id}"><h2>${esc(t.title)}</h2><table><thead><tr>${t.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${t.note ? `<p>${esc(t.note)}</p>` : ''}</section>`).join('\n')}`])
  pages.push(['index.xhtml', w.index, `<h1>${esc(w.index)}</h1>\n${sorted.map((e) => `<p class="entry"><a href="${chapter[e.id]}">${esc(e.names[0])}</a></p>`).join('\n')}\n<p>${esc(w.source)}</p>`])
  const files = {
    'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
    'OEBPS/content.opf': `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:calibre-chess-viewer:dictionary:${l}</dc:identifier><dc:title>${esc(w.title)}</dc:title><dc:creator>Calibre Chess Viewer</dc:creator><dc:language>${l}</dc:language><meta property="dcterms:modified">2026-12-28T00:00:00Z</meta></metadata>
<manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/>${pages.map(([f]) => `<item id="${f.slice(0, -6)}" href="${f}" media-type="application/xhtml+xml"/>`).join('')}${Object.keys(boards).map((b) => `<item id="b-${b}" href="boards/${b}.svg" media-type="image/svg+xml"/>`).join('')}${photos.map((f) => `<item id="p-${f.slice(0, -4)}" href="photos/${f}" media-type="image/jpeg"/>`).join('')}</manifest>
<spine>${pages.map(([f]) => `<itemref idref="${f.slice(0, -6)}"/>`).join('')}</spine></package>`,
    'OEBPS/style.css': 'body { margin: 1em; line-height: 1.5 }\nh1 { page-break-after: avoid }\nh2 { font-size: 1.2em; margin: 1.6em 0 .2em; page-break-after: avoid }\np { margin: .4em 0 }\np.also { font-style: italic; opacity: .75 }\np.moves { font-weight: bold }\np.said, .photo p { font-size: .88em }\n.photo { margin: .5em 0 }\n.photo img { max-width: 170px; max-height: 210px }\nul.card { list-style: none; padding: 0; margin: .5em 0 }\n.diagram { text-align: center; margin: .6em 0; page-break-inside: avoid }\n.diagram img { width: 260px }\ntable { border-collapse: collapse; margin: .6em 0 }\nth, td { padding: 2px 8px; border: 1px solid #999; text-align: left }\n',
    'OEBPS/nav.xhtml': page(w.index, `<nav epub:type="toc"><h1>${esc(w.title)}</h1><ol>${pages.map(([f, n]) => `<li><a href="${f}">${esc(n)}</a>${f === 'tables.xhtml' ? `<ol>${lists.map((t) => `<li><a href="${f}#${t.id}">${esc(t.title)}</a></li>`).join('')}</ol>` : parts.some((p) => `${p.id}.xhtml` === f) ? `<ol>${all.filter((e) => `${e.part}.xhtml` === f).map((e) => `<li><a href="${f}#${e.id}">${esc(e.names[0])}</a></li>`).join('')}</ol>` : ''}</li>`).join('')}</ol></nav>`),
    ...Object.fromEntries(pages.map(([f, n, body]) => [`OEBPS/${f}`, page(n, body)])),
    ...Object.fromEntries(Object.entries(boards).map(([id, svg]) => [`OEBPS/boards/${id}.svg`, svg])),
    ...Object.fromEntries(photos.map((f) => [`OEBPS/photos/${f}`, readFileSync(`dictionary/photos/${f}`)])),
  }
  const at = { mtime: new Date('2026-12-28T00:00:00Z') }
  writeFileSync(`${OUT}/${w.file}.epub`, zipSync({ mimetype: [strToU8('application/epub+zip'), { level: 0, ...at }], ...Object.fromEntries(Object.entries(files).map(([n, s]) => [n, [typeof s === 'string' ? strToU8(s) : new Uint8Array(s), at]])) }))
  console.log(l, all.length, 'entries,', Object.keys(boards).length, 'boards,', lists.length, 'tables')
}
function infoOf(s, l) {
  if (l === 'en') return s
  const T = { es: [['before the official title', 'antes del título oficial'], ['FIDE champion', 'título de la FIDE'], ['champion since', 'título desde'], ['champion', 'título'], [' and ', ' y '], ['Vienna', 'Viena'], ['London', 'Londres'], ['Berlin', 'Berlín'], ['Paris', 'París'], ['Amsterdam', 'Ámsterdam'], ['New York', 'Nueva York'], ['Duke of Brunswick', 'duque de Brunswick'], ['Count Isouard', 'conde Isouard']],
    de: [['before the official title', 'vor dem offiziellen Titel'], ['FIDE champion', 'FIDE-Weltmeister'], ['champion since', 'Weltmeister seit'], ['champion', 'Weltmeister'], [' and ', ' und '], ['Vienna', 'Wien'], ['Duke of Brunswick', 'Herzog von Braunschweig'], ['Count Isouard', 'Graf Isouard']] }
  return T[l].reduce((x, [a, b]) => x.replaceAll(a, b), s)
}
