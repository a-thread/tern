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
  // Something counted ("1 zucchini") is bought raw, not pickled or canned.
  const raw = (r: SearchResult) => Number(/\braw\b/i.test(detail(r)));
  const ordered =
    line.unit === null
      ? [...asWritten].sort((a, b) => raw(b) - raw(a))
      : asWritten;
  const measured = (usual: boolean, from = ordered) =>
    from.map((result) => ({
      result,
      measure: measureFor(
        line,
        english(result),
        startingMeasure(result, 100, units),
        usual,
      ),
    }));
  const own = measured(false);
  // Another entry of the same food may have the cup this one lacks: "pecans, halves, raw"
  // has only a serving.
  const close = (r: SearchResult) =>
    Math.abs(r.calories - own[0].result.calories) <=
    own[0].result.calories * 0.1;
  const alike = () =>
    /steel[- ]cut|cortada/i.test(line.text)
      ? []
      : findFoods(index, english(own[0].result), line.text).filter(
          (r) => r.name === own[0].result.name && uncooked(r) && close(r),
        );
  return (
    own.find((m) => m.measure) ??
    measured(true).find((m) => m.measure) ??
    (line.quantity === null || flour
      ? undefined
      : (measured(false, alike()).find((m) => m.measure) ??
        measured(true, plainly().filter(close)).find((m) => m.measure))) ??
    own[0]
  );
}
