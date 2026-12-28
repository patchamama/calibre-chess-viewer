/** How moves are written: the letters of the pieces, in the order of KQRBN. `asis` leaves them as each place has them. */
export const LETTERS = {
  symbols: ['♔', '♕', '♖', '♗', '♘'], en: ['K', 'Q', 'R', 'B', 'N'], es: ['R', 'D', 'T', 'A', 'C'], de: ['K', 'D', 'T', 'L', 'S'], fr: ['R', 'D', 'T', 'F', 'C'],
  it: ['R', 'D', 'T', 'A', 'C'], pt: ['R', 'D', 'T', 'B', 'C'], nl: ['K', 'D', 'T', 'L', 'P'], ru: ['Кр', 'Ф', 'Л', 'С', 'К'],
} as const
export type Letters = 'asis' | keyof typeof LETTERS
export const LETTER_NAMES: Record<keyof typeof LETTERS, string> = { symbols: '', en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', ru: 'Русский' }
export const LINES = ['italic', 'asis'] as const
export type LineStyle = (typeof LINES)[number]
export const MAINS = ['asis', 'bold', 'boldmark', 'mark', 'plain'] as const
export type MainStyle = (typeof MAINS)[number]

/** A book in the old notation ("P-K4"): as it is printed, or with the modern moves in their place. */
export const OLD_STYLES = ['printed', 'modern'] as const
export type OldStyle = (typeof OLD_STYLES)[number]

const letter = (piece: string, to: Exclude<Letters, 'asis'>) => LETTERS[to]['KQRBN'.indexOf(piece)]

/** A text whose moves are in English letters, with those of `to`. */
export const spell = (text: string, to: Letters): string => (to === 'asis' ? text : text.replace(/[KQRBN](?=[a-h]?[1-8]?x?[a-h][1-8])|(?<==)[QRBN]/g, (p) => letter(p, to)))

/** The words of the book for the move `san`, with other letters. What is not recognised as a piece stays as it was. */
export function respell(printed: string, san: string, to: Letters): string {
  if (to === 'asis') return printed
  const became = /=([QRBN])/.exec(san)?.[1]
  let out = printed
  if (became) out = out.replace(/(?<=[18]\s*[=(/]?\s*)(?:[\u2654-\u265f]\ufe0f?|\p{Lu}р?)/u, letter(became, to))
  if (/^[KQRBN]/.test(san)) out = out.replace(/[\u2654-\u265f]\ufe0f?|\p{Lu}р?(?=\s*(?:[a-h1-8x:×]|$))/u, letter(san[0], to))
  return out
}

/** The style of the moves in the text of the book. */
export function notationCss(lines: LineStyle, main: MainStyle, marks = true): string {
  const mains = 'a.cv-move[data-cv]:not(.cv-line)'
  const weight = { asis: '', bold: '700', boldmark: '700', mark: '', plain: '400' }[main]
  return `${marks ? '' : 'a.cv-move{box-shadow:none!important;border-bottom:0!important}'}${lines === 'italic' ? 'a.cv-move.cv-line,a.cv-move.cv-line *{font-style:italic!important;font-weight:400!important}' : ''}${weight && `${mains},${mains} *{font-weight:${weight}!important}`}${/mark$/.test(main) ? `${mains}:not(.cv-now){background:color-mix(in srgb,#f6c945 32%,transparent)!important}` : ''}`
}
