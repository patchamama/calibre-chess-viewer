import { useEffect, useRef, type ReactNode } from 'react'
import { t } from '../i18n'
import { LETTER_NAMES, LETTERS, LINES, MAINS } from '../chess/notation'
import type { Mode } from '../chess/looks'
import { MiniOptions } from './MiniOptions'
import { Language, Modes, OldToggle, OwnLook, Skins } from './Choose'
import { DiagramOptions, Pairs } from './DiagramOptions'
import type { Diagrams } from './useDiagrams'
import { DEPTHS, type Change, type Options } from './useOptions'
import { LEVELS } from '../chess/terms'

interface Props { options: Options; mode: Mode; onChange: Change; diagrams?: Diagrams; onClose: () => void; children?: ReactNode }

/** Everything of chess that can be chosen. It opens from the settings of calibre, from the board and from the shelf. */
export function Settings({ options, mode, onChange, diagrams, onClose, children }: Props) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  const check = (key: 'skinText' | 'names' | 'bar' | 'best' | 'captured' | 'castling' | 'across' | 'floating' | 'marks' | 'halve', label: string) => (
    <label><input type="checkbox" checked={options[key]} onChange={(e) => onChange({ [key]: e.target.checked } as Partial<Options>)} /> {label}</label>
  )
  return (
    <dialog ref={box} className="settings" aria-labelledby="settings-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}>
      <header><h2 id="settings-title">{t.settings}</h2><button type="button" onClick={() => box.current!.close()} aria-label={t.close} title={t.close}>×</button></header>
      <section>
        <h3>{t.look}</h3>
        <Skins options={options} onChange={onChange} />
        <Modes options={options} onChange={onChange} />
        {options.skin === 'custom' && <OwnLook options={options} mode={mode} onChange={onChange} />}
        {check('skinText', t.skinText)}
        <Language />
      </section>
      <section>
        <h3>{t.notation}</h3>
        <label>{t.pieces} <select value={options.letters} onChange={(e) => onChange({ letters: e.target.value as Options['letters'] })}>
          <option value="asis">{t.asPrinted}</option>
          {(Object.keys(LETTERS) as (keyof typeof LETTERS)[]).map((l) => <option key={l} value={l}>{LETTER_NAMES[l] || t.symbols} ({LETTERS[l].join(' ')})</option>)}
        </select></label>
        <label>{t.mainLine} <select value={options.main} onChange={(e) => onChange({ main: e.target.value as Options['main'] })}>{MAINS.map((m) => <option key={m} value={m}>{t.mains[m]}</option>)}</select></label>
        <label>{t.variations} <select value={options.lines} onChange={(e) => onChange({ lines: e.target.value as Options['lines'] })}>{LINES.map((m) => <option key={m} value={m}>{t.lineStyles[m]}</option>)}</select></label>
        {check('marks', t.marks)}
        {check('halve', t.halve)}
        <OldToggle options={options} onChange={onChange} />
        <label>{t.terms} <select value={options.terms} onChange={(e) => onChange({ terms: e.target.value as Options['terms'] })}>{LEVELS.map((l) => <option key={l} value={l}>{t.termLevels[l]}</option>)}</select></label>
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
        {check('across', t.across)}
        {check('bar', t.boardBar)}
        {check('best', t.bestMoves)}
        <label>{t.depthOf} <select value={options.depth} onChange={(e) => onChange({ depth: Number(e.target.value) })}>{DEPTHS.map((d) => <option key={d}>{d}</option>)}</select></label>
        {check('floating', t.floating)}
      </section>
      <MiniOptions mini={options.mini} onChange={(mini) => onChange({ mini })} />
      {diagrams && <section><h3>{t.diagrams}</h3><DiagramOptions {...diagrams} /></section>}
      {children}
    </dialog>
  )
}
