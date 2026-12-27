#!/usr/bin/env node
/** Writes public/sample.epub: a short book of our own, with a game, variations, diagrams, links and a table. */
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { strToU8, zipSync } from 'fflate'

const piece = (c) => readFileSync(`src/chess/pieces/${c === c.toUpperCase() ? 'w' : 'b'}${c.toUpperCase()}.svg`, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
function diagram(fen) {
  const cells = fen.split(' ')[0].split('/').flatMap((r) => [...r].flatMap((c) => (/\d/.test(c) ? Array(+c).fill('') : [c])))
  const body = cells.map((c, i) => {
    const [x, y] = [(i % 8) * 45, (i >> 3) * 45]
    return `<rect x="${x}" y="${y}" width="45" height="45" fill="${(x + y) % 2 ? '#a9b8ae' : '#f3f5f1'}"/>${c ? `<g transform="translate(${x} ${y})">${piece(c)}</g>` : ''}`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="360" viewBox="0 0 360 360">${body}<rect width="360" height="360" fill="none" stroke="#22443b" stroke-width="3"/></svg>`
}
function after(moves) { const c = new Chess(); for (const m of moves.split(' ')) c.move(m); return c.fen() }

const opera = 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8'
const lucena = '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1'
const page = (title, body) => `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>${title}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>${body}</body></html>`

const files = {
  mimetype: 'application/epub+zip',
  'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  'OEBPS/content.opf': `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:calibre-chess-viewer:sample</dc:identifier><dc:title>A Night at the Opera</dc:title><dc:creator>Calibre Chess Viewer</dc:creator><dc:language>en</dc:language><meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata>
<manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c1" href="opera.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="endings.xhtml" media-type="application/xhtml+xml"/><item id="css" href="style.css" media-type="text/css"/><item id="d1" href="images/after-6.svg" media-type="image/svg+xml"/><item id="d2" href="images/after-12.svg" media-type="image/svg+xml"/><item id="d3" href="images/lucena.svg" media-type="image/svg+xml"/></manifest>
<spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>`,
  'OEBPS/style.css': '@page { margin: 5pt }\nbody { margin: 1em; line-height: 1.5 }\nh1 { font-size: 20pt; page-break-after: avoid }\np.moves { font-weight: bold; font-size: 14px }\n.diagram { text-align: center; page-break-inside: avoid }\n.diagram img { width: 260px }\ntd { padding: 2px 8px; border: 1px solid }\n',
  'OEBPS/nav.xhtml': page('Contents', '<nav epub:type="toc"><h1>Contents</h1><ol><li><a href="opera.xhtml">The opera game</a><ol><li><a href="opera.xhtml#sacrifice">The sacrifice</a></li></ol></li><li><a href="endings.xhtml">An ending to know</a></li></ol></nav>'),
  'OEBPS/opera.xhtml': page('The opera game', `<h1>The opera game</h1>
<p>In 1858 Paul Morphy played this game in a box of the Paris opera, against two amateurs who consulted each other. Press any move and the board on the side will show it.</p>
<h2>Paul Morphy – Duke Karl and Count Isouard</h2>
<p><em>Paris 1858. Philidor Defence</em></p>
<p class="moves">1.e4 e5 2.Nf3 d6 3.d4 Bg4</p>
<p>The pin looks natural, but it costs a bishop. The solid move is 3...exd4 4.Nxd4 Nf6 5.Nc3 Be7, and Black only has to finish developing.</p>
<p class="moves">4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6</p>
<div class="diagram"><img src="images/after-6.svg" alt="Position after 6...Nf6"/></div>
<p class="moves">7.Qb3</p>
<p>One move, two threats: the pawns on b7 and f7.</p>
<p class="moves">7...Qe7 8.Nc3</p>
<p>Morphy does not take the pawn. After 8.Qxb7 Qb4+ 9.Qxb4 Bxb4+ White is a pawn up, but the attack is over.</p>
<p class="moves">8...c6 9.Bg5 b5</p>
<h2 id="sacrifice">The sacrifice</h2>
<p class="moves">10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8</p>
<div class="diagram"><img src="images/after-12.svg" alt="Position after 12...Rd8"/></div>
<p>Every white piece plays; the black king's rook and bishop have not moved.</p>
<p class="moves">13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#</p>
<p>The last two pieces give the mate. See also <a href="endings.xhtml#lucena">the ending of the next chapter</a>.</p>`),
  'OEBPS/endings.xhtml': page('An ending to know', `<h1>An ending to know</h1>
<h2 id="lucena">The bridge</h2>
<p>White has a pawn about to be crowned, and a king that is in its way. This diagram carries its position in the text of the picture, so the board reads it from there.</p>
<div class="diagram"><img src="images/lucena.svg" alt="${lucena}"/></div>
<p>The rook drives the king away with a check on d1, and then builds a bridge on the fourth rank to stop the checks from behind.</p>
<table><tr><td>Result</td><td>White wins</td></tr><tr><td>Idea</td><td>A rook on the fourth rank</td></tr></table>`),
  'OEBPS/images/after-6.svg': diagram(after(opera.split(' ').slice(0, 12).join(' '))),
  'OEBPS/images/after-12.svg': diagram(after(opera)),
  'OEBPS/images/lucena.svg': diagram(lucena),
}
// A fixed date: the same book gives the same file.
writeFileSync('public/sample.epub', zipSync(Object.fromEntries(Object.entries(files).map(([n, t]) => [n, [strToU8(t), { level: n === 'mimetype' ? 0 : 9, mtime: new Date(2026, 0, 1) }]]))))
