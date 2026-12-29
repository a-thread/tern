import { commonFoodNamesFor } from '@shared/i18n/content';
import { Lang } from '@shared/i18n/i18n';
import { normalizeText } from '../models/foodQuery';

// Words on packaged foods that the common foods' names don't have.
const PACKAGED_WORDS: Record<Lang, readonly string[]> = {
  [Lang.En]: [],
  [Lang.Es]: [
    'orgánico',
    'orgánica',
    'proteína',
    'lácteo',
    'línea',
    'clásico',
    'clásica',
    'jalapeño',
  ],
  [Lang.Pt]: [
    'orgânico',
    'orgânica',
    'proteína',
    'lácteo',
    'clássico',
    'clássica',
    'zero açúcar',
  ],
};

/** Each spelling without accents with the word it stands for ("pina" → "piña"), from `words`. */
export function accentMap(words: Iterable<string>): Map<string, string> {
  const accented = new Map<string, string>();
  // How often each bare spelling is a word as it stands, less how often it's accented.
  const plainLead = new Map<string, number>();
  for (const text of words)
    for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
      const bare = normalizeText(word);
      if (bare !== word) accented.set(bare, word);
      plainLead.set(
        bare,
        (plainLead.get(bare) ?? 0) + (bare === word ? 1 : -1),
      );
    }
  // "papa" is a word of its own, so it stays; "pao" from "kung pao" doesn't outweigh "pão".
  for (const [bare, lead] of plainLead) if (lead >= 0) accented.delete(bare);
  return accented;
}

/** Puts back accents a person left out, word by word: "pina" is "piña", "platanos" "plátanos". */
export function restoreAccents(text: string, map: Map<string, string>): string {
  return text.replace(/\p{L}+/gu, (word) => {
    const lower = word.toLowerCase();
    if (normalizeText(lower) !== lower) return word;
    const found = map.get(lower);
    if (found) return found;
    // A plural that only adds an "s": "piñas", "plátanos".
    const one = lower.endsWith('s') ? map.get(lower.slice(0, -1)) : undefined;
    return one && /[aeiouáéíóú]$/.test(one) ? `${one}s` : word;
  });
}

const maps = new Map<Lang, Map<string, string>>();

/** The accent map for a language, from the common foods' names and a few packaged-food words. */
export function accentsFor(lang: Lang): Map<string, string> {
  let map = maps.get(lang);
  if (!map) {
    const names = Object.values(commonFoodNamesFor(lang) ?? {});
    map = accentMap([
      ...names.flatMap((n) => [n.name, n.detail ?? '', ...(n.aliases ?? [])]),
      ...PACKAGED_WORDS[lang],
    ]);
    maps.set(lang, map);
  }
  return map;
}
