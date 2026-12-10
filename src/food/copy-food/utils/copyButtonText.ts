import { formatShortDate } from '@shared/utils/date';
import { mealWord } from '@/domain/food/models/meals';
import type { Meal } from '@/domain/food/models/foodEntry';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** What the copy button will do: "Copy dinner to lunch on Dec 10", or a prompt to pick a day. */
export function copyButtonText({
  meal,
  toMeal,
  days,
}: {
  /** The meal being copied; absent when copying a whole day. */
  meal?: Meal;
  toMeal?: Meal;
  days: string[];
}) {
  if (!days.length) return t('food.copyFood.pickADay');
  const one = days.length === 1;
  const day = formatShortDate(days[0]);
  const count = days.length;
  // `count` picks the plural; `days` is what's shown.
  const shown = formatNumber(count);
  if (meal === undefined)
    return one
      ? t('food.copyFood.copyTo', { day })
      : t('food.copyFood.copyToDays', { count, days: shown });
  const from = mealWord(meal);
  if (toMeal === undefined || toMeal === meal)
    return one
      ? t('food.copyFood.copyMealTo', { meal: from, day })
      : t('food.copyFood.copyMealToDays', { meal: from, count, days: shown });
  const into = mealWord(toMeal);
  return one
    ? t('food.copyFood.copyMealIntoOn', { meal: from, toMeal: into, day })
    : t('food.copyFood.copyMealIntoOnDays', {
        meal: from,
        toMeal: into,
        count,
        days: shown,
      });
}
