import { keepLang, lang, LANGS, t } from '../i18n'
import { SKINS, type Change, type Options } from './useOptions'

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

/** Each language is written in itself, for whoever does not understand the one of the page. The page opens again with the new words. */
export function Language() {
  return (
    <label className="language">{t.language} <select value={lang} onChange={(e) => { keepLang(e.target.value); location.reload() }}>
      {Object.entries(LANGS).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
    </select></label>
  )
}
