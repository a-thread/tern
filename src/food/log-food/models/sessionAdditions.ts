import { Meals } from '@/domain/food/models/meals';
import type { FoodEntry } from '@/domain/food/models/foodEntry';
import { t } from '@shared/i18n/i18n';

/** Log entries that weren't there when `baseline` (a set of entry ids) was taken. */
export const additionsSince = (
  baseline: ReadonlySet<string>,
  log: FoodEntry[],
): FoodEntry[] => log.filter((f) => !baseline.has(f.id));

/** "Added to Lunch: Oats, Banana (+1 more)"; null when nothing was. */
export function describeAdditions(
  added: FoodEntry[],
  maxNames = 2,
): string | null {
  if (!added.length) return null;
  const names = added.slice(0, maxNames).map((f) => f.name);
  const more = added.length - names.length;
  const list =
    more > 0
      ? t('food.sessionAdditions.andMore', { names: names.join(', '), more })
      : names.join(', ');

  const meals = new Set(added.map((f) => f.meal));
  if (meals.size === 1) {
    const meal = added[0].meal;
    const label = Meals.OPTIONS.find((m) => m.key === meal)?.label ?? meal;
    return t('food.sessionAdditions.addedTo', { label, list });
  }
  return t('food.sessionAdditions.addedFoods', { count: added.length, list });
}
