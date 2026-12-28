import { useCallback, useState } from 'react'
import { voiceFrom, type VoiceSettings } from '../voice/api'

export type VoiceChange = (c: Partial<VoiceSettings>) => void
export function useVoice(): [VoiceSettings, VoiceChange] {
  const [voice, setVoice] = useState(() => voiceFrom(localStorage.getItem('voice')))
  const change = useCallback<VoiceChange>((c) => setVoice((old) => { const next = { ...old, ...c }; localStorage.setItem('voice', JSON.stringify(next)); return next }), [])
  return [voice, change]
}
