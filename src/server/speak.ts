import { langOf, ready, record, sentences, voiceFrom, voicesOf, type Sentence, type VoiceSettings } from '../voice/api'

/**
 * A `speechSynthesis` for calibre's Read aloud that speaks with the voice service of the reader's
 * settings. The words are told to calibre as they are said, so that it marks them in the text.
 */
interface Mark { at: number; start: number; end: number }

/** When each word of a sentence is said, from how long it is: 0 to 1. */
export function marksOf(s: Sentence): Mark[] {
  const said = s.spans.filter((x) => x.say)
  const total = said.reduce((n, x) => n + x.say.length + 1, 0)
  let done = 0
  return said.map((x) => { const at = done / total; done += x.say.length + 1; return { at, start: x.start, end: x.end } })
}

export class ServiceUtterance extends EventTarget {
  text: string
  lang = ''
  voice: SpeechSynthesisVoice | null = null
  rate = 1
  pitch = 1
  volume = 1
  onstart: ((e: Event) => void) | null = null
  onend: ((e: Event) => void) | null = null
  onerror: ((e: Event) => void) | null = null
  onpause: ((e: Event) => void) | null = null
  onresume: ((e: Event) => void) | null = null
  onboundary: ((e: Event) => void) | null = null
  onmark = null
  constructor(text = '') { super(); this.text = text }
  tell(type: 'start' | 'end' | 'error' | 'pause' | 'resume' | 'boundary', more: Record<string, unknown> = {}) {
    const event = Object.assign(new Event(type), { utterance: this, charIndex: 0, charLength: 0, elapsedTime: 0, name: '', ...more })
    this[`on${type}`]?.(event)
    this.dispatchEvent(event)
  }
}

const HOW = 'service:'
export class ServiceSpeech extends EventTarget {
  speaking = false
  paused = false
  pending = false
  onvoiceschanged = null
  private queue: ServiceUtterance[] = []
  private stop: AbortController | null = null
  private audio = new Audio()
  private readonly settings: () => VoiceSettings
  private readonly bookLang: () => string
  constructor(settings: () => VoiceSettings, bookLang: () => string) { super(); this.settings = settings; this.bookLang = bookLang }

  getVoices(): SpeechSynthesisVoice[] {
    const v = this.settings()
    return [...new Set([v.voice, v.second, ...voicesOf(v.speaks, this.bookLang())].filter(Boolean))].map((name, i) => ({ name, voiceURI: HOW + name, lang: this.bookLang() || 'es', default: i === 0, localService: false }))
  }

  speak(u: ServiceUtterance) { this.queue.push(u); this.pending = this.queue.length > 1; if (!this.speaking) void this.next() }
  pause() { if (!this.speaking || this.paused) return; this.paused = true; this.audio.pause(); this.queue[0]?.tell('pause') }
  resume() { if (!this.paused) return; this.paused = false; if (this.audio.src) void this.audio.play().catch(() => {}); this.queue[0]?.tell('resume') }
  cancel() {
    const [now] = this.queue
    this.queue = []
    this.stop?.abort()
    this.audio.pause()
    const was = this.speaking
    this.speaking = this.paused = this.pending = false
    if (was) now?.tell('error', { error: 'interrupted' })
  }

  private async next(): Promise<void> {
    const u = this.queue[0]
    if (!u) { this.speaking = false; return }
    this.speaking = true
    const stop = (this.stop = new AbortController())
    const v = this.settings()
    const lang = langOf(this.bookLang(), u.text)
    const lines = sentences(u.text, lang, v.said)
    const voice = u.voice?.voiceURI.startsWith(HOW) ? u.voice.name : v.voice
    // The sentence that comes is asked for while this one is heard.
    const asked = new Map<number, Promise<Uint8Array>>()
    const sound = (i: number) => {
      if (!asked.has(i) && lines[i]) { const p = record(v, voice, lines[i].say, lang, stop.signal); p.catch(() => {}); asked.set(i, p) }
      return asked.get(i)
    }
    try {
      for (let i = 0; i < lines.length; i++) {
        const bytes = (await sound(i))!
        stop.signal.throwIfAborted()
        void sound(i + 1)
        if (i === 0) u.tell('start')
        await this.play(bytes, u, lines[i], stop.signal)
        asked.delete(i)
      }
      if (!lines.length) u.tell('start')
    } catch (e) {
      if (stop.signal.aborted) return
      console.error(e)
      this.queue = []
      this.speaking = false
      u.tell('error', { error: 'network' })
      window.parent.postMessage({ chessViewer: 'voice-error', error: e instanceof Error ? e.message : String(e) }, location.origin)
      return
    }
    this.queue.shift()
    this.pending = this.queue.length > 1
    this.speaking = this.queue.length > 0
    u.tell('end')
    if (this.queue.length) void this.next()
  }

  private play(bytes: Uint8Array, u: ServiceUtterance, line: Sentence, signal: AbortSignal): Promise<void> {
    const { audio } = this
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/mpeg' }))
    const marks = marksOf(line)
    return new Promise<void>((resolve, reject) => {
      let told = -1
      let frame = 0
      const follow = () => {
        frame = window.setTimeout(follow, 60)
        if (!audio.duration || audio.paused) return
        const at = audio.currentTime / audio.duration
        let k = told
        while (marks[k + 1] && marks[k + 1].at <= at) k++
        if (k === told) return
        told = k
        u.tell('boundary', { name: 'word', charIndex: marks[k].start, charLength: marks[k].end - marks[k].start })
      }
      const close = () => { window.clearTimeout(frame); URL.revokeObjectURL(url); audio.onended = audio.onerror = null; signal.removeEventListener('abort', gone) }
      const gone = () => { close(); reject(signal.reason) }
      signal.addEventListener('abort', gone)
      audio.onended = () => { close(); resolve() }
      audio.onerror = () => { close(); reject(new Error('The sound could not be played')) }
      audio.src = url
      audio.playbackRate = u.rate || 1
      follow()
      if (!this.paused) audio.play().catch((e) => { if (!signal.aborted) { close(); reject(e) } })
    })
  }
}

/** Puts it in the place of the browser's own, which stays when no service is chosen. */
export function installSpeech(bookLang: () => string): void {
  const settings = () => voiceFrom(localStorage.getItem('voice'))
  const wanted = () => { const v = settings(); return v.aloud && ready(v) }
  const own = window.speechSynthesis as SpeechSynthesis | undefined
  const Own = window.SpeechSynthesisUtterance as typeof SpeechSynthesisUtterance | undefined
  const service = new ServiceSpeech(settings, bookLang)
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => (wanted() || !own ? service : own) })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, get: () => (wanted() || !Own ? ServiceUtterance : Own) })
}
