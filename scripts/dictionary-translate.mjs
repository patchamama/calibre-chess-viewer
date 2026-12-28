/* global AbortSignal, setTimeout */
/**
 * Translates the texts of the dictionary: dictionary/<language>.json, one text for each entry, which can then be put right by hand.
 * What is already translated from the same English text is kept.
 * Needs the environment DICTIONARY_URL, DICTIONARY_KEY, DICTIONARY_WRITER and DICTIONARY_JUDGE (a server that speaks as OpenAI does).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { entriesOf } from './dictionary-read.mjs'

const { DICTIONARY_URL: url, DICTIONARY_KEY: key, DICTIONARY_WRITER: writer, DICTIONARY_JUDGE: judge } = process.env
const NAMES = { es: 'neutral, professional Spanish', de: 'German' }
const all = entriesOf('dictionary')
const ask = async (model, system, user) => {
  // A server that is full is asked again, later and later, for about two hours.
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${url}/chat/completions`, { method: 'POST', signal: AbortSignal.timeout(120_000), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, temperature: 0, ...(/glm/.test(model) ? { chat_template_kwargs: { thinking: false, enable_thinking: false } } : { reasoning_effort: 'none' }), messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) })
      if (!r.ok) throw new Error(String(r.status))
      return (await r.json()).choices[0].message.content.trim()
    } catch { await new Promise((s) => setTimeout(s, Math.min(300_000, 1500 * 2 ** i) * (1 + Math.random() / 4))) }
  }
  throw new Error('No answer')
}
const moves = (s) => (s.match(/\d+\.(\.\.)?\s?\S+|\b[a-h][1-8]\b/g) ?? []).map((m) => m.replace(/[.,;:)]+$/, '')).sort().join()
for (const lang of ['es', 'de']) {
  const file = `dictionary/${lang}.json`
  const had = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const words = all.map((e) => `${e.names.en[0]} = ${e.names[lang][0]}`)
  const out = Object.fromEntries(all.filter((e) => had[e.id]?.en === e.text).map((e) => [e.id, had[e.id]]))
  const todo = all.filter((e) => !out[e.id])
  let n = 0
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (n < todo.length) {
      const e = todo[n++]
      const near = words.filter((w) => new RegExp(`(?<![\\p{L}])${w.split(' = ')[0].replace(/[^\p{L}\p{N}]/gu, '.')}`, 'iu').test(e.text) || w.startsWith(`${e.names.en[0]} =`))
      const system = `You translate a dictionary of chess from English into ${NAMES[lang]}. Write as a chess author who thinks in that language: natural and exact, never word for word. Keep every fact, date and name. Leave moves (4.Ng5, 1...e5, O-O) and squares exactly as they are. Do not say "he" or "she" of a person when the English does not. ${lang === 'es' ? 'Titles of books and foreign words in *asterisks*. White is "las blancas", Black "las negras", quotes are «».' : 'White is "Weiß", Black "Schwarz", quotes are „“.'} Answer with the translation only.\nThe terms to use:\n${near.join('\n')}`
      let said = await ask(writer, system, e.text)
      const check = await ask(judge, `You check a translation of an entry of a chess dictionary into ${NAMES[lang]}. If it is right and natural and uses the correct chess terms, answer exactly OK. If not, answer only with the whole translation put right.`, `${e.names.en[0]} (${e.names[lang][0]})\n\n${e.text}\n\n---\n${said}`)
      const mended = !/^OK\b/.test(check) && check.length > said.length * 0.6 && check.length < said.length * 1.6 && !/\n/.test(check)
      if (mended) said = check
      out[e.id] = { en: e.text, text: said, ...(mended && { mended }), ...(moves(said) !== moves(e.text) && { moves: 'differ' }) }
    }
  }))
  writeFileSync(file, `${JSON.stringify(Object.fromEntries(all.map((e) => [e.id, out[e.id]])), null, 1)}\n`)
  console.log(lang, todo.length, 'translated;', Object.values(out).filter((x) => x.mended).length, 'put right;', Object.entries(out).filter(([, x]) => x.moves).map(([id]) => id).join(' ') || 'all moves the same')
}
