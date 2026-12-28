import { accentsOf, detectLang, sentencesOf, spokenSpans, voiceSpellings, wrongWords, type Lang, type SpokenSpan } from '../chess/shared'
import { readMp3, type Mp3 } from './mp3'

/** The service that speaks: any with the API of OpenAI (`/audio/speech`), such as LiteLLM or Kokoro. The key stays in this browser. */
export interface VoiceSettings {
  url: string
  key: string
  /** Model that speaks, the one that listens to what was recorded ('' for none), and the one that writes how names are said. */
  speaks: string
  hears: string
  writes: string
  /** One voice, or two that take turns by chapter. */
  voice: string
  second: string
  speed: number
  /** Books are read aloud with the service, and not with the voices of the device. */
  aloud: boolean
  /** The voice of the device that was chosen. */
  device: string
  /** One in each line: "Euwe = Oive". */
  said: string
}
export const NO_VOICE: VoiceSettings = { url: '', key: '', speaks: '', hears: '', writes: '', voice: '', second: '', speed: 1, aloud: true, device: '', said: '' }

export function voiceFrom(kept: string | null): VoiceSettings {
  let said: Partial<VoiceSettings> = {}
  try { said = JSON.parse(kept ?? '{}') ?? {} } catch { /* as at first */ }
  const out = { ...NO_VOICE }
  for (const key of ['url', 'key', 'speaks', 'hears', 'writes', 'voice', 'second', 'said', 'device'] as const) if (typeof said[key] === 'string') out[key] = said[key]!
  if (typeof said.speed === 'number' && said.speed >= 0.5 && said.speed <= 2) out.speed = said.speed
  out.aloud = said.aloud !== false
  return out
}
export const ready = (v: VoiceSettings) => /^https?:\/\/\S+/.test(v.url) && !!v.speaks && !!v.voice

/** Voices to offer for a model; any other can be written. */
export function voicesOf(model: string, lang: string): string[] {
  if (/kokoro/i.test(model)) {
    const all: Record<string, string[]> = { es: ['ef_dora', 'em_alex', 'em_santa'], en: ['af_heart', 'af_bella', 'am_michael', 'am_fenrir', 'bf_emma', 'bm_george'], fr: ['ff_siwis'], it: ['if_sara', 'im_nicola'], pt: ['pf_dora', 'pm_alex'] }
    return [...(all[lang] ?? []), ...Object.entries(all).filter(([l]) => l !== lang).flatMap(([, v]) => v)]
  }
  return ['alloy', 'ash', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer']
}

/** The corrections the reader wrote, as the narrator uses them. */
export const namesFrom = (said: string): Record<string, string> => Object.fromEntries(said.split('\n').map((l) => l.split('=').map((x) => x.trim())).filter(([word, how]) => word && how) as [string, string][])

export interface Sentence { start: number; end: number; say: string; spans: SpokenSpan[] }
export const langOf = (code: string, text: string): Lang => (code === 'es' || code === 'en' || code === 'de' ? code : detectLang(text))
/** A text as the sentences that are said, with the moves in words. */
export function sentences(text: string, lang: Lang, said: string, whole = text): Sentence[] {
  const spans = spokenSpans(text, lang, { names: namesFrom(said), accents: accentsOf(whole) })
  return sentencesOf(text).flatMap(({ start, end }) => {
    const own = spans.filter((s) => s.start >= start && s.start < end)
    const say = own.map((s) => s.say).filter(Boolean).join(' ')
    return say ? [{ start, end, say, spans: own }] : []
  })
}

async function ask(v: VoiceSettings, path: string, init: RequestInit, signal?: AbortSignal): Promise<Response> {
  for (let turn = 0; ; turn++) {
    let failed: string
    try {
      const r = await fetch(`${v.url.replace(/\/+$/, '')}/${path}`, { ...init, signal, headers: { ...init.headers, ...(v.key && { Authorization: `Bearer ${v.key}` }) } })
      if (r.ok) return r
      failed = `${r.status} ${(await r.text()).slice(0, 160)}`
      if (r.status < 500 && r.status !== 429) turn = 9
    } catch (e) {
      if (signal?.aborted) throw e
      failed = e instanceof Error ? e.message : String(e)
    }
    if (turn >= 3) throw new Error(failed)
    await new Promise((r) => setTimeout(r, 800 * 2 ** turn))
  }
}
const json = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export const modelsOf = async (v: VoiceSettings): Promise<string[]> => ((await (await ask(v, 'models', {})).json()).data as { id: string }[]).map((m) => m.id).sort()

/** The MP3 of a sentence. When the service can listen, a word it says wrong is recorded with other spellings until it is heard right. */
export async function record(v: VoiceSettings, voice: string, say: string, lang: Lang, signal?: AbortSignal): Promise<Uint8Array> {
  const one = async (input: string) => new Uint8Array(await (await ask(v, 'audio/speech', json({ model: v.speaks, voice, input, speed: v.speed, response_format: 'mp3' }), signal)).arrayBuffer())
  if (!/kokoro/i.test(v.speaks)) return one(say)
  const ways = voiceSpellings(say, lang)
  let best: { sound: Uint8Array; wrong: number } | null = null
  for (const way of ways) {
    const sound = await one(way)
    if (!v.hears || ways.length === 1) return sound
    const form = new FormData()
    form.append('file', new Blob([sound as BlobPart], { type: 'audio/mpeg' }), 'line.mp3')
    form.append('model', v.hears)
    form.append('language', lang)
    const { text = '' } = await (await ask(v, 'audio/transcriptions', { method: 'POST', body: form }, signal)).json() as { text?: string }
    const wrong = wrongWords(say, lang, text)
    if (!best || wrong < best.wrong) best = { sound, wrong }
    if (!wrong) break
  }
  return best!.sound
}

export interface Said { sound: Mp3; pause: number }
/** Records many sentences, a few at once and in their order. `done` is told after each. */
export async function recordAll(v: VoiceSettings, voice: string, lines: { say: string; pause: number }[], lang: Lang, done: (n: number) => void, signal?: AbortSignal, atOnce = 4): Promise<Said[]> {
  const out = Array<Said>(lines.length)
  let next = 0
  let ended = 0
  await Promise.all(Array.from({ length: Math.min(atOnce, lines.length) }, async () => {
    while (next < lines.length) {
      signal?.throwIfAborted()
      const i = next++
      out[i] = { sound: readMp3(await record(v, voice, lines[i].say, lang, signal)), pause: lines[i].pause }
      done(++ended)
    }
  }))
  return out
}

/** Asks a model how the foreign names of a text are written so that a voice of `lang` says them well. Only the lines it answers as asked. */
export async function askNames(v: VoiceSettings, names: string[], lang: Lang, signal?: AbortSignal): Promise<string[]> {
  const of = { es: 'Spanish', en: 'English', de: 'German' }[lang]
  // Thinking takes a minute for a few names and changes little. A model that does not know this setting is asked without it.
  const send = async (body: object) => { try { return await ask(v, 'chat/completions', json({ ...body, reasoning_effort: 'none' }), signal) } catch (e) { if (!/^4(00|22) /.test(String((e as Error).message))) throw e; return ask(v, 'chat/completions', json(body), signal) } }
  const answer = await (await send({ model: v.writes, temperature: 0, messages: [
    { role: 'system', content: `A ${of} text-to-speech voice reads a chess book and says foreign names as if they were ${of}. For each name write how to spell it with ordinary ${of} letters so that it sounds as in its own language. Leave out every word that is already ${of}, also names of countries, cities and people in their ${of} form, and the names it already says well: when in doubt, leave it out. Answer one in each line, only "Name = spelling".` },
    { role: 'user', content: names.join('\n') }] })).json() as { choices: { message: { content: string } }[] }
  const known = new Set(names)
  return (answer.choices[0]?.message.content ?? '').split('\n').map((l) => l.replace(/[*"`]/g, '').trim()).filter((l) => { const m = /^([^=]+?)\s*=\s*([\p{L} '-]{1,60})$/u.exec(l); return m && known.has(m[1]) && m[1] !== m[2] })
}
