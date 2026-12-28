import { Chess } from 'chess.js';
import { fromDescriptive, oldMoves, sidesAfter, sidesAtStart, type OldLang, type Sides } from './descriptive.js';
import { tokenize } from './sanTokenizer.js';
import { recognizeGames } from '../recognition/recognizeGames.js';
import { englishMoves } from './englishMoves.js';

export interface Converted { start: number; end: number; printed: string; correct: string; /** The position it is played from; absent when the move is only talked of. */ fen?: string }
export interface Modernised {
  text: string;
  changes: Converted[];
  /** Old moves and squares that could not be told, as they are printed. */
  left: { start: number; end: number; printed: string }[];
  /** The games the book prints in the old notation, and the move each stops at when it cannot go on. */
  games: { start: number; /** Where its last move ends. */ end: number; fen: string; sans: string[]; failed?: { at: number; printed: string } }[];
}
export interface ModerniseOptions { /** The diagrams of the text, with their place in it. */ positions?: { at: number; fen: string; /** false: read from the picture and not checked; only a line that can be played from it tells. */ sure?: boolean }[]; /** Take a game of any length: the text is known to be one. In a book, a move or two only show how to write them. */ short?: boolean; /** The lines are lost, as in a scanned page that is one paragraph: every numbered move outside brackets can belong to a game. */ unbroken?: boolean }

const START = new Chess().fen();
const FIGURES: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
const figurine = (san: string) => san.replace(/^[KQRBN]/, (p) => FIGURES[p]).replace(/=([QRBN])/, (_, p) => `=${FIGURES[p]}`);
const plyOf = (fen: string) => { const p = fen.split(' '); return Number(p[5]) * 2 + (p[1] === 'b' ? 1 : 0); };
/** The same position, numbered as the text numbers it. */
const numbered = (fen: string, ply: number) => [...fen.split(' ').slice(0, 1), ply % 2 ? 'b' : 'w', ...fen.split(' ').slice(2, 5), Math.floor(ply / 2)].join(' ');

interface Item { start: number; end: number; text: string; old: boolean; /** Half-move printed before it. */ ply?: number }
/** Moves printed one after another. */
interface Run { items: Item[]; /** Nothing else on its lines. */ alone: boolean; /** Goes on from the run before, but for its number. */ joined: boolean; brackets: string; first: boolean }
interface Told { san: string; before: string; fen: string }

/** Letters between two moves of a game, at most. */
const FAR = 40000;
const GAP = /^[\s.,;:…]*$/;
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numberOf = (said: string) => {
  const [a, b] = said.toLowerCase().split(/[\s-]+/);
  return Number(said) || (TENS.includes(a) ? (TENS.indexOf(a) + 2) * 10 + (b ? WORDS.indexOf(b) + 1 : 0) : WORDS.indexOf(a) + 1);
};
const NUMBER = new RegExp(`(\\d{1,3}|\\b(?:(?:${TENS.join('|')})(?:[ -](?:${WORDS.slice(0, 9).join('|')}))?|${WORDS.join('|')})\\b)\\s*((?:\\.\\s?){3}|\\.?\\s*…\\s*\\.?|\\.+)?[\\s,;]*(?:((?:\\.\\s?){3,}|…)[\\s,;]*)?(?:[—–]\\s*)?$`, 'i');

function itemsOf(text: string, lang: OldLang): Item[] {
  const old = [...text.matchAll(oldMoves(lang))].map((m) => {
    const printed = m[0].trim();
    const start = m.index! + m[0].indexOf(printed);
    return { start, end: start + printed.length, text: printed, old: true };
    // Neither a rank of a FEN ("…/P6R/…") nor a move the book itself translates: "P3A [c6]", "T1A (Rc1)".
  }).filter((m) => !/^\d/.test(m.text) && text[m.start - 1] !== '/' && text[m.end] !== '/' && !/^\s*[[(]\s*(?:\d+\s*)?[.…]*\s*[♔-♟KQRBNTDAC]?[a-h]?[1-8]?x?[a-h][1-8][+#!?]*\s*[\])]/.test(text.slice(m.end, m.end + 30)));
  // In a table that lost its spaces: "P - K 3O - O".
  const castles = [...text.matchAll(/(?:(?<![\p{L}\d-]|- )|(?<=[KQRBNt] ?[1-8]| - O|two|three|four|five|six))(?:0|O)(?:-| - )[O0](?:(?:-| - )[O0])?(?![\p{Ll}\d-])\+?/gu)].map((m) => ({ start: m.index!, end: m.index! + m[0].length, text: m[0].replace(/0/g, 'O').replace(/ /g, ''), old: / /.test(m[0]) }));
  const taken = [...old, ...castles];
  const modern = tokenize(englishMoves(text)).filter((t) => t.type === 'move' && !taken.some((o) => t.charStart < o.end && t.charEnd > o.start))
    .map((t) => ({ start: t.charStart, end: t.charEnd, text: t.san!, old: false }));
  const items: Item[] = [...taken, ...modern].sort((a, b) => a.start - b.start);
  let end = 0;
  for (const item of items) {
    const m = NUMBER.exec(text.slice(Math.max(end, item.start - 24), item.start));
    if (m) item.ply = numberOf(m[1]) * 2 + (m[3] || /…|\.\s?\.\s?\./.test(m[2] ?? '') ? 1 : 0);
    end = item.end;
  }
  return items;
}

function runsOf(text: string, items: Item[]): Run[] {
  const runs: Run[] = [];
  // "26. K to R sq. 26. P to K Kt 3": where the number is printed again before Black's move, so it is after a remark.
  const again = items.map((item, i) => i > 0 && item.ply !== undefined && item.ply % 2 === 0 && items[i - 1].ply === item.ply);
  const beside = items.filter((item, i) => again[i] && /^[\s.,;]*\d+\s*\.?\s*(?:[—–]\s*)?$/.test(text.slice(items[i - 1].end, item.start)) && !text.slice(items[i - 1].end, item.start).includes('\n'));
  if (beside.length > 3) items.forEach((item, i) => { if (again[i] && items[i - 1].ply! % 2 === 0 && (beside.includes(item) || /^[\s\d.—–]*$/.test(text.slice(text.lastIndexOf('\n', item.start - 1) + 1, item.start)))) item.ply! += 1; });
  let end = 0;
  let ply: number | undefined;
  for (const item of items) {
    const between = text.slice(end, item.start);
    const last = runs[runs.length - 1];
    // "26. K to R sq. 26. P to K Kt 3": the number again before Black's move.
    if (ply !== undefined && ply % 2 === 0 && item.ply === ply && !/,\d+[.…]\s*$/.test(text.slice(Math.max(0, last.items[last.items.length - 1].start - 6), last.items[last.items.length - 1].start)) && /^[\s.,;]*\d+\s*\.?\s*$/.test(between)) item.ply = ply + 1;
    const bare = item.ply === undefined ? between : between.replace(NUMBER, '');
    const next = ply === undefined ? undefined : ply + 1;
    // A paragraph with nothing but moves goes on in the next one; the remarks do not.
    // A table of two columns leaves each move alone on its line: "1. P - K 4", and under it "P - K 4".
    const column = next !== undefined && next % 2 === 1 && item.ply === undefined && /^[ \t]*\n\s*$/.test(between) && /^[^\S\n]*(?:\n|$)/.test(text.slice(item.end)) && /^[\s\d.,…]*$/.test(text.slice(text.lastIndexOf('\n', last.items[last.items.length - 1].start - 1) + 1, last.items[last.items.length - 1].start));
    const goesOn = last && GAP.test(bare) && (column || !between.includes('\n')) && (item.ply === undefined || next === undefined || item.ply === next);
    if (goesOn) last.items.push(item);
    else runs.push({ items: [item], alone: false, joined: Boolean(last) && GAP.test(bare) && !between.includes('\n'), brackets: between.slice(between.lastIndexOf('\n') + 1).replace(/[^()]/g, ''), first: end === 0 || between.includes('\n') });
    ply = item.ply ?? (goesOn ? next : undefined);
    end = item.end;
  }
  for (const run of runs) {
    // "(a 9. A6C …), P5T; 10. A1A": the number of a move that has none comes from the next one that does.
    const known = run.items.findIndex((i) => i.ply !== undefined);
    if (known > 0 && run.items[known].ply! - known >= 2) run.items.slice(0, known).forEach((i, n) => { i.ply = run.items[known].ply! - known + n; });
    const from = text.lastIndexOf('\n', run.items[0].start - 1) + 1;
    const last = run.items[run.items.length - 1].end;
    const to = text.indexOf('\n', last);
    run.alone = run.items[0].ply !== undefined && (/^[\s\d.,…]*$/.test(text.slice(from, run.items[0].start)) || NUMBER.exec(text.slice(from, run.items[0].start))?.index === 0) && /^[\s.,;:!?*…]*$/.test(text.slice(last, to < 0 ? undefined : to));
  }
  return runs;
}

/** The furthest these moves can be played from a position; when one can be two pieces' move, what follows says which. */
function tell(items: Item[], fen: string, lang: OldLang, sides: Sides, memory?: Map<string, string[]>): { told: Told[]; open: Set<number>; /** What the readings of an open move have in common. */ same: Map<number, string> } {
  let best: Told[] = [];
  let ways: string[][] = [];
  let budget = 3000;
  const path: Told[] = [];
  const go = (at: number, own: Sides, here: string) => {
    if (path.length > best.length) { best = [...path]; ways = []; }
    if (path.length === best.length && path.length && ways.length < 12) ways.push(path.map((t) => t.san));
    if (at === items.length || budget-- <= 0) return;
    const key = `${here}|${items[at].text}|${[...own].join(';')}`;
    let sans = memory?.get(key);
    if (!sans) { sans = items[at].old || /^O-O/.test(items[at].text) ? fromDescriptive(items[at].text, here, lang, own) : [items[at].text]; memory?.set(key, sans); }
    // Of two pawns that can be taken, the one that has just moved is meant.
    const now = /([a-h][1-8])[^a-h]*$/.exec(path[path.length - 1]?.san ?? '')?.[1];
    for (const san of now && sans.length > 1 ? [...sans].sort((a, b) => Number(b.includes(`x${now}`)) - Number(a.includes(`x${now}`))) : sans) {
      const chess = new Chess(here);
      let move;
      try { move = chess.move(san); } catch { continue; }
      path.push({ san: move.san, before: here, fen: chess.fen() });
      go(at + 1, sidesAfter(own, move), chess.fen());
      path.pop();
      if (budget <= 0) return;
    }
  };
  go(0, sides, fen);
  const open = new Set(best.map((_, i) => i).filter((i) => ways.some((w) => w[i] !== best[i].san)));
  const bare = (san: string) => san.replace(/^([KQRBN])[a-h]?[1-8]?(x?[a-h][1-8])/, '$1$2');
  return { told: best, open, same: new Map([...open].filter((i) => ways.every((w) => bare(w[i]) === bare(best[i].san))).map((i) => [i, bare(best[i].san)])) };
}

/** The side a sentence speaks of just before a place in it. */
function sideAt(text: string, at: number): 'w' | 'b' | null {
  const sentence = text.slice(Math.max(0, at - 300), at).split(/(?<!\d\s?)[.!?]\s+(?=\p{Lu})|\n/u).pop()!;
  const all = [...sentence.matchAll(/\b(?:(blancas?|blancos?|white(?:'s|’s)?)|(negr[ao]s?|black(?:'s|’s)?))\b/gi)];
  return all.length ? (all[all.length - 1][1] ? 'w' : 'b') : null;
}

const SQUARE = {
  es: /(?<![\p{L}\d(./-])([1-8])(TD|CD|AD|AR|CR|TR|D|R)(?![\p{L}\d])(?!\s*[-=])/gu,
  en: /(?<![\p{L}\d(./-])(QR|QN|QKt|QB|KB|KN|KKt|KR|Q|K)([1-8])(?![\p{L}\d])/gu,
};
const FILE: Record<string, string> = { TD: 'a', CD: 'b', AD: 'c', D: 'd', R: 'e', AR: 'f', CR: 'g', TR: 'h', QR: 'a', QN: 'b', QKt: 'b', QB: 'c', Q: 'd', K: 'e', KB: 'f', KN: 'g', KKt: 'g', KR: 'h' };
const TO = { es: /^([PTCADR])([1-8])(TD|CD|AD|AR|CR|TR|D|R)(?![\p{L}\d])/u, en: /^(P|R|N|Kt|B|Q|K)\s?-\s?(QR|QN|QKt|QB|KB|KN|KKt|KR|Q|K)\s?([1-8])/u };
const PIECE: Record<OldLang, Record<string, string>> = { es: { P: '', T: '♖', C: '♘', A: '♗', D: '♕', R: '♔' }, en: { P: '', R: '♖', N: '♘', Kt: '♘', B: '♗', Q: '♕', K: '♔' } };
const squareOf = (rank: string, file: string, side: 'w' | 'b') => `${FILE[file]}${side === 'w' ? rank : 9 - Number(rank)}`;

/**
 * A text with its descriptive notation ("4. AxC", "P-K4", "la casilla 4R") written in the modern
 * one. Every move is played: the games from the start or from a diagram, the lines of the
 * remarks from the move of the game they start at. What cannot be played stays as printed.
 */
export function modernise(text: string, lang: OldLang, options: ModerniseOptions = {}): Modernised {
  // Some books never put a dot after the number.
  const dotted = (text.match(/\b\d{1,2}\. ?[KQRBNP]/g) ?? []).length > (text.match(/\b\d{1,2} [KQRBNP]/g) ?? []).length * 2;
  // Written with the same length, so that every move keeps its place.
  const clear = text.replace(/\((?:best|the best(?: move)?|good|better)[.!]*\)|\[(?:[A-Z]{1,2}|\d{1,3}|\*)\]/gi, (all) => ' '.repeat(all.length)).replace(/(?<=(?:[1-8lPBNRQ]|Kt|ch\.?|[!?+]|[O0]) ?)\((?:[a-z]\)|\d\)(?=[^\S\n]*(?:\n|$)))/g, '   ')
    .replace(/(?<=[-–—] ?(?:[KQ]?(?:R|Kt|N|B)|[KQ]))l(?![\p{L}\d])/gu, lang === 'en' ? '1' : 'l');
  const seen = options.unbroken ? clear.replace(/\((\d{1,2})\)(\s*,)?/g, (all, n: string, black?: string) => `,${n}${black ? '…' : '.'}`.padEnd(all.length))
    // "16. RxP" is White's; "16  BxP", whose dots were lost, is Black's.
    .replace(dotted ? /(?<=^|[^\d(—–-] |\n)(\d{1,2}) ( ?)(?=(?:[KQ]?(?:R|Kt|N|B)|[KQ]{1,2}|[KQ]?[RNB]?P)[-—–~x×X])/g : /(?!)/g, '$1…$2')
    // "R— B 2. K— B2": the number of the next move, not a rank.
    .replace(/([-–—~] ?(?:[KQ]?(?:R|Kt|N|B)|[KQ])) (?=\d{1,2}[.…] ?[KQRBNPC])/g, '$1;') : clear;
  const items = itemsOf(seen, lang);
  const changes: Converted[] = [];
  const left: Modernised['left'] = [];
  const games: Modernised['games'] = [];
  if (!items.some((i) => i.old)) return { text, changes, left, games };
  const runs = runsOf(seen, items);
  const done = new Map<Item, Told>();
  const positions = [...(options.positions ?? [])].sort((a, b) => a.at - b.at);

  // 1. The games: moves alone on their lines, each where the one before left it.
  interface Played { at: number; ply: number; before: string }
  const main: { start: number; moves: Played[]; end: string }[] = [];
  // In a remark of such a page, "(12) Q-R5" is White's move and "(12)  , Q-R5" is Black's.
  if (options.unbroken) for (const r of runs) r.alone = r.items[0].ply !== undefined && !/\(\s*\d+\s*\)?[\s.,…]*$/.test(text.slice(Math.max(0, r.items[0].start - 12), r.items[0].start));
  const lonely = runs.filter((r) => r.alone && r.items.some((i) => i.old || i.text.startsWith('O-O')));
  const used = new Set<Run>();
  const memory = new Map<string, string[]>();
  lonely.forEach((run, k) => {
    if (used.has(run)) return;
    const ply = run.items[0].ply!;
    const at = run.items[0].start;
    const diagram = positions.filter((p) => p.at < at && !text.slice(p.at, at).includes('\n\n')).pop();
    const from = [...(ply === 2 ? [START] : []), ...(diagram && at - diagram.at < 1500 ? [numbered(diagram.fen, ply)] : [])];
    if (!from.length) return;
    const later = lonely.slice(k + 1);
    /** The runs that follow each other by their numbers up to the next game; `chosen`: the one for a half-move, where several are printed. */
    const chained = (chosen: ReadonlyMap<number, Run>, later: Run[], run: Run) => {
      const chain = [run];
      const others: { ply: number; run: Run }[] = [];
      let next = ply + run.items.length;
      for (let i = 0; i < later.length; i++) {
        const last = chain[chain.length - 1].items;
        const p = later[i].items[0].ply!;
        if (p === 2 || later[i].items[0].start - last[last.length - 1].start > FAR) break;
        // "14. … A3R" just before "14. … A1A" is White's move, with the dots by mistake.
        const slip = p === next + 1 && next % 2 === 0 && later[i + 1]?.items[0].ply === p && !later.slice(i + 1, i + 12).some((r) => r.items[0].ply === next);
        // A move with another number, where the next one follows and its own is nowhere: "15. CxC" for 18.
        const misnumbered = !slip && p !== next && p % 2 === next % 2 && later[i + 1]?.items[0].ply === next + later[i].items.length && !later.slice(i + 1, i + 12).some((r) => r.items[0].ply === next);
        if (p !== next && !slip && !misnumbered) continue;
        const same = [i];
        for (let j = i + 1; !slip && !misnumbered && same.length < 7 && j < later.length && later[j].items[0].ply !== 2; j++) if (later[j].items[0].ply === next) same.push(j);
        // Moves discussed one by one come before the one that was played.
        let pick = 0;
        while (same[pick + 1] === same[pick] + 1) pick++;
        const wanted = same.findIndex((n) => later[n] === chosen.get(next));
        if (wanted >= 0) pick = wanted;
        others.push(...same.filter((_, n) => n !== pick).map((n) => ({ ply: next, run: later[n] })));
        i = same[pick];
        chain.push(later[i]);
        next += later[i].items.length;
      }
      return { chain, others };
    };
    const best = (chosen: ReadonlyMap<number, Run>, rest: Run[], first: Run) => {
      const { chain, others } = chained(chosen, rest, first);
      const all = chain.flatMap((r) => r.items);
      return from.map((fen) => ({ fen, chain, others, all, told: tell(all, fen, lang, sidesAtStart(fen), memory).told })).reduce((a, b) => (b.told.length > a.told.length ? b : a));
    };
    const search = (rest: Run[], first: Run) => {
      const chosen = new Map<number, Run>();
      let game = best(chosen, rest, first);
      // Where the game cannot go on, or ends too soon, another of the moves printed for the same number was the one played.
      for (let tries = 0, again = true; again && tries < 150; ) {
        again = false;
        const stop = ply + game.told.length;
        const others = game.others.filter((x) => x.ply <= stop).sort((a, b) => b.ply - a.ply);
        // Two at once too: "2. P4R" and "5. PxP", both of the remarks, hold each other up.
        const pairs = others.flatMap((o, i) => others.slice(i + 1).filter((x) => x.ply !== o.ply).map((x) => [o, x]));
        for (const swap of [...others.map((o) => [o]), ...pairs]) {
          if (tries++ > 150) break;
          const now = new Map([...chosen, ...swap.map((o) => [o.ply, o.run] as const)]);
          const other = best(now, rest, first);
          if (other.told.length <= game.told.length) continue;
          swap.forEach((o) => chosen.set(o.ply, o.run));
          game = other;
          again = true;
          break;
        }
      }
      return game;
    };
    let game = search(later, run);
    // "1. P4D", and in its remark "openings that begin with 1. P4R": the one that goes on is the game.
    const openings = ply === 2 && game.told.length < 6 ? later.slice(0, 24).filter((r) => r.items[0].ply === 2) : [];
    if (openings.length) {
      const last = openings[openings.length - 1];
      const own = search(later.filter((r) => !openings.includes(r)), run);
      if (own.told.length > search(later.slice(later.indexOf(last) + 1), last).told.length) {
        game = own;
        const end = own.all[own.told.length - 1].start;
        openings.filter((r) => r.items[0].start < end).forEach((r) => used.add(r));
      }
    }
    const { fen, told, chain, all } = game;
    // A move or two shown to teach the notation are no game.
    if (fen === START ? told.length < (options.short ? 1 : 6) : told.length < (diagram?.sure === false ? Math.min(3, all.length) : 1)) return;
    // In the modern notation the games are read as always.
    if (all.slice(0, told.length).filter((i) => i.old).length <= told.length / 2) return;
    told.forEach((t, i) => done.set(all[i], t));
    let n = 0;
    for (const r of chain) { if (n < told.length) used.add(r); n += r.items.length; }
    const failed = all[told.length];
    games.push({ start: at, end: all[told.length - 1].end, fen, sans: told.map((t) => t.san), ...(failed ? { failed: { at: failed.start, printed: failed.text } } : {}) });
    main.push({ start: at, moves: told.map((t, i) => ({ at: all[i].start, ply: plyOf(t.before), before: t.before })), end: told[told.length - 1].fen });
  });
  // Games already printed in the modern notation, for the old moves of their remarks.
  for (const g of recognizeGames(text)) {
    const nodes = g.tree.mainline.map((id) => g.tree.nodes.get(id)!).filter((n) => !n.invalid && n.charStart !== undefined);
    if (nodes.length < 4 || main.some((m) => g.charStart >= m.start && g.charStart <= m.moves[m.moves.length - 1].at)) continue;
    const before = (n: (typeof nodes)[number]) => (n.parentId ? g.tree.nodes.get(n.parentId)!.fen : g.tree.startFen);
    main.push({ start: g.charStart, moves: nodes.map((n) => ({ at: n.charStart!, ply: plyOf(before(n)), before: before(n) })), end: nodes[nodes.length - 1].fen });
  }
  main.sort((a, b) => a.start - b.start);

  // 2. The remarks.
  let line: Told[] = [];
  let outer: Told[][] = [];
  let intro: Told[] = [];
  let replies = false;
  for (const run of runs) {
    if (done.has(run.items[0])) { replies = false; const told = run.items.map((i) => done.get(i)).filter((t) => t !== undefined); line = told; intro = told; outer = []; continue; }
    const at = run.items[0].start;
    if (run.items.length === 1 && run.items[0].ply !== undefined && run.items[0].ply % 2 === 0) {
      const opens = text.lastIndexOf('\n', at - 1);
      const own = opens >= 0 && /^[\s\d.]*$/.test(text.slice(opens, at));
      // "Black may play—", and a numbered list: replies to choose from, not a line.
      replies = own && (replies || (/[—–:-]\s*$/.test(text.slice(Math.max(0, opens - 4), opens)) && sideAt(text, opens) === 'b'));
      if (replies) continue;
      // "… is for Black to reply 2. Kt-QB3".
      if (!own && /\b(?:Black|negras)\b[^.;:,()\n]{0,40}\b\d+\s*\.?\s*$/.test(text.slice(Math.max(0, at - 60), at))) run.items[0].ply += 1;
    } else replies = false;
    if (run.first) {
      const head = text.slice(text.lastIndexOf('\n', at - 1) + 1, at);
      const label = /^\s*\(?(\d|[a-zA-Z])\d?\)/.exec(head);
      if (!label) intro = line.length ? line : intro;
      line = label ? intro : [];
      outer = [];
    }
    for (const b of run.brackets) { if (b === '(') outer.push(line); else line = outer.pop() ?? line; }
    const game = main.filter((m) => m.start <= at).pop();
    const passed = game?.moves.filter((m) => m.at < at) ?? [];
    const here = game ? game.moves[passed.length]?.before ?? game.end : undefined;
    const diagram = positions.filter((p) => p.at < at && at - p.at < 3000).pop();
    const last = line[line.length - 1];
    const ply = run.items[0].ply;
    const from: string[] = [];
    if (ply !== undefined) {
      if (last && plyOf(last.fen) === ply) from.push(last.fen);
      for (const l of [line, ...[...outer].reverse(), intro]) from.push(...l.filter((t) => plyOf(t.before) === ply).map((t) => t.before), ...(l.length && plyOf(l[l.length - 1].fen) === ply ? [l[l.length - 1].fen] : []));
      from.push(...(game?.moves.filter((m) => m.ply === ply).map((m) => m.before) ?? []));
      if (game && plyOf(game.end) === ply) from.push(game.end);
      if (diagram && (!game || diagram.at > game.start)) from.push(numbered(diagram.fen, ply));
      if (ply === 2 && game) from.push(START);
    } else if (last && run.brackets.endsWith(')')) from.push(last.fen);
    const unsure = diagram?.sure === false && ply !== undefined ? numbered(diagram.fen, ply) : null;
    const tries = [...new Set(from)].map((fen) => ({ fen, ...tell(run.items, fen, lang, sidesAtStart(fen)) })).filter((t) => t.fen !== unsure || (t.told.length > 2 && t.told.length === run.items.length));
    let best = tries.reduce<(typeof tries)[number] | null>((b, t) => (t.told.length > (b?.told.length ?? 0) ? t : b), null);
    const attempt = (fen: string | undefined, all = false) => {
      if (!fen) return;
      const t = { fen, ...tell(run.items, fen, lang, sidesAtStart(fen)) };
      if (t.told.length > (best?.told.length ?? 0) && (!all || t.told.length === run.items.length)) best = t;
    };
    let threat = false;
    const whole = () => (best?.told.length ?? 0) === run.items.length;
    if (!whole() && ply !== undefined) {
      // A wrong number in the middle of a line.
      if (run.joined && last && (plyOf(last.fen) - ply) % 2 === 0) attempt(last.fen, true);
      // "… and threatens 23. BxP+, KxB": the other side's move is passed over.
      if (!whole()) {
        const pass = [last?.fen, ...(game?.moves.filter((m) => m.ply === ply - 1).map((m) => m.before) ?? []), ...(game && plyOf(game.end) === ply - 1 ? [game.end] : [])].filter((f): f is string => Boolean(f) && plyOf(f!) === ply - 1);
        for (const f of pass) attempt(numbered(f, ply).replace(/ [a-h][36] (\d+ \d+)$/, ' - $1'), true);
        threat = whole();
      }
    }
    const found = best as (typeof tries)[number] | null;
    if (found && (found.told.length > 1 || run.items.length === 1 || !run.items[1].old)) {
      found.told.forEach((t, i) => {
        // Two pieces can go there and nothing tells which: the book leaves it open, and so does this.
        if (found.open.has(i)) { const same = found.same.get(i); if (same) done.set(run.items[i], { san: same, before: '', fen: '' }); } else done.set(run.items[i], t);
      });
      const first = plyOf(found.told[0].before);
      if (threat) run.items.forEach((i) => { const t = done.get(i); if (t) done.set(i, { ...t, before: '' }); });
      line = [...line.filter((t) => plyOf(t.before) < first), ...found.told];
      continue;
    }
    // A move only talked of ("threatens Q-R7"): one of either side, from what is on the board.
    for (const item of run.items) {
      // "… (threatens 13. QxP)" passes a turn.
      // Of a line that cannot be followed nothing is written: half of it would no longer go on from what comes before.
      if (!item.old || (run.items.length > 1 && (ply !== undefined || run.items.some((i) => i.ply !== undefined)))) continue;
      const base = last?.fen ?? here ?? diagram?.fen;
      if (!base) continue;
      const dots = /(?:…|\.\s?\.\s?\.)[\s,]*$/.test(text.slice(Math.max(0, item.start - 6), item.start));
      const said = ply !== undefined ? (ply % 2 ? 'b' : 'w') : dots ? 'b' : sideAt(text, item.start);
      const byside = (side: 'w' | 'b') => {
        const fen = numbered(base, Math.floor(plyOf(base) / 2) * 2 + (side === 'b' ? 1 : 0)).replace(/ (?:[a-h][36]) (\d+ \d+)$/, ' - $1');
        try { return fromDescriptive(item.text, fen, lang).map((san) => ({ san, fen, side })); } catch { return []; }
      };
      // Nobody named: a remark speaks of the side that has just moved.
      const turn = base.split(' ')[1] as 'w' | 'b';
      const moved = turn === 'w' ? 'b' : 'w';
      const own = byside(said ?? moved);
      const found = said || own.length ? own : byside(turn);
      const to = TO[lang].exec(item.text);
      if (found.length === 1) done.set(item, { san: found[0].san, before: '', fen: '' });
      else if (to && said && !found.length) {
        const [, piece, a, b] = to;
        done.set(item, { san: `${PIECE[lang][piece]}${lang === 'es' ? squareOf(a, b, said) : squareOf(b, a, said)}${/\+/.test(item.text) ? '+' : ''}`, before: '', fen: '' });
      }
    }
  }

  for (const item of items) {
    if (!item.old) continue;
    const told = done.get(item);
    if (!told) { left.push({ start: item.start, end: item.end, printed: item.text }); continue; }
    // A move only talked of was tried out of turn: the check it would give there is not in the book.
    const san = told.before || /[+#]|mate|jaque|ch/.test(item.text) ? told.san : told.san.replace(/[+#]$/, '');
    const marks = /[!?]+\s*$/.exec(item.text)?.[0].trim() ?? '';
    const glued = /[\p{L}\d]/u.test(text[item.start - 1] ?? '') ? ' ' : '';
    changes.push({ start: item.start, end: item.end, printed: text.slice(item.start, item.end), correct: glued + figurine(san) + marks, ...(told.before ? { fen: told.before } : {}) });
  }

  // 3. The squares, seen from the side the sentence speaks of, or from the side that has just moved.
  const begins = Math.min(...main.filter((m) => games.some((g) => g.start === m.start)).map((m) => m.start), ...(changes.length ? positions.map((p) => p.at) : []));
  for (const m of text.matchAll(SQUARE[lang])) {
    const start = m.index!;
    if (start < begins || items.some((i) => start < i.end && start + m[0].length > i.start)) continue;
    const game = main.filter((g) => g.start <= start).pop();
    const mover = game?.moves.filter((x) => x.at < start).pop()?.ply;
    const side = sideAt(text, start) ?? (mover === undefined ? null : mover % 2 ? 'b' : 'w');
    if (!side) { left.push({ start, end: start + m[0].length, printed: m[0] }); continue; }
    changes.push({ start, end: start + m[0].length, printed: m[0], correct: lang === 'es' ? squareOf(m[1], m[2], side) : squareOf(m[2], m[1], side) });
  }
  changes.sort((a, b) => a.start - b.start);
  let out = '';
  let at = 0;
  for (const c of changes) { out += text.slice(at, c.start) + c.correct; at = c.end; }
  return { text: out + text.slice(at), changes, left, games };
}
