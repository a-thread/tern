import type { CommonFoodIndex } from '@/domain/common-foods/models/commonFoods';
import { amountOf } from '@/domain/food/models/measure';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import type { SavedMealItem } from '@/domain/saved-meals/models/savedMeals';
import type { Units } from '@shared/utils/units';
import { fittingFoods } from './fittingFoods';
import type { IngredientLine } from './ingredientLine';
import { drained, fromCan } from './lineClues';
import { onLineAmount } from './onLineAmount';
import { pickMeasure } from './pickMeasure';

export function matchIngredients(
  lines: IngredientLine[],
  index: CommonFoodIndex,
  { units, showTiers }: { units: Units; showTiers: boolean },
): { items: SavedMealItem[]; unread: UnreadLine[] } {
  const items: SavedMealItem[] = [];
  const unread: UnreadLine[] = [];
  for (const read of lines) {
    const line = drained(read);
    // Asked of the weight as written, before a can's liquid is taken off it.
    const foods = fittingFoods(index, line, fromCan(read));
    if (!foods.found.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.NoMatch,
        query: line.food,
        withLineAmount: (food) => onLineAmount(line, food, index, units),
      });
      continue;
    }
    const asWritten = foods.asWritten.length
      ? foods.asWritten
      : foods.plainly();
    if (!asWritten.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.OnlyCooked,
        result: foods.found[0],
      });
      continue;
    }
    const { result, measure } = pickMeasure(
      index,
      line,
      { ...foods, asWritten },
      units,
    );
    if (!measure) {
      unread.push({ text: line.text, reason: LineProblem.NoAmount, result });
      continue;
    }
    // Food types are asked for, not guessed.
    if (showTiers && result.tier === null) {
      // Opens on the amount that was read.
      const { unit, quantity } = measure;
      unread.push({
        text: line.text,
        reason: LineProblem.NoType,
        result: { ...result, last: { unit, quantity } },
        item: {
          name: result.name,
          ...amountOf(measure),
          tier: 1,
          tierOverridden: false,
        },
      });
      continue;
    }
    items.push({
      name: result.name,
      ...amountOf(measure),
      tier: result.tier ?? 1,
      tierOverridden: false,
      pastedLine: line.text,
    });
  }
  return { items, unread };
}
