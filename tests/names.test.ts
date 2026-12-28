import { afterEach, describe, expect, it, vi } from 'vitest'
import { askNames, NO_VOICE } from '../src/voice/api'

afterEach(() => vi.unstubAllGlobals())
describe('how foreign words are said', () => {
  it('is asked again without the setting that a model does not know, and keeps only what was asked', async () => {
    const bodies: Record<string, unknown>[] = []
    vi.stubGlobal('fetch', vi.fn(async (_: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body))
      bodies.push(body)
      return 'reasoning_effort' in body ? new Response('unknown parameter', { status: 400 }) : new Response(JSON.stringify({ choices: [{ message: { content: 'Staunton = Stónton\nOther = Oder\nHere you are' } }] }))
    }))
    expect(await askNames({ ...NO_VOICE, url: 'http://x/v1', writes: 'm' }, ['Staunton', 'Morphy'], 'es')).toEqual(['Staunton = Stónton'])
    expect(bodies.map((b) => b.reasoning_effort)).toEqual(['none', undefined])
  })
})
