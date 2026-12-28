import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from '../chess/Board'
import { START } from '../chess/tree'
import { sightAt, Told, type Sight } from '../book/pages'
import { t } from '../i18n'
import { Epub } from '../server/epub'
import { getBook, getFile } from '../server/store'
import { voicesOf, type VoiceSettings } from '../voice/api'
import { byService, deviceVoices, Narrator } from '../voice/narrator'
import type { Options } from './useOptions'
import type { VoiceChange } from './useVoice'

interface Place { page: number; line: number }
/** One for the page, so that the press that opened the book lets it play. */
export const narrator = new Narrator()
const wait = (seconds: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const timer = setTimeout(() => { signal.removeEventListener('abort', gone); resolve() }, seconds * 1000)
  const gone = () => { clearTimeout(timer); reject(signal.reason) }
  signal.addEventListener('abort', gone, { once: true })
})
const RATES = [0.7, 0.85, 1, 1.15, 1.3, 1.5]

/** A book that plays by itself: the voice, the words it says, and the board or the picture they speak of. */
export function Player({ id, options, voice, onVoice, onSettings, onClose }: { id: number; options: Options; voice: VoiceSettings; onVoice: VoiceChange; onSettings: () => void; onClose: () => void }) {
  const [book, setBook] = useState<{ epub: Epub; told: Told; title: string; cover: string | null } | null>(null)
  const kept = `player:${id}`
  const [place, setPlace] = useState<Place>(() => { try { const p = JSON.parse(localStorage.getItem(kept) ?? ''); return { page: p.page | 0, line: p.line | 0 } } catch { return { page: 0, line: 0 } } })
  const [word, setWord] = useState(-1)
  const [playing, setPlaying] = useState(true)
  const [jump, setJump] = useState(0)
  const [rate, setRate] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [sights, setSights] = useState<{ page: number; list: Sight[] } | null>(null)
  const [, voicesCame] = useState(0)

  useEffect(() => {
    let url: string | null = null
    let on = true
    void (async () => {
      const [card, bytes] = await Promise.all([getBook(id), getFile(id)])
      if (!on) return
      if (!card || !bytes) { onClose(); return }
      if (card.cover) url = URL.createObjectURL(card.cover)
      const epub = new Epub(bytes)
      setBook({ epub, told: new Told(epub, voice.said), title: card.title, cover: url })
    })().catch((e) => setError(String(e)))
    return () => { on = false; if (url) URL.revokeObjectURL(url) }
  }, [id, voice.said, onClose])
  useEffect(() => {
    const came = () => voicesCame((n) => n + 1)
    window.speechSynthesis?.addEventListener?.('voiceschanged', came)
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', came)
  }, [])

  const told = book?.told ?? null
  const page = told && place.page < told.count ? told.page(place.page) : null
  const line = page?.lines[place.line] ?? null
  const chapter = told ? told.chapterAt(place.page, place.line) : 0
  const sayer = voice.second && chapter % 2 ? voice.second : voice.voice

  useEffect(() => { if (book) localStorage.setItem(kept, JSON.stringify(place)) }, [book, kept, place])
  useEffect(() => {
    let on = true
    if (told && place.page < told.count) void told.sightsOf(place.page).then((list) => on && setSights({ page: place.page, list }), () => {})
    return () => { on = false }
  }, [told, place.page])

  const now = useRef(place)
  useEffect(() => { now.current = place }, [place])
  const go = useCallback((to: Place) => { now.current = to; setPlace(to); setWord(-1); setJump((n) => n + 1) }, [])
  useEffect(() => {
    if (!told || !playing) return
    const stop = new AbortController()
    void (async () => {
      let { page: p, line: l } = now.current
      for (;;) {
        if (p >= told.count) { setPlaying(false); return }
        const { lines } = told.page(p)
        if (l >= lines.length) { p++; l = 0; await wait(0.05, stop.signal); continue }
        now.current = { page: p, line: l }
        setPlace(now.current)
        setWord(-1)
        narrator.prepare(voice, sayer, lines.slice(l + 1, l + 4), told.lang)
        await narrator.say(voice, sayer, lines[l], told.lang, rate, setWord, stop.signal)
        await wait(lines[l].pause / rate, stop.signal)
        l++
      }
    })().catch((e) => {
      if (stop.signal.aborted) return
      setPlaying(false)
      const said = e instanceof Error ? e.message : String(e)
      setError(/^press$|NotAllowed|user (gesture|didn)/i.test(`${said} ${(e as Error).name}`) ? t.pressPlay : said.startsWith('no-voice') ? t.noDeviceVoice : said)
    })
    return () => stop.abort()
  }, [told, playing, jump, rate, voice, sayer])

  const step = useCallback((by: 1 | -1) => {
    if (!told) return
    let { page: p, line: l } = now.current
    l += by
    while (p >= 0 && p < told.count && (l < 0 || l >= told.page(p).lines.length)) { p += by; if (p < 0 || p >= told.count) return; l = by > 0 ? 0 : told.page(p).lines.length - 1 }
    go({ page: p, line: l })
  }, [told, go])
  const toggle = useCallback(() => { setError(null); narrator.unlock(); setPlaying((p) => !p) }, [])
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('select, input, textarea, dialog')) return
      if (e.key === ' ') toggle()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [toggle, step])
  // The screen of a phone does not go off while a book plays.
  useEffect(() => {
    if (!playing || !navigator.wakeLock) return
    let lock: WakeLockSentinel | null = null
    let on = true
    void navigator.wakeLock.request('screen').then((l) => { if (on) lock = l; else void l.release() }, () => {})
    return () => { on = false; void lock?.release() }
  }, [playing])

  const span = line && word >= 0 ? line.spans[word] : null
  const list = sights?.page === place.page ? sights.list : page?.sights ?? []
  const sight = line ? sightAt(list, span ? span.end - 1 : line.start) : null
  const picture = useMemo(() => { if (!book || !sight || !('picture' in sight)) return null; const { epub } = book; return URL.createObjectURL(new Blob([epub.files[sight.picture] as BlobPart], { type: epub.types.get(sight.picture) })) }, [book, sight])
  useEffect(() => () => { if (picture) URL.revokeObjectURL(picture) }, [picture])
  const here = useRef<HTMLParagraphElement>(null)
  useEffect(() => { here.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [place.page, line?.para, place.line])

  if (!book || !told) return <main className="player"><p role="status">{error ?? t.adding}</p></main>
  const service = byService(voice)
  const names = service ? [...new Set([voice.voice, ...voicesOf(voice.speaks, told.lang)])] : deviceVoices(told.lang).map((v) => v.name)
  const fen = sight && 'fen' in sight ? sight : null
  return (
    <main className="player">
      <header>
        <button type="button" onClick={onClose}>{t.back}</button>
        <h1>{book.title}</h1>
        <select aria-label={t.chapter} value={chapter} onChange={(e) => go(told.startOf(Number(e.target.value)))}>{told.chapters.map((c, i) => <option key={i} value={i}>{c.title}</option>)}</select>
        <button type="button" onClick={onSettings}>{t.settings}</button>
      </header>
      <div className="stage">
        <div className="sight">
          {fen ? <Board fen={fen.fen.split(' ').length > 1 ? fen.fen : `${fen.fen} w - - 0 1`} names={options.names} flipped={fen.turned} last={fen.from && fen.to ? { from: fen.from, to: fen.to } : null} />
            : picture ?? book.cover ? <img src={picture ?? book.cover!} alt="" /> : <Board fen={START} names={options.names} />}
        </div>
        <div className="words">
          {page?.paras.slice(Math.max(0, (line?.para ?? 0) - 5), (line?.para ?? 0) + 12).map((p) => {
            const index = page.paras.indexOf(p)
            const own = line?.para === index
            const Tag = p.heading ? 'h2' : 'p'
            const cut = (a: number, b: number) => page.text.slice(a, b).replace(/\uFFFC|[\uE000-\uF8FF]/g, '')
            return <Tag key={p.start} ref={own ? here : undefined} className={own ? 'now' : undefined} onClick={() => { const first = page.lines.findIndex((l) => l.para === index); if (first >= 0) go({ page: place.page, line: first }) }}>
              {!own || !line ? cut(p.start, p.end) : <>{cut(p.start, line.start)}<mark>{span ? <>{cut(line.start, span.start)}<b>{cut(span.start, span.end)}</b>{cut(span.end, line.end)}</> : cut(line.start, line.end)}</mark>{cut(line.end, p.end)}</>}
            </Tag>
          })}
        </div>
      </div>
      <footer>
        {error && <p role="alert">{error}</p>}
        <progress value={place.page + (page?.lines.length ? place.line / page.lines.length : 0)} max={told.count} aria-label={t.progress} />
        <div className="controls">
          <button type="button" onClick={() => step(-1)} aria-label={t.sentenceBack} title={t.sentenceBack}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 5l-9 7 9 7z" /></svg></button>
          <button type="button" className="main" onClick={toggle} aria-label={playing ? t.pause : t.playBook} title={playing ? t.pause : t.playBook}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'} /></svg></button>
          <button type="button" onClick={() => step(1)} aria-label={t.sentenceNext} title={t.sentenceNext}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 5l9 7-9 7z" /></svg></button>
          <label>{t.speed} <select value={rate} onChange={(e) => setRate(Number(e.target.value))}>{RATES.map((r) => <option key={r} value={r}>{r}×</option>)}</select></label>
          {names.length > 0 && <label>{t.oneVoice} <select value={service ? voice.voice : voice.device} onChange={(e) => onVoice(service ? { voice: e.target.value } : { device: e.target.value })}>{!service && <option value="">{t.deviceVoice}</option>}{names.map((n) => <option key={n}>{n}</option>)}</select></label>}
        </div>
      </footer>
    </main>
  )
}
