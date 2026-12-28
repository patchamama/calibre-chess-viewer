import { useEffect, useRef, type ReactNode } from 'react'
import { t } from '../i18n'

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  return (
    <dialog ref={box} className="settings" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header><h2>{title}</h2><button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button></header>
      {children}
    </dialog>
  )
}
