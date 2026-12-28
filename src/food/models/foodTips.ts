import { Tip } from '../../domain/settings/models/onboarding';
import { Meals } from '../../domain/food/models/meals';
import type { FoodEntry, Meal } from '../../domain/food/models/foodEntry';
import { t } from '@shared/i18n/i18n';

/** Null where there's nothing to point at. */
export function foodTipTargets(input: {
  editable: boolean;
  foodLog: readonly FoodEntry[];
  skippedMeals: readonly Meal[];
}): { skipMeal: Meal | null; firstFoodId: string | null } {
  if (!input.editable) return { skipMeal: null, firstFoodId: null };
  const skipMeal =
    Meals.CORE.find(
      (meal) =>
        !input.skippedMeals.includes(meal) &&
        !input.foodLog.some((f) => f.meal === meal),
    ) ?? null;
  const first = Meals.OPTIONS.map(({ key }) =>
    input.foodLog.find((f) => f.meal === key),
  ).find(Boolean);
  return { skipMeal, firstFoodId: first?.id ?? null };
}

/** `when` is "today" or "yesterday", as the skip row words it. */
export function foodTipText(
  tip: Tip,
  mealName: string,
  when = 'today',
): { lead: string; rest: string } {
  switch (tip) {
    case Tip.FoodSkipMeal:
      return {
        lead: t('food.foodTips.noCountsTowardA', { mealName, when }),
        rest: t('food.foodTips.aFullLogMeans'),
      };
    default:
      return {
        lead: t('food.foodTips.swipeAFoodLeft'),
        rest: t('food.foodTips.tapItToEdit'),
      };
  }
}
