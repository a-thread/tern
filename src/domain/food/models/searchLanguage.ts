import { Lang } from '@shared/i18n/i18n';
import { singular } from './measure';

/** Cuts a normalized Spanish word so singular and plural meet: "limones", "limon" → "limon". */
export function spanishStem(word: string): string {
  const one = word.endsWith('s') ? word.slice(0, -1) : word;
  if (/[aeiou]ce$/.test(one)) return `${one.slice(0, -2)}z`;
  // Drops the "e" a plural adds (panes), so the singular loses it too (postre).
  return /[lnrdjzh]e$/.test(one) ? one.slice(0, -1) : one;
}

/** Cuts a normalized Portuguese word so singular and plural meet: "paes", "pao" → "pao". */
export function portugueseStem(word: string): string {
  if (/(oe|ae|ao)s$/.test(word)) return `${word.slice(0, -3)}ao`;
  if (/[aeou]is$/.test(word)) return `${word.slice(0, -2)}l`;
  if (word.endsWith('ns')) return `${word.slice(0, -2)}m`;
  const one = word.endsWith('s') ? word.slice(0, -1) : word;
  return /[rz]e$/.test(one) ? one.slice(0, -1) : one;
}

/** How search reads each language's words. */
export class SearchLanguage {
  /** Makes a word (longer than three letters) match its plural. */
  static readonly SINGULAR: Record<Lang, (word: string) => string> = {
    [Lang.En]: singular,
    [Lang.Es]: spanishStem,
    [Lang.Pt]: portugueseStem,
  };

  /** Words that never decide a match: "jugo de naranja" is "jugo naranja". Normalized. */
  static readonly FILLERS: Record<Lang, ReadonlySet<string>> = {
    [Lang.En]: new Set(['and', 'or', 'with', 'of', 'the']),
    [Lang.Es]: new Set('y e o u con de del el la los las al a en'.split(' ')),
    [Lang.Pt]: new Set(
      'e ou com de do da dos das o a os as ao em no na nos nas'.split(' '),
    ),
  };

  /** What "&" stands for. */
  static readonly AND: Record<Lang, string> = {
    [Lang.En]: 'and',
    [Lang.Es]: 'y',
    [Lang.Pt]: 'e',
  };

  /** Words that make a name a dish or a mix rather than the food itself. */
  static readonly DISH_WORDS: Record<Lang, readonly string[]> = {
    [Lang.En]: [
      'and',
      'with',
      'sandwich',
      'salad',
      'soup',
      'stew',
      'casserole',
      'sauce',
    ],
    [Lang.Es]: [
      'y',
      'con',
      'sándwich',
      'ensalada',
      'sopa',
      'guiso',
      'cazuela',
      'salsa',
    ],
    [Lang.Pt]: [
      'e',
      'com',
      'sanduíche',
      'salada',
      'sopa',
      'ensopado',
      'caçarola',
      'molho',
    ],
  };
}
