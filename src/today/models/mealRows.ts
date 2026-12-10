import type { FoodEntry, Meal } from '../../domain/food/models/foodEntry';
import { Meals, mealWord } from '../../domain/food/models/meals';
import { t } from '@shared/i18n/i18n';

/** The first open core meal by name, not by clock (which opened lunch before breakfast was logged); null when all are covered. */
export function nextMeal(
  foodLog: FoodEntry[],
  skippedMeals: readonly Meal[] = [],
): { meal: Meal; title: string; sub: string } | null {
  const missing = Meals.CORE.filter(
    (m) => !skippedMeals.includes(m) && !foodLog.some((f) => f.meal === m),
  );
  if (!missing.length) return null;
  // Skipped meals count, but the row doesn't say "1 of 3 logged" while nothing is.
  const covered = Meals.CORE.length - missing.length;
  const anyLogged = Meals.CORE.some((m) => foodLog.some((f) => f.meal === m));
  return {
    meal: missing[0],
    title: t('today.leftToDo.log', { meal: mealWord(missing[0]) }),
    sub: anyLogged
      ? t('today.leftToDo.ofMealsLogged', {
          covered,
          meals: Meals.CORE.length,
        })
      : t('today.leftToDo.noMealsLoggedYet'),
  };
}

/** The meals logged (in day order) and their calories; null when nothing is logged. */
export function mealsLogged(
  foodLog: FoodEntry[],
): { names: Meal[]; calories: number } | null {
  const names = Meals.ALL.filter((m) => foodLog.some((f) => f.meal === m));
  const calories = foodLog.reduce((sum, f) => sum + f.calories * f.servings, 0);
  return names.length ? { names, calories: Math.round(calories) } : null;
}
