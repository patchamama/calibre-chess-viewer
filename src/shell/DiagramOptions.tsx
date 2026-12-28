import type { DiagramStyle } from '../chess/protocol'
import { t } from '../i18n'
import type { Diagrams } from './useDiagrams'

/** Light and dark squares that go well together. */
const PAIRS = [['#f0d9b5', '#b58863'], ['#eeeed2', '#769656'], ['#dee3e6', '#8ca2ad'], ['#ffffff', '#c4c4c4'], ['#f3e4cf', '#a5503b']]

interface PairsProps { light: string; dark: string; off?: boolean; onChange: (c: { light?: string; dark?: string }) => void }
/** The colours of the squares: pairs that go together, or any two. */
export function Pairs({ light, dark, off = false, onChange }: PairsProps) {
  return (
    <div className="pairs" role="group" aria-label={t.colours}>
      {PAIRS.map(([l, d], i) => <button key={d} type="button" aria-label={`${t.colours} ${i + 1}`} aria-pressed={!off && light === l && dark === d} style={{ background: `linear-gradient(135deg, ${l} 50%, ${d} 50%)` }} onClick={() => onChange({ light: l, dark: d })} />)}
      <input type="color" aria-label={t.light} title={t.light} value={light} onChange={(e) => onChange({ light: e.target.value })} />
      <input type="color" aria-label={t.dark} title={t.dark} value={dark} onChange={(e) => onChange({ dark: e.target.value })} />
    </div>
  )
}

export function DiagramOptions({ style, count, ahead, onChange }: Diagrams) {
  const check = (key: 'redraw' | 'caption' | 'bar' | 'ahead', label: string) => (
    <label><input type="checkbox" checked={style[key]} onChange={(e) => onChange({ [key]: e.target.checked } as Partial<DiagramStyle>)} /> {label}</label>
  )
  return (
    <div className="redraw">
      {check('redraw', t.redraw)}
      <fieldset disabled={!style.redraw}>
        <div className="colours">
          <label>{t.diagramKind} <select value={style.print ? 'print' : style.own ? 'own' : 'skin'} onChange={(e) => onChange({ print: e.target.value === 'print', own: e.target.value === 'own' })}>
            <option value="skin">{t.skinColours}</option>
            <option value="own">{t.ownColours}</option>
            <option value="print">{t.inkLook}</option>
          </select></label>
          <Pairs light={style.light} dark={style.dark} off={!style.own || style.print} onChange={(c) => onChange({ ...c, own: true, print: false })} />
        </div>
        {check('caption', t.caption)}
        {check('bar', t.evalBar)}
      </fieldset>
      {check('ahead', t.ahead)}
      {ahead && <p role="status">{ahead.part < 1 ? t.aheadReading(Math.floor(ahead.part * 100), ahead.boards) : ahead.ended ? t.aheadDone(ahead.boards) : t.aheadJudging(ahead.judged, ahead.boards)}</p>}
      {style.redraw && count && <p role="status">{t.redrawn(count.done)}{count.left > 0 && ` ${t.leftAsPrinted(count.left)}`}</p>}
    </div>
  )
}
