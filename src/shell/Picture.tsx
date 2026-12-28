import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'

const STEPS = [1, 1.5, 2, 3, 4, 6]

/** A picture of the book in a window, larger, that can take the whole screen. */
export function Picture({ file, name, onClose }: { file: Blob; name: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const [url, setUrl] = useState('')
  const [whole, setWhole] = useState(false)
  const [step, setStep] = useState(0)
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  useEffect(() => { const u = URL.createObjectURL(file); setUrl(u); setStep(0); return () => URL.revokeObjectURL(u) }, [file])
  // What was in the middle stays there.
  const zoom = (next: number) => {
    const a = area.current!
    const [x, y] = [(a.scrollLeft + a.clientWidth / 2) / a.scrollWidth, (a.scrollTop + a.clientHeight / 2) / a.scrollHeight]
    setStep(next)
    requestAnimationFrame(() => a.scrollTo(x * a.scrollWidth - a.clientWidth / 2, y * a.scrollHeight - a.clientHeight / 2))
  }
  const press = (e: React.KeyboardEvent) => {
    if (e.key === '+' && step < STEPS.length - 1) zoom(step + 1)
    else if (e.key === '-' && step) zoom(step - 1)
  }
  return (
    <dialog ref={box} className={whole ? 'settings picture whole' : 'settings picture'} aria-label={name || t.picture} onClose={onClose} onKeyDown={press} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header>
        <h2>{name || t.picture}</h2>
        <button type="button" disabled={!step} onClick={() => zoom(step - 1)} aria-label={t.smaller} title={t.smaller}>−</button>
        <button type="button" disabled={step === STEPS.length - 1} onClick={() => zoom(step + 1)} aria-label={t.larger} title={t.larger}>+</button>
        <button type="button" aria-pressed={whole} onClick={() => setWhole(!whole)} aria-label={whole ? t.restore : t.maximize} title={whole ? t.restore : t.maximize}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={whole ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} /></svg>
        </button>
        <button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button>
      </header>
      <div ref={area} className="area" tabIndex={0} role="group" aria-label={name || t.picture}>
        <div style={{ width: `${STEPS[step] * 100}%`, height: `${STEPS[step] * 100}%` }}>{url && <img src={url} alt={name} onDoubleClick={() => zoom(step ? 0 : 2)} />}</div>
      </div>
    </dialog>
  )
}
