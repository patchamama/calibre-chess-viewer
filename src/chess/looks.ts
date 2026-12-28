/** The looks of the page, by day and by night, and how a diagram is drawn in each. */
export const SKINS = ['classic', 'sketch', 'win95', 'lichess', 'chesscom'] as const
export type Skin = (typeof SKINS)[number]
export type Mode = 'light' | 'dark'

export interface DiagramLook {
  light: string
  dark: string
  /** Lines of a pencil on the dark squares. */
  hatch: string | null
  frame: 'line' | 'pencil' | 'sunken' | 'round'
  /** Names of the rows and columns, inside the squares. */
  names: boolean
  /** Letter of the words under it; '' for that of the text. */
  font: string
  /** Colours of a page that is not the reader's, such as that of a file. */
  paper: string | null
  ink: string | null
}

const FONTS: Record<Skin, string> = {
  classic: '',
  sketch: `'Bradley Hand','Segoe Print','Chalkboard SE','Comic Neue','Comic Sans MS',cursive`,
  win95: `'MS Sans Serif','Microsoft Sans Serif',Tahoma,Geneva,Verdana,sans-serif`,
  lichess: `'Noto Sans','Segoe UI',Helvetica,Arial,sans-serif`,
  chesscom: `'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif`,
}
export const fontOf = (skin: Skin) => FONTS[skin]
const FRAMES: Record<Skin, DiagramLook['frame']> = { classic: 'line', sketch: 'pencil', win95: 'sunken', lichess: 'round', chesscom: 'round' }
const SQUARES: Record<Skin, Record<Mode, [string, string, string?]>> = {
  classic: { light: ['#e6ede4', '#6f9583'], dark: ['#e6ede4', '#6f9583'] },
  sketch: { light: ['#fffdf6', '#e7e1cf', '#8d8672'], dark: ['#d3d9cf', '#9aa79f', '#5d6b64'] },
  win95: { light: ['#dfdfdf', '#008080'], dark: ['#c0c0c0', '#006868'] },
  lichess: { light: ['#f0d9b5', '#b58863'], dark: ['#f0d9b5', '#b58863'] },
  chesscom: { light: ['#ebecd0', '#739552'], dark: ['#ebecd0', '#739552'] },
}

/** The look of the diagrams of a skin; `own` are squares that the reader chose instead of those of the skin. */
export function lookOf(skin: Skin, mode: Mode, own: { light: string; dark: string } | null, names: boolean): DiagramLook {
  const [light, dark, hatch] = SQUARES[skin][mode]
  return { light: own?.light ?? light, dark: own?.dark ?? dark, hatch: own ? null : (hatch ?? null), frame: FRAMES[skin], names, font: FONTS[skin], paper: null, ink: null }
}
