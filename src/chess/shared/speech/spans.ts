import { figurineToAscii } from '../notation/figurineToAscii.js';
import { tokenize } from '../notation/sanTokenizer.js';
import { spanishToEnglish } from '../notation/spanishToEnglish.js';
import { sanToSpeech, saySquare, type Lang } from './say.js';
import { speechEdits, type SpeechOptions } from './speechText.js';

/** The text with English piece letters. With figurines the letters are already sure: "R" is never the Spanish king. */
const englishMoves = (text: string) => (/[♔-♟]/.test(text) ? figurineToAscii(text).replace(/(?<![\w-])0-0(-0)?(?![\w-])/g, (c) => c.replace(/0/g, 'O')) : spanishToEnglish(figurineToAscii(text)));

/** A printed word or move and what is said for it ("♘xd5" → "caballo por de 5"); `say` is empty when it is skipped. */
export interface SpokenSpan { start: number; end: number; say: string; /** A chess move. */ move?: boolean; /** A bracket or a dash opens or closes after it: the voice has to breathe. */ breath?: boolean }

const SIDE = 'TD|CD|AD|AR|CR|TR|D|R';
/** Old descriptive names in brackets or dashes after a square: "d5 (4D)", "f6 -6AR-". */
const OLD = `(?:[TCAPDR]?[1-8](?:${SIDE}|[TCA])|P(?:${SIDE})|[TCADRP](?:${SIDE})?[1-8](?:${SIDE}|[TCA])|[TCADRP](?:${SIDE})?x[TCADP](?:${SIDE})?[+#]?)`;
const GLOSS = new RegExp(`^[(-]\\s*${OLD}\\s*[)-]+[.,;:]*$`);
const GLOSSES = new RegExp(`(?<=^|\\s)\\(\\s*${OLD}(?:\\s*(?:,|\\sy\\s|\\so\\s)\\s*${OLD})+\\s*\\)`, 'g');
const PIECE_OF: Record<Lang, Record<string, string>> = {
  es: { TD: 'torre de dama', TR: 'torre de rey', CD: 'caballo de dama', CR: 'caballo de rey', AD: 'alfil de dama', AR: 'alfil de rey', PD: 'peón de dama', PR: 'peón de rey', PTD: 'peón de torre de dama', PTR: 'peón de torre de rey', PAD: 'peón de alfil de dama', PAR: 'peón de alfil de rey' },
  en: {}, de: {},
};
function sayWord(word: string, before: string, lang: Lang): string {
  if (GLOSS.test(word)) return '';
  const core = word.replace(/[^\p{L}\p{N}]+$/u, '').replace(/^[^\p{L}\p{N}]+/u, '');
  if (!core) return '';
  const tail = /[.,;:!?…]/.exec(word.slice(word.indexOf(core) + core.length))?.[0] ?? '';
  const open = /[¡¿]/.exec(word.slice(0, word.indexOf(core)))?.[0] ?? '';
  const known = PIECE_OF[lang][core];
  const file = /^(?:columnas?|files?)$/i.test(before) && /^[a-h]$/.test(core) ? saySquare(`${core} `, lang).trim() : undefined;
  return open + (known ?? file ?? core) + tail;
}

/** "peón a 4", not "peón a a 4". Elsewhere the "a" stays: without it "peón ce 6" is heard "once 6". */
const sayMove = (san: string, lang: Lang) => sanToSpeech(san, lang).replace(/^peón a a /, 'peón a ');

/** The text cut in words and moves, each with what is said for it. Every offset is one of `text`. */
export function spokenSpans(printed: string, lang: Lang, options: SpeechOptions = {}): SpokenSpan[] {
  // Several old names in one bracket, "(3D y 5AD)", are left out before anything else; the rest keeps its place.
  const text = printed.replace(GLOSSES, (g) => ' '.repeat(g.length));
  const spans: SpokenSpan[] = [];
  // The old names in brackets are not said, so they make no pause either.
  const edits = speechEdits(text.replace(/\S+/g, (w) => (GLOSS.test(w) ? ' '.repeat(w.length) : w)), lang, options);
  /** The word as it is said after the changes that fall in it; empty when a change before it has said it. */
  const edited = (start: number, end: number) => {
    let out = '';
    let cursor = start;
    for (const e of edits) {
      if (e.end <= start && e.start < start) continue;
      if (e.start >= end) break;
      if (e.start < start) { cursor = Math.min(end, e.end); continue; }
      out += text.slice(cursor, e.start) + e.say;
      cursor = Math.min(end, e.end);
    }
    return out + text.slice(cursor, end);
  };
  const breathAfter = (end: number) => edits.some((e) => e.start === end && e.end === end);
  const words = (from: number, to: number) => {
    for (const m of text.slice(from, to).matchAll(/\S+/g)) {
      const start = from + m.index!;
      const last = spans[spans.length - 1];
      if (!/[\p{L}\p{N}]/u.test(m[0])) {
        // Punctuation alone belongs to the word before it; "!" after a move is a mark, not a cry.
        const stop = /[.,;:…]/.exec(m[0])?.[0];
        if (last && start === last.end) last.end += m[0].length;
        if (last?.say && breathAfter(last.end) && !/[.,;:!?]$/.test(last.say)) last.say += ',';
        if (last && stop && last.say && !/[.,;:]$/.test(last.say)) last.say += stop === '…' ? ',' : stop;
        continue;
      }
      if (last?.say && GLOSS.test(m[0]) && /[.,;:]$/.test(m[0]) && !/[.,;:]$/.test(last.say)) last.say += m[0].slice(-1);
      const end = start + m[0].length;
      const said = edited(start, end).trim();
      // A change writes the whole of what is said; other words go by the rules above.
      const say = said === m[0] ? sayWord(m[0], last ? text.slice(last.start, last.end) : '', lang) : / /.test(said) ? said.replace(/["«»“”]/g, '') : sayWord(said, last ? text.slice(last.start, last.end) : '', lang);
      spans.push({ start, end, say: say && breathAfter(end) && !/[.,;:!?]$/.test(say) ? `${say},` : say });
    }
  };
  const ascii = englishMoves(text);
  let cursor = 0;
  let number: number | null = null;
  for (const t of tokenize(ascii)) {
    if (t.type !== 'move' && t.type !== 'move-number' && t.type !== 'result') continue;
    words(cursor, t.charStart);
    cursor = t.charEnd;
    if (t.type === 'move-number') { number = t.charStart; continue; }
    if (t.type === 'result') { spans.push({ start: t.charStart, end: t.charEnd, say: '' }); continue; }
    const square = /^[a-h][1-8]$/.test(t.san!) && t.isolated;
    const last = spans[spans.length - 1];
    const start = number !== null && /^[\d.\s…]*$/.test(text.slice(number, t.charStart)) ? number : t.charStart;
    // Moves one after another are said as a list.
    if (last?.move && last.say && !/[.,;:]$/.test(last.say) && /^\s*$/.test(text.slice(last.end, start))) last.say += ',';
    spans.push({ start, end: t.charEnd, say: square ? saySquare(t.san!, lang) : sayMove(t.san!, lang), ...(square ? {} : { move: true }) });
    if (breathAfter(t.charEnd)) spans[spans.length - 1].say += ',';
    number = null;
  }
  words(cursor, text.length);
  // "♕g1# mate" is said once.
  spans.forEach((s, i) => { if (i && /mate$/.test(spans[i - 1].say) && /^mate\b/i.test(s.say)) { spans[i - 1].say += s.say.slice(4); s.say = ''; } });
  // Voices hardly stop at a comma, so where a bracket or a dash is printed is told apart: whoever records adds the silence.
  const spoken = spans.filter((s) => s.say);
  spoken.forEach((s, i) => {
    const next = spoken[i + 1];
    if (!next) return;
    const own = text.slice(s.start, s.end);
    const between = text.slice(s.end, next.start).replace(/\S+/g, (w) => (GLOSS.test(w) ? '' : w));
    const closes = /[)\]—][.,;:!?»”"]*$/.test(own) && !/^[(]?\w[)\]]/.test(own) && !/^[^([]+\([^)]*\)/.test(own);
    if (closes || /[()[\]—–]|(?:^|\s)-(?:\s|$)/.test(between) || /^[([—–](?!\w[)\]])/.test(text.slice(next.start, next.end))) s.breath = true;
  });
  return spans;
}

/** Where the sentences of a text end: not at the dot of a move number or of an initial. */
export function sentencesOf(text: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  let start = 0;
  for (const m of text.matchAll(/(?:[.!?…]+[»"”)]*|:)\s+(?=[«"“¡¿(—]?[\p{Lu}♔♕♖♗♘])/gu)) {
    const before = text.slice(start, m.index! + 1);
    if (/(?:^|\s)(?:\d{1,3}\s*|\p{Lu}|Sr|Dr|Prof|vs|núm|pág)\.$/u.test(before)) continue;
    // A short stretch of moves ("… 21. dxe5 ♖xf4! 22. gxf4") is one sentence whatever its marks.
    if (/[a-h][1-8][+#]?[!?]+\s*$/.test(text.slice(start, m.index! + m[0].length)) && /^\s*[♔♕♖♗♘]/.test(text.slice(m.index! + m[0].length))) continue;
    out.push({ start, end: m.index! + m[0].trimEnd().length });
    start = m.index! + m[0].length;
  }
  if (text.slice(start).trim()) out.push({ start, end: text.trimEnd().length });
  return out;
}
