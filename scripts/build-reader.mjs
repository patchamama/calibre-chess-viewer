#!/usr/bin/env node
/**
 * Writes public/read/index.html: the page of calibre's content server, as calibre ships it, with
 * the server of src/server before its script and the board marks of src/content inside it (that
 * script is also what runs in the frame of the text). Copies Stockfish next to it.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const bundle = async (entry) => (await build({ entryPoints: [entry], bundle: true, format: 'iife', target: 'es2021', minify: true, write: false, legalComments: 'none', charset: 'utf8', loader: { '.json': 'json', '.svg': 'dataurl' } })).outputFiles[0].text
// Inside a script tag, and in a template that replaces __NAMES__.
const inScript = (code) => code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')

const [server, content] = await Promise.all(['src/server/main.ts', 'src/content/main.ts'].map(bundle))
if (/__[A-Z][A-Z_0-9]*[A-Z0-9]__/.test(content)) throw new Error('The script of the text has a name that calibre would replace')
const source = readFileSync('vendor/calibre/index-generated.html', 'utf8')
// The section of ChessReader in calibre's own list of settings.
const LAST = 'ci(_("Keyboard shortcuts"), "keyboard", _("Customize the keyboard shortcuts"));'
if (source.split(LAST).length !== 2) throw new Error('The settings of calibre are not where they were')
// "Read aloud" can be started from the page around the reader.
const ALOUD = 'this.start_read_aloud = View.prototype.start_read_aloud.bind(this);'
if (source.split(ALOUD).length !== 2) throw new Error('Read aloud of calibre is not where it was')
// The size that calibre calls 100 % looks big beside the board: here it is nine tenths of it.
const SIZE = 'style.fontSize = "{}px".format(opts.base_font_size);'
if (!source.includes(SIZE)) throw new Error('calibre sets the size of the letters otherwise')
const page = source.replace(SIZE, 'style.fontSize = "{}px".format(opts.base_font_size * 0.9);').replace(ALOUD, () => `${ALOUD}\nwindow.chessReaderView = this;\n// Opened to be heard: the page with the first help would cover the text.\nif (/as=aloud/.test(window.parent.location.hash)) this.controls_help_shown_count = this.controls_help_shown_count_rtl_page_progression = true;`).replace(LAST, () => `${LAST}\nitems.push(create_item(window.chessReader.title, window.chessReader.open, window.chessReader.hint));`)
const at = page.indexOf('<script id="main_js">')
const end = page.lastIndexOf('</script>')
if (at < 0 || end < at) throw new Error('This page of calibre is not the one expected')
mkdirSync('public/read', { recursive: true })
writeFileSync('public/read/index.html', `${page.slice(0, at)}<script>${inScript(server)}</script>\n${page.slice(at, end)}\n;if (typeof window !== 'undefined' && window.iframe_entry_point === 'read_book.iframe') {${inScript(content)}}\n${page.slice(end)}`)
mkdirSync('public/stockfish', { recursive: true })
for (const f of ['stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm']) copyFileSync(`node_modules/stockfish/bin/${f}`, `public/stockfish/${f}`)
console.log(`public/read/index.html: server ${server.length >> 10} KB, text ${content.length >> 10} KB`)
