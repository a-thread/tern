import { singular } from './measure';

/** Lowercase, no accents, punctuation turned to spaces; a possessive closes up: "Ben & Jerry's" → "ben jerrys". */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['‘’](?=s\b)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** The words of a name or a query, normalized and made singular, so "Eggs" and "egg" meet. */
export function wordsOf(text: string): string[] {
  const n = normalizeText(text);
  return n ? n.split(' ').map((w) => (w.length > 3 ? singular(w) : w)) : [];
}

// "Mac and cheese" is also sold as "Mac & Cheese", so these never decide a match.
const FILLER_WORDS = new Set(['and', 'or', 'with', 'of', 'the']);

/** `words` without the fillers, unless that's all there is. */
export function withoutFillers(words: string[]): string[] {
  const kept = words.filter((w) => !FILLER_WORDS.has(w.toLowerCase()));
  return kept.length ? kept : words;
}

/** The words that decide a match. */
export const keyWords = (text: string) => withoutFillers(wordsOf(text));

/**
 * Every query word starts some word of the text ("chick bre" finds "chicken breast"). A word
 * typed twice needs two, so "half and half" isn't just "half".
 */
export function allWordsPrefix(query: string[], words: string[]): boolean {
  return query.every(
    (q) =>
      words.filter((w) => w.startsWith(q)).length >=
      query.filter((other) => other === q).length,
  );
}
