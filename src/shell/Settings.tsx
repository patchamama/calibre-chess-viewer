import { useEffect, useRef, type ReactNode } from 'react'
import { t } from '../i18n'
import { DiagramOptions, Pairs } from './DiagramOptions'
import type { Diagrams } from './useDiagrams'
import { DEPTHS, SKINS, type Change, type Options } from './useOptions'

interface Props { options: Options; onChange: Change; diagrams?: Diagrams; onClose: () => void; children?: ReactNode }

/** Everything of chess that can be chosen. It opens from the settings of calibre, from the board and from the shelf. */
export function Settings({ options, onChange, diagrams, onClose, children }: Props) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  const check = (key: 'skinText' | 'names' | 'bar' | 'best' | 'captured' | 'castling' | 'floating', label: string) => (
    <label><input type="checkbox" checked={options[key]} onChange={(e) => onChange({ [key]: e.target.checked } as Partial<Options>)} /> {label}</label>
  )
  return (
    <dialog ref={box} className="settings" aria-labelledby="settings-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header><h2 id="settings-title">{t.settings}</h2><button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button></header>
      <section>
        <h3>{t.look}</h3>
        <div className="skins" role="radiogroup" aria-label={t.look}>
          {SKINS.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={options.skin === s} data-look={s} onClick={() => onChange({ skin: s })}>
              <span className="sample" aria-hidden="true"><i /><i /><i /><i /></span>{t.skins[s]}
            </button>
          ))}
        </div>
        {check('skinText', t.skinText)}
      </section>
      <section>
        <h3>{t.board}</h3>
        <div className="colours">
          <label><input type="checkbox" checked={!options.own} onChange={(e) => onChange({ own: !e.target.checked })} /> {t.skinColours}</label>
          <Pairs light={options.light} dark={options.dark} off={!options.own} onChange={(c) => onChange({ ...c, own: true })} />
        </div>
        {check('names', t.names)}
        {check('captured', t.captured)}
        {check('castling', t.castling)}
        {check('bar', t.boardBar)}
        {check('best', t.bestMoves)}
        <label>{t.depthOf} <select value={options.depth} onChange={(e) => onChange({ depth: Number(e.target.value) })}>{DEPTHS.map((d) => <option key={d}>{d}</option>)}</select></label>
        {check('floating', t.floating)}
      </section>
      {diagrams && <section><h3>{t.diagrams}</h3><DiagramOptions {...diagrams} /></section>}
      {children}
    </dialog>
  )
}
