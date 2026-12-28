import type { Lang } from '../chess/shared'
import { ready, record, type Sentence, type VoiceSettings } from './api'

const TAGS: Record<Lang, string> = { es: 'es-ES', en: 'en-GB', de: 'de-DE' }
/** The voices that this device has for a language. */
export const deviceVoices = (lang: Lang) => (window.speechSynthesis?.getVoices() ?? []).filter((v) => v.lang.toLowerCase().startsWith(lang))
export const byService = (v: VoiceSettings) => v.aloud && ready(v)

/** When each word that is said begins, 0 to 1, from how long the words are. */
function begins(line: Sentence): { at: number; char: number; span: number }[] {
  const all = line.say.length + 1
  let char = 0
  return line.spans.flatMap((s, span) => { if (!s.say) return []; const one = { at: char / all, char, span }; char += s.say.length + 1; return [one] })
}

/** Says sentences one after the other, with the service of the settings or with the voice of the device. */
export class Narrator {
  private readonly audio = new Audio()
  private readonly asked = new Map<string, Promise<Uint8Array>>()

  /** To be called in a press of the reader: phones let sound play later only then. */
  unlock(): void {
    this.audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
    void this.audio.play().catch(() => {})
  }
  private sound(v: VoiceSettings, voice: string, line: Sentence, lang: Lang): Promise<Uint8Array> {
    const key = `${v.speaks} ${voice} ${v.speed} ${line.say}`
    let p = this.asked.get(key)
    if (!p) {
      p = record(v, voice, line.say, lang)
      p.catch(() => this.asked.delete(key))
      this.asked.set(key, p)
      if (this.asked.size > 40) this.asked.delete(this.asked.keys().next().value!)
    }
    return p
  }
  /** Asks for the sentences that come. */
  prepare(v: VoiceSettings, voice: string, lines: Sentence[], lang: Lang): void { if (byService(v)) for (const l of lines) void this.sound(v, voice, l, lang).catch(() => {}) }

  async say(v: VoiceSettings, voice: string, line: Sentence, lang: Lang, rate: number, onWord: (span: number) => void, signal: AbortSignal): Promise<void> {
    const words = begins(line)
    if (!byService(v)) return this.device(v, words, line, lang, rate, onWord, signal)
    const bytes = await this.sound(v, voice, line, lang)
    signal.throwIfAborted()
    const { audio } = this
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/mpeg' }))
    await new Promise<void>((resolve, reject) => {
      const timer = window.setInterval(() => { if (audio.duration) { const w = words.findLast((x) => x.at <= audio.currentTime / audio.duration); if (w) onWord(w.span) } }, 60)
      const close = () => { window.clearInterval(timer); URL.revokeObjectURL(url); audio.onended = audio.onerror = null; signal.removeEventListener('abort', gone) }
      const gone = () => { audio.pause(); close(); reject(signal.reason) }
      signal.addEventListener('abort', gone)
      audio.onended = () => { close(); resolve() }
      audio.onerror = () => { close(); reject(new Error('The sound could not be played')) }
      audio.src = url
      audio.playbackRate = rate
      audio.play().catch((e) => { if (!signal.aborted) { close(); reject(e) } })
    })
  }

  private device(v: VoiceSettings, words: ReturnType<typeof begins>, line: Sentence, lang: Lang, rate: number, onWord: (span: number) => void, signal: AbortSignal): Promise<void> {
    const speech = window.speechSynthesis
    if (!speech) return Promise.reject(new Error('no-voice'))
    return new Promise<void>((resolve, reject) => {
      const u = new SpeechSynthesisUtterance(line.say)
      u.voice = deviceVoices(lang).find((x) => x.name === v.device) ?? null
      u.lang = u.voice?.lang ?? TAGS[lang]
      u.rate = rate
      let told = false
      let begun = 0
      // Many voices do not say where they are: then it is reckoned.
      const timer = window.setInterval(() => { if (told || !begun) return; const at = ((performance.now() - begun) / 1000) * 14 * rate; const w = words.findLast((x) => x.char <= at); if (w) onWord(w.span) }, 80)
      const close = () => { window.clearInterval(timer); window.clearTimeout(dumb); signal.removeEventListener('abort', gone) }
      const gone = () => { close(); u.onend = u.onerror = null; speech.cancel(); reject(signal.reason) }
      const dumb = window.setTimeout(() => { if (!begun) { gone(); reject(new Error('no-voice')) } }, 8000)
      signal.addEventListener('abort', gone)
      u.onstart = () => { begun = performance.now() }
      u.onboundary = (e) => { if (e.name && e.name !== 'word') return; told = true; const w = words.findLast((x) => x.char <= e.charIndex); if (w) onWord(w.span) }
      u.onend = () => { close(); resolve() }
      u.onerror = (e) => { close(); reject(new Error(e.error === 'not-allowed' ? 'press' : `no-voice ${e.error}`)) }
      speech.speak(u)
    })
  }
}
