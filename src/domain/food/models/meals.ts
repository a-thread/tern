import { type FoodEntry, Meal } from './foodEntry';
import { t } from '@shared/i18n/i18n';

/** "lunch", as it reads inside a sentence. */
export const mealWord = (meal: Meal) => t(`domain.mealWord.${meal}`);

export class Meals {
  /** The meals that count toward the "logging all meals" rule. */
  static readonly CORE: Meal[] = [Meal.Breakfast, Meal.Lunch, Meal.Dinner];

  static readonly ALL: Meal[] = [
    Meal.Breakfast,
    Meal.Lunch,
    Meal.Dinner,
    Meal.Snack,
  ];

  static readonly OPTIONS: { key: Meal; label: string }[] = [
    { key: Meal.Breakfast, label: t('domain.meals.breakfast') },
    { key: Meal.Lunch, label: t('domain.meals.lunch') },
    { key: Meal.Dinner, label: t('domain.meals.dinner') },
    { key: Meal.Snack, label: t('domain.meals.snacks') },
  ];
}

/** Logged, or marked "nothing today": a skipped meal counts exactly like a logged one. */
export function mealDone(
  meal: Meal,
  log: FoodEntry[],
  skipped: readonly Meal[] = [],
): boolean {
  return skipped.includes(meal) || log.some((f) => f.meal === meal);
}

export function allMealsLogged(
  log: FoodEntry[],
  skipped: readonly Meal[] = [],
): boolean {
  return Meals.CORE.every((meal) => mealDone(meal, log, skipped));
}

export function mealTotals(log: FoodEntry[], meal: Meal) {
  return log
    .filter((f) => f.meal === meal)
    .reduce((sum, f) => sum + f.calories * f.servings, 0);
}
