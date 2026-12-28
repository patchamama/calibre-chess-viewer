import type { Lang } from './say.js';

/**
 * Words that a Kokoro voice says wrong when they are written as they should be, with other
 * spellings that it says right, best first. In Spanish "jaque" comes out as "jaique": the "a" is
 * so short before "que" that it slides into an "i". Writing the sound twice keeps it open. No
 * spelling is right in every sentence, so a recorder that can listen tries them in this order.
 */
export const VOICE_SPELLINGS: Partial<Record<Lang, Record<string, string[]>>> = {
  es: { jaque: ['jacque', 'jaacque', 'ja que'] },
};

/**
 * Letters that a voice reads with the rules of its own language. The Spanish voices of Kokoro
 * say "sh" as a plain "s" inside a word, before a vowel ("Marshall" → "marsal": the phonemes of espeak and
 * the recordings agree), so there it is written "ch", the nearest sound of Spanish. At the start, at the
 * end and before a consonant they say it right ("Shírov", "Tárrash").
 */
export const VOICE_SOUNDS: Partial<Record<Lang, [RegExp, string][]>> = { es: [[/(?<=\p{L})sh(?:ch(?=[aeiouáéíóú])|(?=[aeiouáéíóú]))/giu, 'ch']] };
const cased = (from: string, to: string) => (from === from.toUpperCase() ? to.toUpperCase() : from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);

const whole = (word: string) => new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'giu');
const count = (text: string, word: string) => [...text.matchAll(whole(word))].length;

/** The ways of writing a sentence for the voice, best first; only one when it has none of those words. */
export function voiceSpellings(printed: string, lang: Lang): string[] {
  const text = (VOICE_SOUNDS[lang] ?? []).reduce((t, [sound, to]) => t.replace(sound, (s) => cased(s, to)), printed);
  const words = Object.entries(VOICE_SPELLINGS[lang] ?? {}).filter(([word]) => count(text, word));
  if (!words.length) return [text];
  const most = Math.max(...words.map(([, ways]) => ways.length));
  return Array.from({ length: most }, (_, i) => words.reduce((said, [word, ways]) =>
    said.replace(whole(word), (w) => { const way = ways[Math.min(i, ways.length - 1)]; return w[0] === w[0].toLowerCase() ? way : way[0].toUpperCase() + way.slice(1); }), text));
}

/** How many of those words were not heard in a recording of the sentence. */
export function wrongWords(text: string, lang: Lang, heard: string): number {
  return Object.keys(VOICE_SPELLINGS[lang] ?? {}).reduce((sum, word) => sum + Math.max(0, count(text, word) - count(heard, word)), 0);
}
