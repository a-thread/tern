import {
  englishNameOf,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import { startingMeasure } from '@/domain/food/models/measure';
import { gramsOf } from '@/domain/food/models/servings';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import type { Units } from '@shared/utils/units';
import type { IngredientLine } from './ingredientLine';
import { measureFor } from './measureFor';

/** A food picked by hand, on the line's amount when it can be counted that way. */
export function onLineAmount(
  line: IngredientLine,
  food: SearchResult,
  index: CommonFoodIndex,
  units: Units,
): SearchResult {
  const grams = gramsOf(food.servingLabel);
  if (grams === null) return food;
  const start = startingMeasure(food, grams, units);
  // Portions and usual weights are keyed by English names.
  const name = englishNameOf(index)(food);
  const measure =
    measureFor(line, name, start) ?? measureFor(line, name, start, true);
  if (!measure) return food;
  const { unit, quantity } = measure;
  return { ...food, last: { unit, quantity } };
}
