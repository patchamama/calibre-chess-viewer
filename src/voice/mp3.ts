/** Joins recordings in MP3 without decoding them: all of one voice have the same rate, so their frames can follow each other. */
export interface Mp3 { rate: number; channels: number; /** Samples in each frame. */ samples: number; frames: Uint8Array[] }

const RATES = [[11025, 12000, 8000], [], [22050, 24000, 16000], [44100, 48000, 32000]]
const KBPS = { one: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], two: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] }

/** What the four bytes at the start of a frame say, or null when they are not one. */
export function headerOf(b: Uint8Array, at: number) {
  if (b[at] !== 0xff || (b[at + 1] & 0xe6) !== 0xe2) return null
  const version = (b[at + 1] >> 3) & 3
  const kbps = (version === 3 ? KBPS.one : KBPS.two)[b[at + 2] >> 4]
  const rate = RATES[version][(b[at + 2] >> 2) & 3]
  if (!kbps || !rate) return null
  const samples = version === 3 ? 1152 : 576
  const channels = b[at + 3] >> 6 === 3 ? 1 : 2
  return { version, rate, samples, channels, size: Math.floor(((samples / 8) * kbps * 1000) / rate) + ((b[at + 2] >> 1) & 1), side: version === 3 ? (channels === 1 ? 17 : 32) : channels === 1 ? 9 : 17 }
}

export function readMp3(bytes: Uint8Array): Mp3 {
  let at = 0
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) at = 10 + ((bytes[6] & 127) << 21) + ((bytes[7] & 127) << 14) + ((bytes[8] & 127) << 7) + (bytes[9] & 127)
  const out: Mp3 = { rate: 0, channels: 0, samples: 0, frames: [] }
  while (at + 4 <= bytes.length) {
    const h = headerOf(bytes, at)
    if (!h) { at++; continue }
    if (at + h.size > bytes.length) break
    const frame = bytes.subarray(at, at + h.size)
    at += h.size
    if (!out.rate) {
      Object.assign(out, { rate: h.rate, channels: h.channels, samples: h.samples })
      // The first frame may only say how long the file is.
      if (/^(Xing|Info)/.test(String.fromCharCode(...frame.subarray(4 + h.side, 8 + h.side)))) continue
    }
    if (h.rate === out.rate && h.channels === out.channels) out.frames.push(frame)
  }
  if (!out.frames.length) throw new Error('The server did not send an MP3')
  return out
}

export const secondsOf = (m: Mp3) => (m.frames.length * m.samples) / m.rate

/** Frames of silence like those of a recording: one whose parts are all empty. */
export function silence(like: Mp3, seconds: number): Uint8Array[] {
  const from = like.frames[0]
  const h = headerOf(from, 0)!
  const frame = new Uint8Array(h.size)
  frame.set(from.subarray(0, 4))
  // Without a check sum, which would be that of the other frame.
  frame[1] |= 1
  return Array<Uint8Array>(Math.max(0, Math.round((seconds * like.rate) / like.samples))).fill(frame)
}

export function joinMp3(parts: { sound: Mp3; pause: number }[]): Mp3 {
  const [first] = parts
  const { rate, channels, samples } = first.sound
  if (parts.some((p) => p.sound.rate !== rate || p.sound.channels !== channels)) throw new Error('The recordings are of different kinds')
  return { rate, channels, samples, frames: parts.flatMap((p) => [...p.sound.frames, ...silence(p.sound, p.pause)]) }
}

export function bytesOf(m: Mp3): Uint8Array {
  const out = new Uint8Array(m.frames.reduce((n, f) => n + f.length, 0))
  let at = 0
  for (const f of m.frames) { out.set(f, at); at += f.length }
  return out
}
