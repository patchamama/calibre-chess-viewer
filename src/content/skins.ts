/** The looks of the text of the book. The classic one is that of calibre, untouched. */
export interface TextSkin { paper: string; ink: string; css: string }
const plain = 'body :not(a):not(a *):not(img){color:inherit!important;background-color:transparent!important}'
const skin = (paper: string, ink: string, link: string, font: string, rest = '') => ({ paper, ink, css: `html,body{background:${paper}!important;color:${ink}!important}${plain}body,body p,body div,body li,body h1,body h2,body h3,body h4,body td{font-family:${font}!important}a:not(.cv-move):not(.cv-diagram){color:${link}!important}${rest}` })

export const TEXT_SKINS: Record<string, TextSkin> = {
  sketch: skin('#fbf8ef', '#2b2b2b', '#2456a6', `'Bradley Hand','Segoe Print','Chalkboard SE','Comic Neue','Comic Sans MS',cursive`, 'h1,h2,h3{text-decoration:underline wavy #b8b2a0 1px;text-underline-offset:.25em}'),
  win95: skin('#ffffff', '#000000', '#0000ff', `'MS Sans Serif','Microsoft Sans Serif',Tahoma,Geneva,Verdana,sans-serif`, 'h1,h2,h3{background:#000080!important;color:#fff!important;padding:.15em .4em;font-size:1.1em}hr{border:0;border-top:2px groove #fff}'),
  lichess: skin('#161512', '#c8c4bd', '#3692e7', `'Noto Sans','Segoe UI',Helvetica,Arial,sans-serif`, 'h1,h2,h3{font-weight:300;color:#fff!important}'),
  chesscom: skin('#302e2b', '#e7e6e5', '#a3d160', `'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif`, 'h1,h2,h3{font-weight:800;color:#fff!important}'),
}
