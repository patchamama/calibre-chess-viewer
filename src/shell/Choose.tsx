import { useContext, useState } from 'react'
import { keepLang, lang, LANGS, t } from '../i18n'
import { OLD_STYLES } from '../chess/notation'
import { FIRST_CUSTOM, fontOf, SKINS, type Mode, type Palette, type Skin } from '../chess/looks'
import { OldBook } from './oldBook'
import { MODES, type Change, type Options } from './useOptions'

/** The looks, each with a sample of its board. */
export function Skins({ options, onChange }: { options: Options; onChange: Change }) {
  return (
    <div className="skins" role="radiogroup" aria-label={t.look}>
      {SKINS.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={options.skin === s} data-look={s} onClick={() => onChange({ skin: s })}>
          <span className="sample" aria-hidden="true"><i /><i /><i /><i /></span>{t.skins[s]}
        </button>
      ))}
    </div>
  )
}

/** The look, the light and the language on the front page. On a phone the looks are behind a button that tells which one is on. */
export function ChooseBar({ options, onChange }: { options: Options; onChange: Change }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="choose" data-open={open || undefined}>
      <span className="word" aria-hidden="true">{t.look}</span>
      <button type="button" className="now" aria-expanded={open} aria-controls="looks" aria-label={`${t.look}: ${t.skins[options.skin]}`} data-look={options.skin} onClick={() => setOpen(!open)}>
        <span className="sample" aria-hidden="true"><i /><i /><i /><i /></span>{t.skins[options.skin]}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className="looks" id="looks">
        <Skins options={options} onChange={onChange} />
        <Modes options={options} onChange={onChange} />
      </div>
      <Language />
    </div>
  )
}

/** The colours and the letter of one's own look, for the day or the night that is on. They are kept in this browser as they are changed. */
export function OwnLook({ options, mode, onChange }: { options: Options; mode: Mode; onChange: Change }) {
  const { custom } = options
  const colour = (label: string, value: string, set: (v: string) => void) => <label><input type="color" value={value} onChange={(e) => set(e.target.value)} /> {label}</label>
  const page = (key: keyof Palette, label: string) => colour(label, custom[mode][key], (v) => onChange({ custom: { ...custom, [mode]: { ...custom[mode], [key]: v } } }))
  const square = (key: 'light' | 'dark', label: string) => colour(label, custom.squares[key], (v) => onChange({ custom: { ...custom, squares: { ...custom.squares, [key]: v } } }))
  return (
    <fieldset className="own">
      <legend>{t.ownLook(t.modes[mode])}</legend>
      {page('page', t.pageColour)}{page('ink', t.inkColour)}{page('accent', t.accentColour)}{square('light', t.light)}{square('dark', t.dark)}
      <label>{t.letter} <select value={custom.font} onChange={(e) => onChange({ custom: { ...custom, font: e.target.value as Skin } })}>{SKINS.filter((s) => s !== 'custom').map((s) => <option key={s} value={s} style={{ fontFamily: fontOf(s) }}>{t.skins[s]}</option>)}</select></label>
      <button type="button" onClick={() => onChange({ custom: FIRST_CUSTOM })}>{t.lightBlue}</button>
    </fieldset>
  )
}

/** A book in the old notation, as printed or in the modern one. */
export function OldToggle({ options, onChange }: { options: Options; onChange: Change }) {
  return <label className="old">{t.oldNotation} <select value={options.old} onChange={(e) => onChange({ old: e.target.value as Options['old'] })}>{OLD_STYLES.map((o) => <option key={o} value={o}>{t.oldStyles[o]}</option>)}</select></label>
}

/** Inside an open book: all of it goes to the modern notation, or back to what is printed. */
export function ConvertOld({ options, onChange }: { options: Options; onChange: Change }) {
  const book = useContext(OldBook)
  if (!book?.skipped && !book?.told) return null
  if (book.skipped) return <p className="old"><button type="button" onClick={() => { onChange({ old: 'modern' }); book.convert() }}>{t.oldConvert}</button></p>
  const modern = options.old === 'modern'
  return <p className="old"><button type="button" aria-pressed={modern} onClick={() => onChange({ old: modern ? 'printed' : 'modern' })}>{modern ? t.oldBack : t.oldConvert}</button> <small>{t.oldCount(book.told, book.left)}</small></p>
}

/** By day, by night, or as the device is. */
export function Modes({ options, onChange }: { options: Options; onChange: Change }) {
  return (
    <div className="modes" role="radiogroup" aria-label={t.mode}>
      {MODES.map((m) => <button key={m} type="button" role="radio" aria-checked={options.mode === m} onClick={() => onChange({ mode: m })}>{t.modes[m]}</button>)}
    </div>
  )
}

/** Each language is written in itself, for whoever does not understand the one of the page. The page opens again with the new words. */
export function Language() {
  return (
    <label className="language">{t.language} <select value={lang} onChange={(e) => { keepLang(e.target.value); location.reload() }}>
      {Object.entries(LANGS).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
    </select></label>
  )
}
