export type Lang = 'es' | 'en' | 'de';

const WORDS: Record<Lang, Record<string, string>> = {
  es: {
    K: 'rey', Q: 'dama', R: 'torre', B: 'alfil', N: 'caballo', P: 'peón',
    takes: 'por', check: 'jaque', mate: 'jaque mate', short: 'enroque corto', long: 'enroque largo',
    promote: 'y corona', from: 'de', to: 'a', white: 'Blancas', black: 'Negras',
  },
  en: {
    K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn',
    takes: 'takes', check: 'check', mate: 'checkmate', short: 'castles kingside', long: 'castles queenside',
    promote: 'promoting to', from: 'from', to: 'to', white: 'White', black: 'Black',
  },
  de: {
    K: 'König', Q: 'Dame', R: 'Turm', B: 'Läufer', N: 'Springer', P: 'Bauer',
    takes: 'schlägt', check: 'Schach', mate: 'Schachmatt', short: 'kurze Rochade', long: 'lange Rochade',
    promote: 'und wandelt um in', from: 'von', to: 'nach', white: 'Weiß', black: 'Schwarz',
  },
};

// A lone "b" is read "be grande" by Spanish voices: files are spoken by the
// name of the letter, never as a bare character.
const LETTER_ES: Record<string, string> = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache' };
const sayLetter = (ch: string, lang: Lang) => (lang === 'es' ? LETTER_ES[ch] ?? ch : ch);
const sayFile = (s: string, lang: Lang) => sayLetter(s.replace(/[1-8]/g, '').trim(), lang);
export const saySquare = (s: string, lang: Lang) => `${sayLetter(s[0], lang)} ${s[1]}`;
const sayHint = (h: string, lang: Lang) => (h.length === 2 ? saySquare(h, lang) : /[a-h]/.test(h) ? sayLetter(h, lang) : h);

/** A SAN move as a narrator would say it ("Bxb5+" → "alfil por be 5, jaque"). */
export function sanToSpeech(san: string, lang: Lang): string {
  const w = WORDS[lang];
  const core = san.replace(/[!?]+$/g, '');
  const suffix = core.endsWith('#') ? `, ${w.mate}` : core.endsWith('+') ? `, ${w.check}` : '';
  const body = core.replace(/[+#]+$/, '');
  if (body === 'O-O-O') return w.long + suffix;
  if (body === 'O-O') return w.short + suffix;
  const m = /^([KQRBN])?([a-h]?[1-8]?)(x)?([a-h][1-8])(?:=([QRBN]))?$/.exec(body);
  if (!m) return san;
  const [, piece, hint, capture, dest, promo] = m;
  let out: string;
  if (!piece) {
    out = capture
      ? `${w.P} ${sayFile(hint, lang)} ${w.takes} ${saySquare(dest, lang)}`
      : `${w.P} ${w.to} ${saySquare(dest, lang)}`;
    if (lang === 'en' && capture) out = `${sayFile(hint, lang)} ${w.takes} ${saySquare(dest, lang)}`;
  } else {
    const who = hint ? `${w[piece]} ${w.from} ${sayHint(hint, lang)}` : w[piece];
    out = capture
      ? `${who} ${w.takes} ${saySquare(dest, lang)}`
      : hint ? `${who} ${w.to} ${saySquare(dest, lang)}` : `${who} ${saySquare(dest, lang)}`;
  }
  if (promo) out += ` ${w.promote} ${w[promo]}`;
  return out + suffix;
}

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Which language a commentary is written in (Spanish unless clearly English). */
export function detectLang(text: string): Lang {
  const words = strip(text).split(/[^a-z]+/);
  const count = (list: string[]) => words.filter((w) => list.includes(w)).length;
  const es = count(['el', 'la', 'los', 'las', 'de', 'que', 'es', 'con', 'por', 'una', 'un', 'en', 'y', 'su']);
  const en = count(['the', 'of', 'and', 'is', 'with', 'to', 'on', 'his', 'that', 'it']);
  const de = count(['der', 'die', 'das', 'und', 'ist', 'mit', 'auf', 'den', 'nicht', 'ein', 'eine', 'zu', 'von']);
  return de > es && de > en ? 'de' : en > es ? 'en' : 'es';
}
