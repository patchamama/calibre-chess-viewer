/** The looks of the page, by day and by night, and how a diagram is drawn in each. */
export const SKINS = ['classic', 'sketch', 'win95', 'lichess', 'chesscom', 'custom'] as const
export type Skin = (typeof SKINS)[number]
export type Mode = 'light' | 'dark'

/** The look that the reader makes: colours of the page by day and by night, squares and letter. Light blue at first. */
export interface Palette { page: string; ink: string; accent: string }
export interface Custom { light: Palette; dark: Palette; squares: { light: string; dark: string }; font: Skin }
export const FIRST_CUSTOM: Custom = { light: { page: '#f3f9fd', ink: '#15303f', accent: '#2878a8' }, dark: { page: '#12202b', ink: '#dae8f1', accent: '#7cc0ea' }, squares: { light: '#e3eef6', dark: '#8db7d4' }, font: 'classic' }
const COLOUR = /^#[0-9a-f]{6}$/i
export function customFrom(said: unknown): Custom {
  const from = <T extends object>(first: T, given: unknown): T => Object.fromEntries(Object.entries(first).map(([k, v]) => { const g = (given as Record<string, unknown> | undefined)?.[k]; return [k, typeof v === 'object' ? from(v as object, g) : k === 'font' ? (SKINS.includes(g as Skin) && g !== 'custom' ? g : v) : COLOUR.test(String(g)) ? g : v] })) as T
  return from(FIRST_CUSTOM, said)
}

export interface DiagramLook {
  light: string
  dark: string
  /** Lines of a pencil on the dark squares. */
  hatch: string | null
  /** Those lines are straight, as in print. */
  ruled?: boolean
  frame: 'line' | 'pencil' | 'sunken' | 'round' | 'print'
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
  custom: '',
}
export const fontOf = (skin: Skin) => FONTS[skin]
const FRAMES: Record<Skin, DiagramLook['frame']> = { classic: 'line', sketch: 'pencil', win95: 'sunken', lichess: 'round', chesscom: 'round', custom: 'round' }
const SQUARES: Record<Skin, Record<Mode, [string, string, string?]>> = {
  classic: { light: ['#e6ede4', '#6f9583'], dark: ['#e6ede4', '#6f9583'] },
  sketch: { light: ['#fffdf6', '#e7e1cf', '#8d8672'], dark: ['#d3d9cf', '#9aa79f', '#5d6b64'] },
  win95: { light: ['#dfdfdf', '#008080'], dark: ['#c0c0c0', '#006868'] },
  lichess: { light: ['#f0d9b5', '#b58863'], dark: ['#f0d9b5', '#b58863'] },
  chesscom: { light: ['#ebecd0', '#739552'], dark: ['#ebecd0', '#739552'] },
  custom: { light: ['', ''], dark: ['', ''] },
}

/** The look of the diagrams of a skin; `own` are squares that the reader chose instead of those of the skin. */
export function lookOf(skin: Skin, mode: Mode, own: { light: string; dark: string } | null, names: boolean, custom: Custom = FIRST_CUSTOM): DiagramLook {
  const [light, dark, hatch] = skin === 'custom' ? [custom.squares.light, custom.squares.dark] : SQUARES[skin][mode]
  return { light: own?.light ?? light, dark: own?.dark ?? dark, hatch: own ? null : (hatch ?? null), frame: FRAMES[skin], names, font: FONTS[skin === 'custom' ? custom.font : skin], paper: null, ink: null }
}
/** The diagrams of old printed books, the same in every look and by day and by night. */
export const printLook = (names: boolean): DiagramLook => ({ light: '#ffffff', dark: '#ffffff', hatch: '#1a1a1a', ruled: true, frame: 'print', names, font: `Georgia,'Times New Roman',serif`, paper: null, ink: null })
