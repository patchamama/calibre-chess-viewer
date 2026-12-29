import { t } from '../i18n'
import { VERSION } from '../version'
import { held } from './held'

/** The line between the text and the board. It is dragged, or moved with the arrow keys. */
export function Divider({ split, first, stacked, onChange }: { split: number; first: number; /** The board is under the text. */ stacked: boolean; onChange: (split: number) => void }) {
  const set = (value: number) => onChange(Math.min(stacked ? 0.8 : 0.75, Math.max(stacked ? 0.35 : 0.2, value)))
  return (
    <div className="divider" role="separator" tabIndex={0} aria-label={t.divider} title={t.divider} aria-valuenow={Math.round(split * 100)} aria-valuemin={stacked ? 35 : 20} aria-valuemax={stacked ? 80 : 75}
      // The capture keeps the pointer while it is dragged.
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held(true) }}
      onPointerUp={() => held(false)} onPointerCancel={() => held(false)}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const box = e.currentTarget.parentElement!.getBoundingClientRect()
        set(stacked ? 1 - (e.clientY - box.top) / box.height : 1 - (e.clientX - box.left) / box.width)
      }}
      onKeyDown={(e) => {
        const by = { ArrowLeft: 0.02, ArrowUp: 0.02, ArrowRight: -0.02, ArrowDown: -0.02 }[e.key]
        if (!by) return
        e.preventDefault()
        e.stopPropagation()
        set(split + by)
      }} onDoubleClick={() => set(first)}><span className="version" aria-hidden="true">v{VERSION}</span></div>
  )
}
