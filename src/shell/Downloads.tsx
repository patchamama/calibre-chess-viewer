import { useCallback, useEffect, useRef, useState } from 'react'
import { drawBook } from '../book/diagrams'
import { Told } from '../book/pages'
import { writeEpub, writeMarkdown } from '../book/write'
import type { Letters, OldStyle } from '../chess/notation'
import type { DiagramLook } from '../chess/looks'
import type { DiagramStyle } from '../chess/protocol'
import { t } from '../i18n'
import type { Epub } from '../server/epub'
import { getAudio, getBoards, keepAudio, keepBoards, openBook } from '../server/store'
import { askNames, ready, recordAll, type VoiceSettings } from '../voice/api'
import { makeMp4 } from '../voice/mp4'
import { bytesOf, joinMp3, readMp3, secondsOf } from '../voice/mp3'
import { save } from './save'
import type { VoiceChange } from './useVoice'
import { studio } from './study'

interface Row { title: string; seconds: number; state: 'none' | 'going' | 'done'; part: number }
/** The voice of a chapter; two take turns. The settings that change the sound are part of its name. */
const voiceOf = (v: VoiceSettings, chapter: number) => (v.second && chapter % 2 ? v.second : v.voice)
const nameOf = (v: VoiceSettings, chapter: number) => [v.speaks, voiceOf(v, chapter), v.speed].join('|')
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/** The book to take away: EPUB and Markdown with its diagrams drawn again, and an audiobook, chapter by chapter or whole. */
export function Downloads({ id, style, look, letters, old, voice, onVoice }: { id: number; letters: Letters; /** How the moves in the old notation are shown. */ old: OldStyle; style: DiagramStyle; look: DiagramLook; voice: VoiceSettings; onVoice: VoiceChange }) {
  const [book, setBook] = useState<{ epub: Epub; told: Told; title: string; author: string; cover: Blob | null } | null>(null)
  const [redrawn, setRedrawn] = useState(true)
  const [modern, setModern] = useState(old === 'modern')
  const [making, setMaking] = useState<{ what: string; part: number } | null>(null)
  const [said, setSaid] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const stop = useRef<AbortController | null>(null)
  useEffect(() => () => stop.current?.abort(), [])
  useEffect(() => {
    let on = true
    void (async () => {
      const book = await openBook(id)
      if (!on || !book) return
      const { card, epub } = book
      setBook({ epub, told: new Told(epub, voice.said), title: card.title, author: card.author, cover: card.cover })
    })().catch((e) => setSaid(String(e)))
    return () => { on = false }
  }, [id, voice.said])
  const change = useCallback((i: number, c: Partial<Row>) => setRows((all) => all.map((r, k) => (k === i ? { ...r, ...c } : r))), [])
  useEffect(() => {
    if (!book) return
    let on = true
    void (async () => {
      const list = await Promise.all(book.told.chapters.map(async ({ title }, i): Promise<Row> => { const had = await getAudio(id, i, nameOf(voice, i)); return { title, seconds: had ? secondsOf(readMp3(had)) : 0, state: had ? 'done' : 'none', part: 0 } }))
      if (on) setRows(list)
    })()
    return () => { on = false }
  }, [book, id, voice])

  const run = async (work: (signal: AbortSignal) => Promise<string>) => {
    const c = (stop.current = new AbortController())
    setSaid('')
    try { setSaid(await work(c.signal)) } catch (e) { setSaid(c.signal.aborted ? t.stopped : e instanceof Error ? e.message : String(e)) }
    setMaking(null)
  }
  const text = (kind: 'epub' | 'md') => run(async (signal) => {
    const { epub, title } = book!
    setMaking({ what: kind, part: 0 })
    const s = studio()
    const kept = await getBoards(id)
    try {
      const drawn = await drawBook(epub, { ...style, redraw: redrawn }, look, { white: t.whiteMoves, black: t.blackMoves, maybe: t.maybe, also: t.also, letters }, s.study, (part) => setMaking({ what: kind, part }), signal, modern, kept)
      if (redrawn) await keepBoards(id, kept)
      if (kind === 'epub') save(`${title}.epub`, new Blob([writeEpub(epub, drawn) as BlobPart], { type: 'application/epub+zip' }))
      else save(`${title}.zip`, new Blob([writeMarkdown(epub, drawn, title) as BlobPart], { type: 'application/zip' }))
      return redrawn ? t.drawnBook(drawn.done, drawn.left) : t.ready
    } finally { s.close() }
  })
  const chapters = (which: number[], again = false) => run(async (signal) => {
    for (const i of which) {
      if (!again && await getAudio(id, i, nameOf(voice, i))) continue
      setMaking({ what: 'audio', part: 0 })
      change(i, { state: 'going', part: 0 })
      try {
        const lines = book!.told.linesOf(i)
        if (!lines.length) { change(i, { state: 'none' }); continue }
        const parts = await recordAll(voice, voiceOf(voice, i), lines, book!.told.lang, (n) => change(i, { part: n / lines.length }), signal)
        const sound = joinMp3(parts)
        await keepAudio(id, i, nameOf(voice, i), bytesOf(sound))
        change(i, { state: 'done', seconds: secondsOf(sound) })
      } catch (e) { change(i, { state: again ? 'done' : 'none' }); throw e }
    }
    return t.ready
  })
  // The model writes how foreign words sound, and its answers go to the corrections, where they can be changed.
  const learn = () => run(async (signal) => {
    setMaking({ what: 'names', part: 0 })
    const { told } = book!
    const words = await told.foreign(signal, (n) => setMaking({ what: 'names', part: n / 2 }))
    const found: string[] = []
    const groups = Array.from({ length: Math.ceil(words.length / 25) }, (_, i) => words.slice(i * 25, i * 25 + 25))
    let next = 0
    let ended = 0
    try {
      await Promise.all([0, 1, 2].map(async () => {
        while (next < groups.length) {
          signal.throwIfAborted()
          found.push(...await askNames(voice, groups[next++], told.lang, signal))
          setMaking({ what: 'names', part: 0.5 + ++ended / groups.length / 2 })
        }
      }))
    // What was answered before it was stopped is kept.
    } finally { if (found.length) onVoice({ said: [voice.said.trim(), ...found].filter(Boolean).join('\n') }) }
    return t.adapted(found.length, words.length)
  })
  const mp3 = async (i: number) => { const b = await getAudio(id, i, nameOf(voice, i)); if (b) save(`${book!.title} ${String(i + 1).padStart(2, '0')} ${rows[i].title}.mp3`, new Blob([b as BlobPart], { type: 'audio/mpeg' })) }
  const done = rows.flatMap((r, i) => (r.state === 'done' ? [i] : []))
  const mp4 = () => run(async () => {
    setMaking({ what: 'mp4', part: 0 })
    const marks: { title: string; at: number }[] = []
    const parts: { sound: ReturnType<typeof readMp3>; pause: number }[] = []
    let at = 0
    for (const i of done) { const sound = readMp3((await getAudio(id, i, nameOf(voice, i)))!); marks.push({ title: rows[i].title, at }); parts.push({ sound, pause: 1.5 }); at += secondsOf(sound) + 1.5 }
    const { title, author, cover } = book!
    save(`${title}.mp4`, new Blob([makeMp4(joinMp3(parts), { title, author, cover: cover && /png|jpe?g/.test(cover.type) ? { bytes: new Uint8Array(await cover.arrayBuffer()), type: cover.type } : null, marks }) as BlobPart], { type: 'video/mp4' }))
    return t.ready
  })

  const busy = !book || !!making
  return (
    <section className="downloads">
      <h3>{t.downloads}</h3>
      <label><input type="checkbox" checked={redrawn} onChange={(e) => setRedrawn(e.target.checked)} /> {t.withDiagrams}</label>
      {book && Object.keys(book.epub.old).length > 0 && <label><input type="checkbox" checked={modern} onChange={(e) => setModern(e.target.checked)} /> {t.withModern}</label>}
      <p><button type="button" disabled={busy} onClick={() => text('epub')}>EPUB</button> <button type="button" disabled={busy} onClick={() => text('md')}>Markdown (.zip)</button></p>
      {making && !['audio', 'names'].includes(making.what) && <progress value={making.part} max={1} aria-label={t.making} />}
      <h3>{t.audiobook}</h3>
      {!ready(voice) ? <p>{t.needsVoice}</p> : <>
        <p><button type="button" disabled={busy || done.length === rows.length} onClick={() => chapters(rows.map((_, i) => i))}>{t.recordAll}</button> <button type="button" disabled={busy || !done.length} onClick={mp4}>{t.toMp4(done.length)}</button> {making && <button type="button" onClick={() => stop.current?.abort()}>{t.stop}</button>}</p>
        <p><button type="button" disabled={busy || !voice.writes} onClick={learn}>{t.adapt}</button> {voice.writes ? t.adaptWhat : t.needsWriter}</p>
        {making?.what === 'names' && <progress value={making.part} max={1} aria-label={t.adapt} />}
        <ol className="chapters">{rows.map((r, i) => (
          <li key={i}><span>{r.title}</span>
            {r.state === 'done' ? <><button type="button" onClick={() => mp3(i)}>MP3 {clock(r.seconds)}</button><button type="button" disabled={busy} onClick={() => chapters([i], true)} aria-label={`${t.again}: ${r.title}`} title={t.again}>↻</button></> : r.state === 'going' ? <progress value={r.part} max={1} aria-label={r.title} /> : <button type="button" disabled={busy} onClick={() => chapters([i])}>{t.recordOne}</button>}
          </li>))}</ol>
      </>}
      <p role="status">{said}</p>
    </section>
  )
}
