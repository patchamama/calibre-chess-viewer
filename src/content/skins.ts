import { fontOf, type Custom, type Mode, type Skin } from '../chess/looks'

/** The looks of the text of the book, by day and by night. The classic one only has colours: its letter is that of calibre. */
export interface TextSkin { paper: string; ink: string; css: string }
const plain = 'body :not(a):not(a *):not(img){color:inherit!important;background-color:transparent!important}'
const skin = (paper: string, ink: string, link: string, font: string, rest = ''): TextSkin => ({ paper, ink, css: `html,body{background:${paper}!important;color:${ink}!important}${plain}${font && `body,body p,body div,body li,body h1,body h2,body h3,body h4,body td{font-family:${font}!important}`}a:not(.cv-move):not(.cv-diagram){color:${link}!important}${rest}` })
const wavy = (colour: string) => `h1,h2,h3{text-decoration:underline wavy ${colour} 1px;text-underline-offset:.25em}`
const bar = (colour: string) => `h1,h2,h3{background:${colour}!important;color:#fff!important;padding:.15em .4em;font-size:1.1em}h1 *,h2 *,h3 *{color:#fff!important}`

const TEXT_SKINS: Record<Exclude<Skin, 'custom'>, Record<Mode, TextSkin>> = {
  classic: { light: skin('#fafcfa', '#16231e', '#1f5f8b', ''), dark: skin('#14201b', '#dbe5df', '#8fc7e8', '') },
  sketch: { light: skin('#fbf8ef', '#2b2b2b', '#2456a6', fontOf('sketch'), wavy('#b8b2a0')), dark: skin('#25312d', '#edf0e8', '#9fd0f0', fontOf('sketch'), wavy('#7f8f86')) },
  win95: { light: skin('#ffffff', '#000000', '#0000ff', fontOf('win95'), bar('#000080')), dark: skin('#000000', '#e6e6e6', '#66ccff', fontOf('win95'), bar('#000080')) },
  lichess: { light: skin('#ffffff', '#4d4d4d', '#1b78d0', fontOf('lichess'), 'h1,h2,h3{font-weight:300}'), dark: skin('#161512', '#c8c4bd', '#3692e7', fontOf('lichess'), 'h1,h2,h3{font-weight:300;color:#fff!important}') },
  chesscom: { light: skin('#ffffff', '#312e2b', '#4d7a26', fontOf('chesscom'), 'h1,h2,h3{font-weight:800}'), dark: skin('#302e2b', '#e7e6e5', '#a3d160', fontOf('chesscom'), 'h1,h2,h3{font-weight:800;color:#fff!important}') },
}
export function textSkin(s: Skin, mode: Mode, custom: Custom): TextSkin {
  if (s !== 'custom') return TEXT_SKINS[s][mode]
  const { page, ink, accent } = custom[mode]
  return skin(page, ink, accent, fontOf(custom.font), `h1,h2,h3{color:${accent}!important}`)
}
