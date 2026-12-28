import { useState } from 'react'
import { lang, t } from '../i18n'
import { modelsOf, ready, record, voicesOf, type VoiceSettings } from '../voice/api'
import type { VoiceChange } from './useVoice'

/** The service that gives the voices: its address, its key, its models, and how names are said. */
export function Voice({ voice, onChange }: { voice: VoiceSettings; onChange: VoiceChange }) {
  const [models, setModels] = useState<string[]>([])
  const [state, setState] = useState('')
  const field = (key: 'url' | 'key' | 'speaks' | 'hears' | 'writes' | 'voice' | 'second', label: string, list?: string, type = 'text') => (
    <label>{label} <input type={type} value={voice[key]} list={list} autoComplete="off" spellCheck={false} onChange={(e) => onChange({ [key]: e.target.value.trim() })} /></label>
  )
  const look = async () => { setState(t.trying); try { const m = await modelsOf(voice); setModels(m); setState(t.modelsFound(m.length)) } catch (e) { setState(e instanceof Error ? e.message : String(e)) } }
  const hear = async () => {
    setState(t.trying)
    try {
      const url = URL.createObjectURL(new Blob([await record(voice, voice.voice, t.voiceSample, lang) as BlobPart], { type: 'audio/mpeg' }))
      await new Audio(url).play()
      setState('')
    } catch (e) { setState(e instanceof Error ? e.message : String(e)) }
  }
  return (
    <section>
      <h3>{t.voices}</h3>
      <p>{t.voicesWhat}</p>
      {field('url', t.serviceUrl, undefined, 'url')}
      {field('key', t.serviceKey, undefined, 'password')}
      <p><button type="button" disabled={!voice.url} onClick={look}>{t.findModels}</button> <button type="button" disabled={!ready(voice)} onClick={hear}>{t.tryVoice}</button> <span role="status">{state}</span></p>
      {field('speaks', t.speaks, 'voice-models')}
      {field('voice', t.oneVoice, 'voice-names')}
      {field('second', t.twoVoice, 'voice-names')}
      {field('hears', t.hears, 'voice-models')}
      {field('writes', t.writes, 'voice-models')}
      <label>{t.speed} <select value={voice.speed} onChange={(e) => onChange({ speed: Number(e.target.value) })}>{[0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.4].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label><input type="checkbox" checked={voice.aloud} onChange={(e) => onChange({ aloud: e.target.checked })} /> {t.aloudToo}</label>
      <label>{t.corrections} <textarea rows={4} value={voice.said} placeholder={t.correctionsSample} onChange={(e) => onChange({ said: e.target.value })} /></label>
      <datalist id="voice-models">{models.map((m) => <option key={m} value={m} />)}</datalist>
      <datalist id="voice-names">{voicesOf(voice.speaks, lang).map((m) => <option key={m} value={m} />)}</datalist>
    </section>
  )
}
