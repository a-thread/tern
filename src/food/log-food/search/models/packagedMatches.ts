import { normalizeText } from '@/domain/food/models/foodQuery';
import { rankFoods, type RankedFood } from '@/domain/food/models/foodRanking';
import { FoodSource } from '@/domain/food/models/foodSource';
import type { SearchResult } from '@/domain/food/sources/searchResult';

/** A search without Plus that the phone couldn't answer: the one time Plus is offered. */
export function isFreeMiss({
  locked,
  searching,
  onPhone,
}: {
  locked: boolean;
  searching: boolean;
  onPhone: number;
}): boolean {
  return locked && searching && !onPhone;
}

/**
 * Ranked as Plus would list them, so the count holds up. A product named only for what was
 * typed (a store, a brand) gives way to one that says more, when there is one.
 */
export function asExamples(
  query: string,
  results: SearchResult[],
): RankedFood[] {
  const ranked = rankFoods(query, [{ from: FoodSource.Off, foods: results }]);
  const typed = normalizeText(query);
  const fuller = ranked.find((r) =>
    normalizeText(r.name).startsWith(`${typed} `),
  );
  if (!fuller || normalizeText(ranked[0].name) !== typed) return ranked;
  return [fuller, ...ranked.filter((r) => r !== fuller)];
}

/** The brand, unless the name already says it in whole words ("Hannaford Eggs"). */
export function unsaidBrand(name: string, brand?: string): string | undefined {
  // Empty for a brand in a script normalizeText drops, which no name has "said".
  const words = normalizeText(brand ?? '');
  return words && ` ${normalizeText(name)} `.includes(` ${words} `)
    ? undefined
    : brand;
}
