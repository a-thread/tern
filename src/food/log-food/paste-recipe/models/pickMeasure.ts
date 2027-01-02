import {
  englishDetailOf,
  englishNameOf,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import { startingMeasure } from '@/domain/food/models/measure';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import type { Units } from '@shared/utils/units';
import { findFoods } from './findFoods';
import type { fittingFoods } from './fittingFoods';
import type { IngredientLine } from './ingredientLine';
import { MatchingRules } from './matchingRules';
import { measureFor } from './measureFor';

/** The first food that can be counted in the line's amount, or the best one with no measure. */
export function pickMeasure(
  index: CommonFoodIndex,
  line: IngredientLine,
  { asWritten, plainly, uncooked, flour }: ReturnType<typeof fittingFoods>,
  units: Units,
) {
  const english = englishNameOf(index);
  const detail = englishDetailOf(index);

  const firstMeasured = (foods: SearchResult[], usual: boolean) => {
    for (const result of foods) {
      const start = startingMeasure(result, 100, units);
      const measure = measureFor(line, english(result), start, usual);
      if (measure) return { result, measure };
    }
    return undefined;
  };

  // Something counted ("1 zucchini") is bought raw, not pickled or canned.
  const raw = (r: SearchResult) =>
    Number(MatchingRules.RAW_ENTRY.test(detail(r)));
  const ordered =
    line.unit === null
      ? [...asWritten].sort((a, b) => raw(b) - raw(a))
      : asWritten;
  const best = ordered[0];

  const similar = (r: SearchResult) =>
    Math.abs(r.calories - best.calories) <=
    best.calories * MatchingRules.SIMILAR_CALORIES;

  // Another entry of the same food may have the cup this one lacks: "pecans, halves, raw"
  // has only a serving.
  const sameFood = () =>
    MatchingRules.STEEL_CUT.test(line.text)
      ? []
      : findFoods(index, english(best), line.text).filter(
          (r) => r.name === best.name && uncooked(r) && similar(r),
        );

  const fromAnotherEntry = () => {
    // A flour's other entries are other flours.
    if (line.quantity === null || flour) return undefined;
    return (
      firstMeasured(sameFood(), false) ??
      firstMeasured(plainly().filter(similar), true)
    );
  };

  return (
    firstMeasured(ordered, false) ??
    firstMeasured(ordered, true) ??
    fromAnotherEntry() ?? { result: best, measure: null }
  );
}
