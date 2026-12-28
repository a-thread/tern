import type { CommonFoodNames } from '../../domain/common-foods/models/commonFoods';
import { Lang, Language } from './i18n';
import { portionWords as esPortions } from './es/portionWords';
import { routeStops as esStops } from './es/routeStops';
import { ternFacts as esFacts } from './es/ternFacts';
import { portionWords as ptPortions } from './pt/portionWords';
import { routeStops as ptStops } from './pt/routeStops';
import { ternFacts as ptFacts } from './pt/ternFacts';

/** A stop's words: its name, the line when it's reached, and the facts on its card. */
export type StopText = { name: string; note: string; facts: readonly string[] };

/** Every stop of both routes, by id. */
export type StopTexts = Readonly<Record<string, StopText>>;

class TranslatedContent {
  static readonly FACTS: Partial<Record<Lang, readonly string[]>> = {
    [Lang.Es]: esFacts,
    [Lang.Pt]: ptFacts,
  };
  static readonly STOPS: Partial<Record<Lang, StopTexts>> = {
    [Lang.Es]: esStops,
    [Lang.Pt]: ptStops,
  };
  static readonly PORTIONS: Partial<Record<Lang, PortionWords>> = {
    [Lang.Es]: esPortions,
    [Lang.Pt]: ptPortions,
  };
  // Required when first asked for, not imported: they're large and a phone only ever uses one.
  static readonly FOOD_NAMES: Partial<Record<Lang, () => CommonFoodNames>> = {
    [Lang.Es]: () => require('./es/commonFoodNames.json') as CommonFoodNames,
    [Lang.Pt]: () => require('./pt/commonFoodNames.json') as CommonFoodNames,
  };
}

/** The tern facts in the app's language; each list has the same facts in the same order. */
export const ternFactsFor = (english: readonly string[]): readonly string[] =>
  TranslatedContent.FACTS[Language.current] ?? english;

/** Stops with their words in the app's language; ids, places and distances stay as they are. */
export function inAppLanguage<T extends StopText & { id: string }>(
  stops: T[],
): T[] {
  const text = TranslatedContent.STOPS[Language.current];
  return text ? stops.map((s) => ({ ...s, ...text[s.id] })) : stops;
}

/** Portion words in one language, by the English label a portion is stored with ("large egg"). */
export type PortionWords = {
  /** "cup": one, many, and whether it's feminine, so a size agrees with it. */
  nouns: Readonly<Record<string, readonly [string, string, boolean?]>>;
  /** "large": masculine, feminine, and the plural of each. */
  sizes: Readonly<Record<string, readonly [string, string, string, string]>>;
  /** What follows a comma: "cup, cooked". */
  notes: Readonly<Record<string, string>>;
  /** Whether a count takes the plural. */
  many: (count: number) => boolean;
};

/** Portion words in the language; null in English, where labels show as stored. */
export const portionWordsFor = (lang: Lang): PortionWords | null =>
  TranslatedContent.PORTIONS[lang] ?? null;

/** The common foods' names in the language, by id; null in English. */
export const commonFoodNamesFor = (lang: Lang): CommonFoodNames | null =>
  TranslatedContent.FOOD_NAMES[lang]?.() ?? null;
