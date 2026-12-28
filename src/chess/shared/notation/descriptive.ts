import { Chess, type Move } from 'chess.js';

/** The languages whose books used it: Spanish "P4R", "CxP"; English "P-K4", "KtxP". */
export type OldLang = 'es' | 'en';

const FILES: Record<OldLang, string[]> = { es: ['TD', 'CD', 'AD', 'D', 'R', 'AR', 'CR', 'TR'], en: ['QR', 'QN', 'QB', 'Q', 'K', 'KB', 'KN', 'KR'] };
const PIECES: Record<OldLang, Record<string, string>> = { es: { P: 'p', T: 'r', C: 'n', A: 'b', D: 'q', R: 'k' }, en: { P: 'p', R: 'r', N: 'n', B: 'b', Q: 'q', K: 'k' } };
const letterOf = (piece: string, lang: OldLang) => Object.entries(PIECES[lang]).find(([, p]) => p === piece)![0];

/** A square or part of one ("3", "A", "3AR"), as seen by the side that moves. */
interface Spot { rank?: number; file?: string }
interface Written {
  piece: string;
  /** Which of the two: a file for a pawn, the side of the king or of the queen for a piece. */
  which?: string;
  from?: Spot;
  to?: Spot;
  taken?: { piece: string; which?: string; at?: Spot };
  promotion?: string;
  check: boolean;
}

const FILE = { es: '(?:[TCA][DR]|[TCADR])', en: '(?:[KQ]?[RNB]|[KQ])' };
const end = (pieces: string) =>
  `(?:\\s*(?:[=:/]\\s*\\(?|\\()(?<promotion>[${pieces}])\\)?)?(?:\\s*[ae]\\.\\s?p\\.?)?(?<check>\\s*(?:\\+\\+?(?:\\.?\\s*(?:doble|(?:a la )?desc(?:ubierta|\\.)?))?|#|jaque(?:\\s+mate)?|mate|(?:(?:dis|dbl)\\.?\\s*)?ch\\.?|j\\.))?\\s*[!?]*`;
const PATTERN: Record<OldLang, string> = {
  es: `(?<piece>[PTCADR])(?<which>${FILE.es})??(?:\\((?<from>[1-8]?${FILE.es}?)\\))?(?:-?(?<to>[1-8]${FILE.es})|[x×X](?<taken>[PTCAD])(?<whose>${FILE.es})?(?:\\s?\\((?<at>[1-8]${FILE.es})\\)|(?<there>[1-8]${FILE.es}))?)${end('DTAC')}`,
  en: `(?<piece>${FILE.en}?P|[KQ]?[RNB]|[KQ])(?:\\((?<from>${FILE.en}?[1-8]?)\\))?(?:-(?<to>${FILE.en}[1-8])|[x×X](?<taken>${FILE.en}?P|[KQ]?[RNB]|Q)(?:\\((?<at>${FILE.en}[1-8])\\))?)${end('QRBN')}`,
};
const WHOLE = { es: new RegExp(`^${PATTERN.es}$`, 'u'), en: new RegExp(`^${PATTERN.en}$`, 'u') };
const CASTLING = /^([O0o]-[O0o](-[O0o])?)\s*(\+\+?|#|ch\.?|mate)?\s*[!?]*$/;

function spot(text: string | undefined): Spot | undefined {
  if (!text) return undefined;
  const rank = /[1-8]/.exec(text)?.[0];
  const file = text.replace(/[1-8]/, '');
  return { ...(rank ? { rank: Number(rank) } : {}), ...(file ? { file } : {}) };
}

/** "P to K4", "K. Kt. to B's 3rd", "R. takes B. (ch.)": as the books of the nineteenth century write them. */
const long = (space: string) => {
  const s = `${space}*`;
  const file = `(?:(?:[KQ]\\.?(?:['’]s)?${s})?(?:R|N|K[tT]|B)\\.?(?:['’]s)?|[KQ]\\.?(?:['’]s)?)`;
  const piece = `(?:(?:${file}${s})?P\\.?|(?:[KQ]\\.?(?:['’]s)?${s})?(?:R|N|K[tT]|B)\\.?|[KQ]\\.?)`;
  return `${piece}${s}(?:to${s}(?:${file}|h(?:is|er)(?:${s}own)?(?:${s}(?:R|N|K[tT]|B)\\.?(?:['’]s)?)?)${s}(?:[1-8](?:st|nd|rd|th|d)?|sq(?:uare|\\.)?)(?![a-z\\d])|takes${s}${piece}(?![a-z\\d])(?:${s}(?:in${s}passing|en${s}pas(?:s(?:ant|\\.)?|\\b)))?|checks\\b)(?:\\.?${s}\\(?(?:(?:dis|dbl|double)\\.?${s})?(?:ch(?:eck)?|mate)\\b\\.?\\)?|${s}\\+)?`;
};
const LONG = new RegExp(`^${long('\\s')}\\.?$`, 'u');

const RANKS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
/** The same dashes, crosses, spaces and "N" for the knight. */
function plain(text: string, lang: OldLang): string {
  const t = text.trim().replace(/[–—−~]|--/g, '-').replace(/\s*[x×X]\s*/g, 'x');
  if (lang === 'es') return t.replace(/\s*casilla\s*/, ' 1').replace(/([PTCADR])\s*-\s*(?=[1-8])/g, '$1').replace(/([PTCADR])\s+(?=[1-8])/g, '$1').replace(/([1-8])\s+(?=[TCADR])/g, '$1').replace(/(x[PTCAD])\s+(?=[TCADR](?:[DR])?\b)/, '$1');
  if (LONG.test(t) && !/checks/.test(t)) return plain(t.replace(/\s*(?:in\s*passing|en\s*pas\S*)/, '').replace(/^([KQ])(\.?\s*to\s*)h(?:is|er)(?:\s*own)?\s*(?=R|N|K[tT]|B)/, '$1$2$1').replace(/h(?:is|er)(?:\s*own)?/, /(K[tT]|[KQRNB])\.?\s*to/.exec(t)?.[1] ?? '').replace(/\s*to\s*/, '-').replace(/\s*takes\s*/, 'x').replace(/['’]s\b/g, '').replace(/([1-8])(?:st|nd|rd|th|d)\b/, '$1').replace(/\bsq(?:uare)?\b/, '1').replace(/\(([^()]*(?:ch|mate)[^()]*)\)/, ' $1').replace(/([KQRNBPt1-8])\.(?!\s?p)/g, '$1').replace(/\s+/g, ' ').replace(/([KQ]) (?=(?:R|N|K[tT]|B|P)\b)/g, '$1').replace(/((?:R|N|K[tT]|B)) (?=P)/g, '$1').trim(), lang);
  return t.replace(/\b(one|two|three|four|five|six|seven|eight)\b/gi, (w) => String(RANKS.indexOf(w.toLowerCase()) + 1)).replace(/K[tT](?![a-wyz])/g, 'N').replace(/\s*\(\s*/g, '(').replace(/\s*-\s*/g, '-').replace(/([KQRNB])\s+([1-8])/g, '$1$2').replace(/([KQ])\s+(?=[RNB](?:[-x(1-8P]|\s*P|$))/g, '$1').replace(/([KQRNB])\s+P/g, '$1P')
    // Lasker writes "K-B", and others "K-B sq.", for the first rank.
    .replace(/^((?:[KQ]?[RNB]|[KQ])(?:\([^)]*\))?-(?:[KQ]?[RNB]|[KQ]))(?:\s*sq\.?)?(?![1-8RNBKQP])/, '$1' + '1');
}

function read(text: string, lang: OldLang): Written | null {
  const g = WHOLE[lang].exec(plain(text, lang))?.groups;
  if (!g) return null;
  // English puts the file or the side before the piece: "KBP" is a pawn, "KB" a bishop.
  const [piece, which] = lang === 'es' ? [g.piece, g.which] : [g.piece.slice(-1), g.piece.slice(0, -1) || undefined];
  const [taken, whose] = lang === 'es' || !g.taken ? [g.taken, g.whose] : [g.taken.slice(-1), g.taken.slice(0, -1) || undefined];
  return {
    piece: PIECES[lang][piece], which, from: spot(g.from), to: spot(g.to), check: Boolean(g.check?.trim()),
    taken: taken ? { piece: PIECES[lang][taken], which: whose, at: spot(g.at ?? g.there) } : undefined,
    promotion: g.promotion && PIECES[lang][g.promotion],
  };
}

const rankFrom = (square: string, color: 'w' | 'b') => (color === 'w' ? Number(square[1]) : 9 - Number(square[1]));
const fileOf = (square: string) => square.charCodeAt(0) - 97;
/** "A" is either bishop's file, "AR" the king's. */
const isFile = (square: string, file: string, lang: OldLang) => {
  const name = FILES[lang][fileOf(square)];
  return name === file || (file.length === 1 && name.length === 2 && name[lang === 'es' ? 0 : 1] === file);
};
const isSpot = (square: string, s: Spot | undefined, color: 'w' | 'b', lang: OldLang) =>
  !s || ((s.rank === undefined || rankFrom(square, color) === s.rank) && (s.file === undefined || isFile(square, s.file, lang)));

/** The side a piece was on at the start of the game, by the square where it is now. */
export type Sides = ReadonlyMap<string, 'K' | 'Q'>;

/** Of two like pieces, the one of the king's or the queen's side: where it began, if known, or the nearer to that side. */
function ofSide(squares: string[], side: string, lang: OldLang, sides?: Sides): Set<string> {
  const king = side === (lang === 'es' ? 'R' : 'K');
  const known = squares.filter((s) => sides?.get(s) === (king ? 'K' : 'Q'));
  if (known.length) return new Set(known);
  const files = squares.map(fileOf);
  const edge = king ? Math.max(...files) : Math.min(...files);
  return new Set(squares.filter((s) => fileOf(s) === edge));
}

function matching(w: Written, chess: Chess, lang: OldLang, sides?: Sides, legal = chess.moves({ verbose: true })): Move[] {
  const color = chess.turn();
  const squaresOf = (type: string, c: string) => chess.board().flat().filter((s) => s && s.type === type && s.color === c).map((s) => s!.square as string);
  const side = lang === 'es' ? /^[DR]$/ : /^[KQ]$/;
  let moves = legal.filter((m) => m.piece === w.piece && !m.isKingsideCastle() && !m.isQueensideCastle() && Boolean(m.captured) === Boolean(w.taken) && isSpot(m.from, w.from, color, lang) && isSpot(m.to, w.to, color, lang));
  if (w.which) {
    if (w.piece === 'p') moves = moves.filter((m) => isFile(m.from, w.which!, lang));
    else if (side.test(w.which)) { const own = ofSide(squaresOf(w.piece, color), w.which, lang, sides); moves = moves.filter((m) => own.has(m.from)); }
    else return [];
  }
  if (w.taken) {
    const { piece, which, at } = w.taken;
    moves = moves.filter((m) => m.captured === piece && isSpot(m.to, at, color, lang));
    if (which && piece === 'p') moves = moves.filter((m) => isFile(m.to, which, lang));
    else if (which) {
      if (!side.test(which)) return [];
      const theirs = ofSide(squaresOf(piece, color === 'w' ? 'b' : 'w'), which, lang, sides);
      moves = moves.filter((m) => theirs.has(m.to));
    }
  }
  return moves.filter((m) => (m.promotion ? m.promotion === (w.promotion ?? 'q') : !w.promotion));
}

const candidates = (text: string, chess: Chess, lang: OldLang, sides?: Sides): Move[] => {
  const said = /^(?:castles?|enroca)\b(.*)/i.exec(text.trim());
  if (said) {
    const all = chess.moves({ verbose: true }).filter((m) => m.isKingsideCastle() || m.isQueensideCastle());
    const side = /Q/.test(said[1]) ? 'q' : /K/.test(said[1]) ? 'k' : null;
    // Without a side, the usual one if both can be done.
    return side ? all.filter((m) => m.isQueensideCastle() === (side === 'q')) : all.filter((m) => m.isKingsideCastle()).concat(all).slice(0, 1);
  }
  // "Q. checks": the one move of that piece that does.
  const checks = lang === 'en' && /^((?:[KQ]\.?\s*)?(?:R|N|K[tT]|B|Q|P))\.?\s*checks/.exec(text.trim());
  if (checks) {
    const name = checks[1].replace(/[.\s]/g, '').replace(/K[tT]/, 'N');
    return matching({ piece: PIECES.en[name.slice(-1)], which: name.slice(0, -1) || undefined, check: true }, chess, lang, sides).filter((m) => /[+#]$/.test(m.san));
  }
  const castling = CASTLING.exec(plain(text, lang));
  if (castling) return chess.moves({ verbose: true }).filter((m) => (castling[2] ? m.isQueensideCastle() : m.isKingsideCastle()));
  const w = read(text, lang);
  if (!w) return [];
  const moves = matching(w, chess, lang, sides);
  // Books seldom leave a check out: between two moves, the one that agrees with the mark.
  const agreeing = moves.filter((m) => /[+#]$/.test(m.san) === w.check);
  return agreeing.length ? agreeing : moves;
};

/** The legal moves that "P4R" or "P-K4" can stand for in a position; more than one when it leaves it open. */
export const fromDescriptive = (text: string, fen: string, lang: OldLang, sides?: Sides): string[] => candidates(text, new Chess(fen), lang, sides).map((m) => m.san);

const HOME: [string, 'K' | 'Q'][] = [...'abc'].flatMap((f) => [[`${f}1`, 'Q'], [`${f}8`, 'Q']] as [string, 'Q'][]).concat([...'fgh'].flatMap((f) => [[`${f}1`, 'K'], [`${f}8`, 'K']] as [string, 'K'][]) as never);
/** Where the pieces of each side are when the game starts from the usual position. */
export const sidesAtStart = (fen: string): Sides => new Map(fen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR') ? HOME : []);
export function sidesAfter(sides: Sides, m: Pick<Move, 'from' | 'to'> & { san: string; color: 'w' | 'b' }): Sides {
  const next = new Map(sides);
  const own = next.get(m.from);
  next.delete(m.from);
  if (own) next.set(m.to, own); else next.delete(m.to);
  if (/^O-O/.test(m.san)) {
    const rank = m.color === 'w' ? 1 : 8;
    const [from, to] = /^O-O-O/.test(m.san) ? ['a', 'd'] : ['h', 'f'];
    const rook = next.get(`${from}${rank}`);
    next.delete(`${from}${rank}`);
    if (rook) next.set(`${to}${rank}`, rook);
  }
  return next;
}

export interface ConvertedLine {
  sans: string[];
  fens: string[];
  /** Moves that could be another one even with the whole line read. */
  open: number[];
  /** The first move that cannot be played; undefined when all can. */
  failed?: number;
}

/**
 * A line of moves in the old notation. When one can be two pieces' move, the rest of the line
 * says which: the reading that goes on the furthest.
 */
export function convertLine(moves: string[], fen: string, lang: OldLang, sides: Sides = sidesAtStart(fen)): ConvertedLine {
  let best: { sans: string[]; fens: string[] } = { sans: [], fens: [] };
  const full: string[][] = [];
  let budget = 4000;
  const go = (at: number, chess: Chess, own: Sides, sans: string[], fens: string[]) => {
    if (sans.length > best.sans.length) best = { sans: [...sans], fens: [...fens] };
    if (at === moves.length) { full.push([...sans]); return; }
    if (full.length >= 8 || budget-- <= 0) return;
    for (const m of candidates(moves[at], chess, lang, own)) {
      chess.move(m.san);
      sans.push(m.san); fens.push(chess.fen());
      go(at + 1, chess, sidesAfter(own, m), sans, fens);
      sans.pop(); fens.pop();
      chess.undo();
    }
  };
  go(0, new Chess(fen), sides, [], []);
  const open = full.length > 1 ? moves.map((_, i) => i).filter((i) => full.some((l) => l[i] !== full[0][i])) : [];
  return { ...best, open, ...(best.sans.length < moves.length ? { failed: best.sans.length } : {}) };
}

/** A move in the old notation, as short as it can be without leaving it open. */
export function toDescriptive(san: string, fen: string, lang: OldLang): string {
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  const move = legal.find((m) => m.san.replace(/[+#]$/, '') === san.replace(/[+#!?]+$/, ''));
  if (!move) throw new Error(`${san} cannot be played in ${fen}`);
  const mark = move.san.endsWith('#') ? '++' : move.san.endsWith('+') ? '+' : '';
  if (move.isKingsideCastle()) return `O-O${mark}`;
  if (move.isQueensideCastle()) return `O-O-O${mark}`;
  const file = (square: string) => FILES[lang][fileOf(square)];
  const short = (name: string) => (name.length === 2 ? name[lang === 'es' ? 0 : 1] : name);
  const at = (square: string, name = file(square)) => { const rank = rankFrom(square, move.color); return lang === 'es' ? `${rank}${name}` : `${name}${rank}`; };
  const piece = letterOf(move.piece, lang);
  const named = (letter: string, which?: string) => (lang === 'es' ? `${letter}${which ?? ''}` : `${which ?? ''}${letter}`);
  const sides = lang === 'es' ? ['R', 'D'] : ['K', 'Q'];
  const movers = [
    piece,
    ...(move.piece === 'p' ? [named(piece, short(file(move.from))), named(piece, file(move.from))] : move.piece === 'k' ? [] : sides.map((s) => named(piece, s))),
    `${piece}(${rankFrom(move.from, move.color)})`, `${piece}(${at(move.from)})`,
  ];
  const targets: string[] = [];
  if (move.captured) {
    const taken = letterOf(move.captured, lang);
    const alone = move.captured === 'p' ? [taken, named(taken, short(file(move.to))), named(taken, file(move.to))] : [taken, ...(move.captured === 'q' ? [] : sides.map((s) => named(taken, s)))];
    targets.push(...[...alone, `${taken}(${at(move.to)})`].map((t) => `x${t}`));
  } else targets.push(...[at(move.to, short(file(move.to))), at(move.to)].map((t) => (lang === 'en' ? `-${t}` : t)));
  const end = `${move.promotion ? `=${letterOf(move.promotion, lang)}` : ''}${mark}`;
  // As a book does: first say more of where it goes, then of what moves.
  const forms = movers.flatMap((m, i) => targets.map((t, j) => ({ text: `${m}${t}${end}`, cost: i * 1.1 + j }))).sort((a, b) => a.cost - b.cost);
  for (const { text } of forms) {
    const w = read(text, lang);
    const found = w ? matching(w, chess, lang, undefined, legal) : [];
    if (found.length === 1 && found[0].san === move.san) return text;
  }
  throw new Error(`no old notation for ${san} in ${fen}`);
}

const SPACE = '[^\\S\\n]';
/** "4. Castles KtxP", "(6) castles", "14. Castles Q side", "Castles (QR)". */
const CASTLES = `(?:(?<![\\p{L}\\d])Castles|(?<=\\d(?:\\)|\\.|\\.{3}|…)${SPACE}?)castles)(?:${SPACE}?(?:on(?:${SPACE}the)?${SPACE})?\\(?[KQ]\\.?${SPACE}?(?:R\\.?)?\\)?(?:['’]?s)?(?![\\p{L}\\d])(?:${SPACE}?-?side)?)?(?![\\p{L}\\d])(?:${SPACE}?(?:ch\\b\\.?|\\+))?`;
/** Finds the moves written in the old notation in a text: "3. C3AR", "P-K4", "T x C+", "PxP a. p.", and "Kt - B 3P - K 4", two cells of a table that lost what parted them. */
export const oldMoves = (lang: OldLang) => {
  const loose = PATTERN[lang].replace(/\(\?<\w+>/g, '(?:').replace(/\\s([*?])/g, `${SPACE}$1`).replace('[x×X]', `${SPACE}?[x×X]${SPACE}?`);
  if (lang === 'es') return new RegExp(`(?<![\\p{L}\\d(-])${loose.replaceAll(`[1-8]${FILE.es}`, `(?:${SPACE}?[-–—]${SPACE}?|${SPACE})?(?:[1-8]|${SPACE}?casilla)${SPACE}?${FILE.es}`)}(?![\\p{L}\\d])|(?<![\\p{L}\\d])Enroca(?![\\p{L}\\d])`, 'gu');
  const spaced = loose.replace('(?:-', `(?:${SPACE}?(?:[-–—~]|--)${SPACE}?`).replaceAll(FILE.en, `(?:(?:[KQ]${SPACE}?)?(?:R|N|K[tT]|B)|[KQ])`).replaceAll('[KQ]?[RNB]', `(?:[KQ]${SPACE}?)?(?:R|N|K[tT]|B)`).replaceAll('?P|', `?${SPACE}?P|`).replaceAll('[1-8]', `${SPACE}?(?:[1-8]|(?:${RANKS.join('|')})\\b|(?:${RANKS.join('|')})(?=[KQRBNPO]))`)
    // "B × PKt - Q 4": what is taken ends where the next move begins.
    .replace(/\|Q\)(?=\(\?:)/, `|Q)(?!${SPACE}?[-–—x×X])`).replaceAll('(?:\\(', `(?:${SPACE}?\\(`);
  const name = `(?:(?:[KQ]${SPACE}?)?(?:R|N|K[tT]|B)|[KQ])`;
  const first = `(?<![\\p{L}\\d(-]|[\\p{L}\\d]-)${name}${SPACE}?(?:[-–—~]|--)${SPACE}?${name}(?!${SPACE}?(?:[1-8](?!\\d)|(?:${RANKS.join('|')})\\b|[-–—x×X])|\\p{L})(?:${SPACE}?sq\\b\\.?)?(?:${SPACE}?(?:ch\\b\\.?|\\+))?`;
  return new RegExp(`(?<![\\p{L}\\d])${long(SPACE)}|(?<![\\p{L}\\d(-]|[\\p{L}\\d]-)${spaced}(?![a-z\\d])|(?<=(?:[1-8]|ch|[-–—] ?O|${RANKS.join('|')}|[x×X]${SPACE}?(?:(?:[KQ]${SPACE}?)?(?:(?:R|N|K[tT]|B)${SPACE}?)?P|R|N|K[tT]|B|Q)|\\((?:[KQ] ?)?[RNBKQt]* ?(?:[1-8]|${RANKS.join('|')})\\)))${spaced}(?![a-z\\d])|${first}|${CASTLES}`, 'gu');
};
