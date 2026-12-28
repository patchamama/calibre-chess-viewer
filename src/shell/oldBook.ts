import { createContext } from 'react'

/** What is known of the old notation of the open book: how many of its moves were told, or that the reader did not wait for them. */
export const OldBook = createContext<{ told: number; left: number; skipped: boolean; convert: () => void } | null>(null)
