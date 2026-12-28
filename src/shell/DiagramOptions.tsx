import type { DiagramStyle } from '../chess/protocol'
import { t } from '../i18n'
import type { Diagrams } from './useDiagrams'

/** Light and dark squares that go well together. */
const PAIRS = [['#f0d9b5', '#b58863'], ['#eeeed2', '#769656'], ['#dee3e6', '#8ca2ad'], ['#ffffff', '#c4c4c4'], ['#f3e4cf', '#a5503b']]

export function DiagramOptions({ style, count, onChange }: Diagrams) {
  const check = (key: 'redraw' | 'caption' | 'bar', label: string) => (
    <label><input type="checkbox" checked={style[key]} onChange={(e) => onChange({ [key]: e.target.checked } as Partial<DiagramStyle>)} /> {label}</label>
  )
  return (
    <details className="redraw">
      <summary>{t.diagrams}</summary>
      {check('redraw', t.redraw)}
      <fieldset disabled={!style.redraw}>
        <div className="pairs" role="group" aria-label={t.colours}>
          {PAIRS.map(([light, dark], i) => <button key={dark} type="button" aria-label={`${t.colours} ${i + 1}`} aria-pressed={style.light === light && style.dark === dark} style={{ background: `linear-gradient(135deg, ${light} 50%, ${dark} 50%)` }} onClick={() => onChange({ light, dark })} />)}
          <input type="color" aria-label={t.light} title={t.light} value={style.light} onChange={(e) => onChange({ light: e.target.value })} />
          <input type="color" aria-label={t.dark} title={t.dark} value={style.dark} onChange={(e) => onChange({ dark: e.target.value })} />
        </div>
        {check('caption', t.caption)}
        {check('bar', t.evalBar)}
      </fieldset>
      {style.redraw && count && <p role="status">{t.redrawn(count.done)}{count.left > 0 && ` ${t.leftAsPrinted(count.left)}`}</p>}
      <p>{t.keys}</p>
    </details>
  )
}
