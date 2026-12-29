import { customFrom, FIRST_CUSTOM, fontOf, SKINS, type Custom, type Mode, type Skin } from '../chess/looks'
import { LETTERS, LINES, MAINS, OLD_STYLES, type Letters, type LineStyle, type MainStyle, type OldStyle } from '../chess/notation'
import { FIRST_MINI, miniFrom, type Mini } from '../chess/mini'
import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { LEVELS, type Level } from '../chess/terms'

export const MODES = ['auto', 'light', 'dark'] as const

/** How the reader wants the study board and the page around it. */
export interface Options {
  skin: Skin
  /** The look that the reader made. */
  custom: Custom
  /** By day, by night, or as the device is. */
  mode: (typeof MODES)[number]
  /** The skin also reaches the text of the book. */
  skinText: boolean
  /** Colours of the squares of the study board; those of the skin when `own` is false. */
  own: boolean
  light: string
  dark: string
  names: boolean
  bar: boolean
  best: boolean
  depth: number
  captured: boolean
  castling: boolean
  /** The arrows go from the end of a game to the next one of the text. */
  across: boolean
  /** The part of the page that the board takes, 0.2 to 0.75. */
  split: number
  /** The same when the board is under the text, on a phone. */
  tall: number
  floating: boolean
  place: { x: number; y: number; width: number; height: number }
  /** How the moves of variations and of the main line are written, and with which letters. */
  lines: LineStyle
  main: MainStyle
  /** The moves of the text are underlined with colours. */
  marks: boolean
  /** The pictures that fill the page are shown at half their size. */
  halve: boolean
  letters: Letters
  /** The moves of a book in the old notation. */
  old: OldStyle
  /** The small boards over the moves. */
  mini: Mini
  /** The words of the dictionary are numbered in the text. */
  terms: Level
}
export const FIRST: Options = { terms: 'off', skin: 'custom', custom: FIRST_CUSTOM, mode: 'auto', skinText: true, own: false, light: '#f0d9b5', dark: '#b58863', names: true, bar: true, best: true, depth: 20, captured: true, castling: true, across: false, split: 0.36, tall: 0.6, floating: false, place: { x: 24, y: 64, width: 380, height: 620 }, lines: 'italic', main: 'bold', marks: true, halve: true, letters: 'asis', old: 'printed', mini: FIRST_MINI }
export const DEPTHS = [10, 14, 18, 20, 22, 25, 30]

const within = (n: unknown, low: number, high: number, or: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : or)

/** The options kept in this browser; what is missing or broken in them is as at first. */
export function optionsFrom(kept: string | null): Options {
  let said: Partial<Options> = {}
  try { said = JSON.parse(kept ?? '{}') ?? {} } catch { /* as at first */ }
  const out = { ...FIRST }
  for (const key of ['skinText', 'own', 'names', 'bar', 'best', 'captured', 'castling', 'across', 'floating', 'marks', 'halve'] as const) if (typeof said[key] === 'boolean') out[key] = said[key]!
  for (const key of ['light', 'dark'] as const) if (/^#[0-9a-f]{6}$/i.test(String(said[key]))) out[key] = said[key]!
  // It was yes or no.
  if (LEVELS.includes(said.terms as Level)) out.terms = said.terms!
  else if ((said.terms as unknown) === true) out.terms = 'all'
  if (SKINS.includes(said.skin as Skin)) out.skin = said.skin!
  if (MODES.includes(said.mode as Options['mode'])) out.mode = said.mode!
  if (LINES.includes(said.lines as LineStyle)) out.lines = said.lines!
  if (MAINS.includes(said.main as MainStyle)) out.main = said.main!
  if (typeof said.letters === 'string' && Object.hasOwn(LETTERS, said.letters)) out.letters = said.letters
  if (OLD_STYLES.includes(said.old as OldStyle)) out.old = said.old!
  if (DEPTHS.includes(said.depth as number)) out.depth = said.depth!
  out.mini = miniFrom(said.mini)
  out.split = within(said.split, 0.2, 0.75, FIRST.split)
  out.tall = within(said.tall, 0.2, 0.8, FIRST.tall)
  out.custom = customFrom(said.custom)
  // Kept before there was a look of one's own: the new first look and the bold main line take the place of the old first ones.
  if (kept && !said.custom) { if (out.skin === 'classic') out.skin = 'custom'; if (out.main === 'asis') out.main = 'bold' }
  const p = said.place
  out.place = { x: within(p?.x, 0, 10000, FIRST.place.x), y: within(p?.y, 0, 10000, FIRST.place.y), width: within(p?.width, 260, 1200, FIRST.place.width), height: within(p?.height, 240, 1600, FIRST.place.height) }
  return out
}

/** Where a window goes so that its bar can always be reached. */
export const inScreen = (place: Options['place'], width: number, height: number): Options['place'] => {
  const w = Math.min(place.width, width)
  const h = Math.min(place.height, height)
  return { width: w, height: h, x: Math.max(0, Math.min(place.x, width - w)), y: Math.max(0, Math.min(place.y, height - Math.min(h, 80))) }
}

export type Change = (change: Partial<Options>) => void
const night = () => window.matchMedia('(prefers-color-scheme: dark)')
const followNight = (changed: () => void) => { const n = night(); n.addEventListener('change', changed); return () => n.removeEventListener('change', changed) }
export function useOptions(): [Options, Change, Mode] {
  const [options, setOptions] = useState(() => optionsFrom(localStorage.getItem('options')))
  const dark = useSyncExternalStore(followNight, () => night().matches)
  const mode: Mode = options.mode === 'auto' ? (dark ? 'dark' : 'light') : options.mode
  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode
    document.documentElement.dataset.skin = options.skin
    document.documentElement.dataset.lines = options.lines
    document.documentElement.dataset.main = options.main
    const own = options.custom[mode]
    for (const [name, value] of [['--c-page', own.page], ['--c-ink', own.ink], ['--c-accent', own.accent], ['--c-light', options.custom.squares.light], ['--c-dark', options.custom.squares.dark], ['--c-font', fontOf(options.custom.font) || "'Avenir Next', 'Segoe UI', 'Noto Sans', sans-serif"]]) document.documentElement.style.setProperty(name, value)
    const set = (name: string, value: string) => (options.own ? document.documentElement.style.setProperty(name, value) : document.documentElement.style.removeProperty(name))
    set('--light', options.light)
    set('--dark', options.dark)
  }, [mode, options.custom, options.lines, options.main, options.skin, options.own, options.light, options.dark])
  const change = useCallback<Change>((c) => setOptions((old) => {
    const next = { ...old, ...c }
    localStorage.setItem('options', JSON.stringify(next))
    return next
  }), [])
  return [options, change, mode]
}
