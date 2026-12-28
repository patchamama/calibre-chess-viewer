import { pieceUrl } from '../chess/Board'
import { miniSvg, type Mini } from '../chess/mini'
import { t } from '../i18n'
import { Pairs } from './DiagramOptions'

const SAMPLE = { fen: 'r1bqkb1r/pp3ppp/2n1pn2/3p4/3P4/2N2N2/PP2PPPP/R1BQKB1R b KQkq - 1 6', from: 'g1', to: 'f3' }

/** How the small boards over the moves are, with one to see it. */
export function MiniOptions({ mini, onChange }: { mini: Mini; onChange: (m: Mini) => void }) {
  const check = (key: 'on' | 'last' | 'led' | 'captured' | 'names', label: string) => <label><input type="checkbox" checked={mini[key]} onChange={(e) => onChange({ ...mini, [key]: e.target.checked })} /> {label}</label>
  const colour = (key: 'lastColour' | 'ledColour', label: string) => <input type="color" aria-label={`${t.colours}: ${label}`} title={`${t.colours}: ${label}`} value={mini[key]} onChange={(e) => onChange({ ...mini, [key]: e.target.value })} />
  return (
    <section>
      <h3>{t.mini}</h3>
      {check('on', t.miniOn)}
      <div className="minis">
        <fieldset disabled={!mini.on}>
          <Pairs light={mini.light} dark={mini.dark} onChange={(c) => onChange({ ...mini, ...c })} />
          <div className="with">{check('last', t.miniLast)}{colour('lastColour', t.miniLast)}</div>
          <div className="with">{check('led', t.miniLed)}{colour('ledColour', t.miniLed)}</div>
          {check('captured', t.miniCaptured)}
          {check('names', t.miniNames)}
          <label>{t.miniSize} <input type="range" min={120} max={400} step={20} value={mini.size} onChange={(e) => onChange({ ...mini, size: Number(e.target.value) })} /></label>
        </fieldset>
        <div className="seen" aria-hidden="true" dangerouslySetInnerHTML={{ __html: miniSvg(SAMPLE, { ...mini, size: 150 }, pieceUrl) }} />
      </div>
    </section>
  )
}
