import {
  hasCommonFood,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import { matchesQuery } from '@/domain/food/models/foodRanking';
import { reword } from '@/domain/food/models/rewording';
import { ownBrandWords, respell } from '@/domain/food/models/spelling';
import type { SearchResult } from '@/domain/food/sources/searchResult';

/** What to search the phone for besides `query` as typed: respelt or reworded, else null. */
export function correctedQuery(
  query: string,
  index: CommonFoodIndex,
  yours: SearchResult[],
): string | null {
  const respelt = respell(query, index.vocabulary, ownBrandWords(yours));
  const finds = (q: string) =>
    hasCommonFood(index, q) || yours.some((r) => matchesQuery(r, q));
  // As typed first: respelling can turn an amount into a food ("porção" into "porco").
  return (
    reword(query, finds) ?? (respelt && reword(respelt, finds)) ?? respelt
  );
}
