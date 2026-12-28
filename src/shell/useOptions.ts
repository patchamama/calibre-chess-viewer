import { FIRST_MINI, miniFrom, type Mini } from '../chess/mini'
import { useCallback, useEffect, useState } from 'react'

export const SKINS = ['classic', 'sketch', 'win95', 'lichess', 'chesscom'] as const
export type Skin = (typeof SKINS)[number]

/** How the reader wants the study board and the page around it. */
export interface Options {
  skin: Skin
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
  /** The part of the page that the board takes, 0.2 to 0.75. */
  split: number
  floating: boolean
  place: { x: number; y: number; width: number; height: number }
  /** The small boards over the moves. */
  mini: Mini
}
export const FIRST: Options = { skin: 'classic', skinText: true, own: false, light: '#f0d9b5', dark: '#b58863', names: true, bar: true, best: true, depth: 20, captured: true, castling: true, split: 0.36, floating: false, place: { x: 24, y: 64, width: 380, height: 620 }, mini: FIRST_MINI }
export const DEPTHS = [10, 14, 18, 20, 22, 25, 30]

const within = (n: unknown, low: number, high: number, or: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : or)

/** The options kept in this browser; what is missing or broken in them is as at first. */
export function optionsFrom(kept: string | null): Options {
  let said: Partial<Options> = {}
  try { said = JSON.parse(kept ?? '{}') ?? {} } catch { /* as at first */ }
  const out = { ...FIRST }
  for (const key of ['skinText', 'own', 'names', 'bar', 'best', 'captured', 'castling', 'floating'] as const) if (typeof said[key] === 'boolean') out[key] = said[key]!
  for (const key of ['light', 'dark'] as const) if (/^#[0-9a-f]{6}$/i.test(String(said[key]))) out[key] = said[key]!
  if (SKINS.includes(said.skin as Skin)) out.skin = said.skin!
  if (DEPTHS.includes(said.depth as number)) out.depth = said.depth!
  out.mini = miniFrom(said.mini)
  out.split = within(said.split, 0.2, 0.75, FIRST.split)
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
export function useOptions(): [Options, Change] {
  const [options, setOptions] = useState(() => optionsFrom(localStorage.getItem('options')))
  useEffect(() => {
    document.documentElement.dataset.skin = options.skin
    const set = (name: string, value: string) => (options.own ? document.documentElement.style.setProperty(name, value) : document.documentElement.style.removeProperty(name))
    set('--light', options.light)
    set('--dark', options.dark)
  }, [options.skin, options.own, options.light, options.dark])
  const change = useCallback<Change>((c) => setOptions((old) => {
    const next = { ...old, ...c }
    localStorage.setItem('options', JSON.stringify(next))
    return next
  }), [])
  return [options, change]
}
