import type { Lang } from './say.js';
import { saySquare } from './say.js';
import { namesIn, PRONUNCIATION } from './pronunciation.js';

/**
 * What a printed text needs before a voice reads it: numbers in Roman letters, years, brackets,
 * lost accents, foreign names, the old names of squares. Every narrator goes through here.
 */
export interface SpeechOptions {
  /** More names, or other ways to say them, than those of pronunciation.ts: { Fine: "Fain" }. */
  names?: Record<string, string>;
  /** Words in small letters without accents → as the book writes them (accentsOf). */
  accents?: Map<string, string>;
}

/** A piece of the text and what is said for it; when start = end it is only added. */
export interface SpeechEdit { start: number; end: number; say: string }

const CARDINAL: Record<Lang, string[]> = {
  es: ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta'],
  en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one'],
  de: ['', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig', 'einundzwanzig'],
};
const ORDINAL: Record<Lang, string[]> = {
  es: ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'],
  en: ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first'],
  de: ['', 'erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte', 'neunte', 'zehnte'],
};
const ROMAN = '(?:X{0,3}(?:IX|IV|V?I{1,3}|V)|X{1,3})';
/** The value of a number in Roman letters up to 39; 0 when it is not one. */
export function romanValue(text: string): number {
  if (!new RegExp(`^${ROMAN}$`, 'i').test(text)) return 0;
  const values = [...text.toUpperCase()].map((c) => ({ I: 1, V: 5, X: 10 })[c]!);
  return values.reduce((sum, v, i) => sum + (v < (values[i + 1] ?? 0) ? -v : v), 0);
}

const RULERS = /(?:Abderramán|Alejandro|Alfonso|Amadeo|Augusto|Benedicto|Carlos|Catalina|Clemente|Cristián|Eduardo|Enrique|Federico|Felipe|Fernando|Francisco|Gregorio|Guillermo|Gustavo|Inocencio|Isabel|Iván|Jacobo|Jorge|José|Juan|Pablo|León|Leopoldo|Luis|Maximiliano|Napoleón|Nicolás|Pedro|Pío|Ramsés|Ricardo|Rodolfo|Segismundo|Urbano|Charles|Edward|George|Henry|James|Louis|Nicholas|Philip|Richard|William|Friedrich|Heinrich|Karl|Ludwig|Wilhelm)$/;
const PARTS = /(?:cap(?:ítulo|\.)|tomo|partes?|vol(?:umen|\.)|libro|lección|acto|fase|serie|grupo|categoría|chapter|part|volume|book|act|section|kapitel|teil|band)$/i;
/** Events that are counted: what follows the number, and whether it is feminine. */
const COUNTED = /^\s+(?:(Olimpiadas?|Copa|Guerra|Edición|Internacional|República)|(Torneo|Campeonato|Congreso|Memorial|Juegos|Interzonal|Match|Festival))(?!\p{L})/u;
const RANGE: Record<Lang, string> = { es: 'a', en: 'to', de: 'bis' };
const AND: Record<Lang, string> = { es: 'y', en: 'and', de: 'und' };
const PIECES: Record<string, string> = { P: 'peón', T: 'torre', C: 'caballo', A: 'alfil', D: 'dama', R: 'rey' };
const FILES: Record<string, string> = { TD: 'torre de dama', CD: 'caballo de dama', AD: 'alfil de dama', D: 'dama', R: 'rey', AR: 'alfil de rey', CR: 'caballo de rey', TR: 'torre de rey', T: 'torre', C: 'caballo', A: 'alfil' };
const FILE_LETTER: Record<string, string> = { TD: 'a', CD: 'b', AD: 'c', D: 'd', R: 'e', AR: 'f', CR: 'g', TR: 'h' };

const plain = (word: string) => word.normalize('NFD').replace(/([^nN])[\u0300-\u036f]/g, '$1').normalize('NFC');

/** The words that a book always writes with an accent, by how they look without it: its titles in capitals often lose it. */
export function accentsOf(text: string): Map<string, string> {
  const forms = new Map<string, Set<string>>();
  for (const [word] of text.matchAll(/(?<!\p{L})\p{Ll}{3,}(?!\p{L})/gu)) {
    const key = plain(word);
    const set = forms.get(key);
    if (set) set.add(word); else forms.set(key, new Set([word]));
  }
  const out = new Map<string, string>();
  for (const [key, set] of forms) if (set.size === 1 && !set.has(key)) out.set(key, [...set][0]);
  return out;
}

/** A title in capitals with the accents the rest of the book writes: "LA ERA ROMANTICA" → "LA ERA ROMÁNTICA". */
export function accentCapitals(title: string, accents: Map<string, string>): string {
  return title.replace(/(?<!\p{L})\p{Lu}{3,}(?!\p{L})/gu, (word) => accents.get(word.toLowerCase())?.toUpperCase() ?? word);
}

/** The changes a text needs to be said, in order and without touching each other. */
export function speechEdits(text: string, lang: Lang, { names: own = {}, accents }: SpeechOptions = {}): SpeechEdit[] {
  const names = { ...PRONUNCIATION[lang], ...own };
  const edits: SpeechEdit[] = [];
  const add = (start: number, end: number, say: string) => {
    if (edits.some((e) => (start < e.end && end > e.start) || (start === end && e.start === e.end && start === e.start))) return;
    edits.push({ start, end, say });
  };
  const ordinal = (n: number, feminine = false) => (n <= (lang === 'en' ? 21 : 10) ? (lang === 'es' && feminine ? ORDINAL.es[n].replace(/o$/, 'a') : ORDINAL[lang][n]) : CARDINAL[lang][n]) ?? '';

  // Centuries: "siglos vi y vii", "s. XIX", "XIX century", "19. Jahrhundert" is already in figures.
  for (const m of text.matchAll(new RegExp(`(?<!\\p{L})(siglos?|s\\.)\\s+(${ROMAN}(?:\\s*(?:,|y|o|al?|[-–])\\s*${ROMAN})*)(?!\\p{L})`, 'giu'))) {
    if (lang !== 'es') break;
    const from = m.index! + m[0].length - m[2].length;
    if (/^s\.$/i.test(m[1])) { if (!/^[IVX]{2,}/.test(m[2])) continue; add(m.index!, m.index! + 2, 'siglo'); }
    for (const r of m[2].matchAll(/[ivx]+/gi)) { const n = romanValue(r[0]); if (n) add(from + r.index!, from + r.index! + r[0].length, CARDINAL.es[n]); }
    for (const dash of m[2].matchAll(/\s*[-–]\s*/g)) add(from + dash.index!, from + dash.index! + dash[0].length, ` ${AND.es} `);
  }
  if (lang === 'en') for (const m of text.matchAll(new RegExp(`(?<!\\p{L})(${ROMAN})(?=(?:th|st|nd|rd)?\\s+centur)`, 'gu'))) add(m.index!, m.index! + m[0].length, ordinal(romanValue(m[0])));

  // Kings, chapters, events. A letter alone may be an initial, so it needs one of those before.
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}.-])${ROMAN}(?![\\p{L}\\p{N}]|[.-]\\p{L})`, 'gu'))) {
    const n = romanValue(m[0]);
    const before = text.slice(Math.max(0, m.index! - 24), m.index!);
    const word = /\s$/.test(before) ? before.trimEnd() : '';
    const end = m.index! + m[0].length;
    const event = COUNTED.exec(text.slice(end, end + 20));
    const initial = /^\.\s*\p{Lu}/u.test(text.slice(end)) && m[0].length === 1;
    if (!n || initial) continue;
    if (RULERS.test(word)) add(m.index!, end, lang === 'en' ? `the ${ordinal(n)}` : ordinal(n, /(?:Isabel|Catalina)$/.test(word)));
    else if (PARTS.test(word)) add(m.index!, end, CARDINAL[lang][n] ?? m[0]);
    else if (event && lang === 'es') add(m.index!, end, ordinal(n, !!event[1]).replace(/^(primer|tercer)o$/, '$1'));
    else if (m[0].length > 1 && /\p{Lu}[\p{L}.]+$/u.test(word)) add(m.index!, end, CARDINAL[lang][n] ?? m[0]);
  }

  // Years: "1810-74" is 1810 to 1874.
  for (const m of text.matchAll(/(?<![\d.,-])(1[0-9]\d\d|20\d\d)\s?[-–]\s?(\d{4}|\d{2})(?![\d-]|[.,]\d)/g)) {
    const first = Number(m[1]);
    let last = Number(m[2]);
    if (m[2].length === 2) { last += first - (first % 100); if (last < first) last += 100; }
    if (last > first && last - first < 200) add(m.index!, m.index! + m[0].length, `${first} ${RANGE[lang]} ${last}`);
  }

  if (lang === 'es') {
    for (const m of text.matchAll(/(?<!\p{L})([fF])ichas?(?!\p{L}|\s+(?:técnicas?|bibliográficas?|médicas?|policiales?))/gu)) add(m.index!, m.index! + m[0].length, `${m[1] === 'F' ? 'P' : 'p'}ieza${m[0].endsWith('s') ? 's' : ''}`);
    for (const m of text.matchAll(/(?<![\p{L}\p{N}])([PTCADR])-?([1-8])(TD|CD|AD|AR|CR|TR|D|R|T|C|A)(?:-([1-8])(TD|CD|AD|AR|CR|TR|D|R|T|C|A))?(?![\p{L}\p{N}])(\+)?/gu)) {
      add(m.index!, m.index! + m[0].length, `${PIECES[m[1]]} ${CARDINAL.es[Number(m[2])]} de ${FILES[m[3]]}${m[4] ? `, ${CARDINAL.es[Number(m[4])]} de ${FILES[m[5]]}` : ''}${m[6] ? ', jaque' : ''}`);
    }
    // A square alone is counted from the side the sentence speaks of.
    for (const m of text.matchAll(/(?<![\p{L}\p{N}(-])([1-8])(TD|CD|AD|AR|CR|TR|D|R)(?![\p{L}\p{N}])/gu)) {
      const sentence = text.slice(0, m.index!).split(/[.;:]\s/).pop()!;
      const black = sentence.search(/negr[ao]s?(?!\p{L})(?!.*blanc)/iu) >= 0;
      add(m.index!, m.index! + m[0].length, saySquare(FILE_LETTER[m[2]] + (black ? 9 - Number(m[1]) : m[1]), 'es'));
    }
  }

  // Words: foreign names, and accents lost in capitals.
  for (const n of namesIn(text, names)) if (!/\p{L}/u.test((text[n.start - 1] ?? ' ') + (text[n.end] ?? ' '))) add(n.start, n.end, n.say);
  for (const m of text.matchAll(/(?<![\p{L}\p{N}])\p{L}{2,}(?![\p{L}\p{N}]|['’]s)/gu)) {
    const [word] = m;
    const upper = word.length > 2 && word === word.toUpperCase();
    const title = upper ? word[0] + word.slice(1).toLowerCase() : word;
    const name = Object.hasOwn(names, word) ? names[word] : upper && Object.hasOwn(names, title) ? names[title] : undefined;
    const accent = upper ? accents?.get(word.toLowerCase()) : undefined;
    if (name) add(m.index!, m.index! + word.length, name);
    else if (accent) add(m.index!, m.index! + word.length, accent.toUpperCase());
  }

  // A breath at brackets and dashes, once, and none where a mark already makes it.
  const breath = (at: number) => { const last = text.slice(0, at).trimEnd(); if (last && !/[.,;:!?¡¿(—–-]$/.test(last)) add(last.length, last.length, ','); };
  for (const m of text.matchAll(/(?<![\p{L}\p{N}])[([]|[)\]](?![\p{L}\p{N}-])|(?<=\s|^)[—–](?=\S)|—|(?<=\S)–(?=[\s.,;:!?]|$)|(?<=\s)[–-](?=\s)/gu)) {
    const at = m.index!;
    const opens = /[([]/.test(m[0]);
    const closes = /[)\]]/.test(m[0]);
    if (closes && /\(\s*\w$/.test(text.slice(0, at))) { add(at, at + 1, ','); continue; }
    if (opens && /^\w\s*[)\]]/.test(text.slice(at + 1))) { breath(at); add(at, at + 1, ''); continue; }
    if (opens || !/^\s*(?:[.,;:!?)\]]|$)/.test(text.slice(at + 1))) breath(at);
    add(at, at + 1, /[\p{L}\p{N}]/u.test(text[at + 1] ?? '') && /\S/.test(text[at - 1] ?? ' ') ? ' ' : '');
  }
  return edits.sort((a, b) => a.start - b.start || a.end - b.end);
}

/** The text as the voice has to receive it. */
export function speechText(text: string, lang: Lang, options: SpeechOptions = {}): string {
  let out = '';
  let cursor = 0;
  for (const e of speechEdits(text, lang, options)) { out += text.slice(cursor, e.start) + e.say; cursor = e.end; }
  return (out + text.slice(cursor)).replace(/ {2,}/g, ' ').replace(/ ([,.;:!?])/g, '$1').replace(/^[ ,]+/, '');
}
