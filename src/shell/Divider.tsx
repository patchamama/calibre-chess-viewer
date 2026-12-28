import { t } from '../i18n'
import { held } from './held'

/** The line between the text and the board. It is dragged, or moved with the arrow keys. */
export function Divider({ split, onChange }: { split: number; onChange: (split: number) => void }) {
  const set = (value: number) => onChange(Math.min(0.75, Math.max(0.2, value)))
  const stacked = () => window.matchMedia('(max-width: 760px)').matches
  return (
    <div className="divider" role="separator" tabIndex={0} aria-label={t.divider} title={t.divider} aria-valuenow={Math.round(split * 100)} aria-valuemin={20} aria-valuemax={75}
      // The capture keeps the pointer while it is dragged.
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held(true) }}
      onPointerUp={() => held(false)} onPointerCancel={() => held(false)}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const box = e.currentTarget.parentElement!.getBoundingClientRect()
        set(stacked() ? 1 - (e.clientY - box.top) / box.height : 1 - (e.clientX - box.left) / box.width)
      }}
      onKeyDown={(e) => {
        const by = { ArrowLeft: 0.02, ArrowUp: 0.02, ArrowRight: -0.02, ArrowDown: -0.02 }[e.key]
        if (!by) return
        e.preventDefault()
        e.stopPropagation()
        set(split + by)
      }} onDoubleClick={() => set(0.36)} />
  )
}
