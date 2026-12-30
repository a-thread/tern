import { normalizeText, wordsOf } from './foodQuery';
import { SearchLanguage } from './searchLanguage';
import { Language } from '@shared/i18n/i18n';
import type { SearchResult } from '../sources/searchResult';

/** Each searchable word of the food list, with how many foods use it. */
export type Vocabulary = ReadonlyMap<string, number>;

export class Spelling {
  /** Shorter words are too close to each other to guess at. */
  static readonly MIN_LETTERS = 5;
  /**
   * Below this only a doubled, swapped or missing vowel is a slip; anything else makes another
   * word: "ninho" is not "vinho", nor "milka" "milk".
   */
  static readonly MIN_LETTERS_TO_CHANGE = 6;
  /** Brands one slip from a food in some language: "monster" is not "munster". */
  static readonly BRANDS: readonly string[] = ['monster'];
  /**
   * Letters people write for each other by ear. Any other swap usually makes another word, or
   * turns a brand into a food ("snickers" into "sticker").
   */
  static readonly SOUND_ALIKE: readonly string[] = [
    'aeiou',
    'iy',
    'cksqxz',
    'bv',
    'gj',
  ];
}

const soundsAlike = (a: string, b: string) =>
  Spelling.SOUND_ALIKE.some((group) => group.includes(a) && group.includes(b));

const collapseDoubles = (word: string) => word.replace(/(.)\1+/g, '$1');

const isVowel = (letter: string) => 'aeiou'.includes(letter);

/**
 * `a` is one slip from `b`: a letter swapped with its neighbor or a vowel left out; in a `long`
 * word also any letter left out, one added or one sounded out.
 */
function isOneEdit(a: string, b: string, long: boolean): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  // People rarely miss the first letter: "olipop" is not "lollipop".
  if (a.length < b.length)
    return i > 0 && (long || isVowel(b[i])) && a.slice(i) === b.slice(i + 1);
  if (a.length > b.length) {
    if (!long) return false;
    // A last consonant is the next letter of a word still being typed ("goldf"), not a slip.
    if (i === b.length) return isVowel(a[i]);
    return i > 0 && a.slice(i + 1) === b.slice(i);
  }
  if (a[i] === b[i + 1] && a[i + 1] === b[i])
    return a.slice(i + 2) === b.slice(i + 2);
  return long && soundsAlike(a[i], b[i]) && a.slice(i + 1) === b.slice(i + 1);
}

const collapsedWords = new WeakMap<Vocabulary, Map<string, string>>();
function collapsedOf(vocabulary: Vocabulary): Map<string, string> {
  let map = collapsedWords.get(vocabulary);
  if (!map) {
    map = new Map(
      [...vocabulary.keys()]
        .filter((w) => w.length >= Spelling.MIN_LETTERS - 1)
        .map((w) => [w, collapseDoubles(w)]),
    );
    collapsedWords.set(vocabulary, map);
  }
  return map;
}

/** The known word `word` most likely misspells: doubled letters first, then the most used. */
function closest(word: string, vocabulary: Vocabulary): string | undefined {
  const collapsed = collapseDoubles(word);
  const long = word.length >= Spelling.MIN_LETTERS_TO_CHANGE;
  let best: string | undefined;
  let bestScore = 0;
  for (const [known, short] of collapsedOf(vocabulary)) {
    const doubled = short === collapsed;
    if (!doubled && !isOneEdit(word, known, long)) continue;
    const score = vocabulary.get(known)! + (doubled ? 1e6 : 0);
    if (score > bestScore) [best, bestScore] = [known, score];
  }
  return best;
}

const startsAny = (word: string, words: Iterable<string>) => {
  for (const w of words) if (w.startsWith(word)) return true;
  return false;
};

/**
 * The brands of a person's own foods, which aren't misspellings. Not their names: one logged
 * from a misspelled listing would stop the correction for good.
 */
export const ownBrandWords = (foods: SearchResult[]): Set<string> =>
  new Set(foods.flatMap((r) => wordsOf(r.brand ?? '')));

/**
 * `query` with its misspelled words replaced, or null when there's nothing to correct. A word
 * that starts a word of the list, or one of your own `brands`, is left alone.
 */
export function respell(
  query: string,
  vocabulary: Vocabulary,
  brands: ReadonlySet<string> = new Set(),
  lang = Language.current,
): string | null {
  let changed = false;
  const words = normalizeText(
    query.replace(/&/g, ` ${SearchLanguage.AND[lang]} `),
  )
    .split(' ')
    .map((typed) => {
      const [word] = wordsOf(typed, lang);
      if (
        !word ||
        word.length < Spelling.MIN_LETTERS ||
        /\d/.test(word) ||
        startsAny(word, vocabulary.keys()) ||
        startsAny(word, Spelling.BRANDS) ||
        startsAny(word, brands)
      )
        return typed;
      const found = closest(word, vocabulary);
      if (!found) return typed;
      changed = true;
      return found;
    });
  return changed ? words.join(' ') : null;
}
