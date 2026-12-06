import { Language } from '@shared/i18n/i18n';
import { SearchLanguage } from './searchLanguage';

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
export function wordsOf(text: string, lang = Language.current): string[] {
  const n = normalizeText(text);
  const one = SearchLanguage.SINGULAR[lang];
  return n ? n.split(' ').map((w) => (w.length > 3 ? one(w) : w)) : [];
}

/** `words` without the fillers ("Mac & Cheese" is "Mac and cheese"), unless that's all there is. */
export function withoutFillers(
  words: string[],
  lang = Language.current,
): string[] {
  const fillers = SearchLanguage.FILLERS[lang];
  const kept = words.filter((w) => !fillers.has(w.toLowerCase()));
  return kept.length ? kept : words;
}

/** The words that decide a match. */
export const keyWords = (text: string, lang = Language.current) =>
  withoutFillers(wordsOf(text, lang), lang);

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
