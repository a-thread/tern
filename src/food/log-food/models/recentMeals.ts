import { addDays, formatShortDate, weekdayName } from '@shared/utils/date';
import { Meals } from '@/domain/food/models/meals';
import { type FoodEntry, Meal } from '@/domain/food/models/foodEntry';
import {
  snapshotItems,
  type SavedMealItem,
} from '@/domain/saved-meals/models/savedMeals';
import { t } from '@shared/i18n/i18n';

/** A meal you've already logged on some day, ready to log again. */
export type RecentMeal = {
  /** `${day}-${meal}` — stable, so a screen can find it again by id. */
  id: string;
  day: string;
  meal: Meal;
  /** "Yesterday’s dinner" */
  title: string;
  items: SavedMealItem[];
};

/** Latest meal first within a day; snacks last. */
const WITHIN_DAY: Meal[] = [
  Meal.Dinner,
  Meal.Lunch,
  Meal.Breakfast,
  Meal.Snack,
];

const mealLabel = (meal: Meal) =>
  Meals.OPTIONS.find((m) => m.key === meal)?.label ?? meal;

/** "Today" / "Yesterday" / a weekday for the past week; null for anything older. */
function namedDay(day: string, today: string): string | null {
  if (day === today) return t('food.recentMeals.today');
  if (day === addDays(today, -1)) return t('food.recentMeals.yesterday');
  if (day > addDays(today, -7)) return weekdayName(day);
  return null;
}

/** "Today", "Yesterday", "Monday", or "Sep 12". */
export const dayLabel = (day: string, today: string) =>
  namedDay(day, today) ?? formatShortDate(day);

/** "Yesterday’s dinner", or "Dinner · Sep 12" once the day has no name of its own. */
export function recentMealTitle(
  day: string,
  meal: Meal,
  today: string,
): string {
  const named = namedDay(day, today);
  return named
    ? t('food.recentMeals.dayMeal', {
        day: named,
        meal: mealLabel(meal).toLowerCase(),
      })
    : `${mealLabel(meal)} · ${formatShortDate(day)}`;
}

/** Snapshots ready to add again, newest first. */
export function recentMeals(
  byDay: Record<string, FoodEntry[]>,
  options: { today: string; fromDay?: string; limit?: number },
): RecentMeal[] {
  const { today, fromDay, limit = 20 } = options;
  const days = Object.keys(byDay)
    .filter((d) => d <= today && (!fromDay || d >= fromDay))
    .sort()
    .reverse();

  const out: RecentMeal[] = [];
  for (const day of days) {
    for (const meal of WITHIN_DAY) {
      const entries = byDay[day].filter((e) => e.meal === meal);
      if (!entries.length) continue;
      out.push({
        id: `${day}-${meal}`,
        day,
        meal,
        title: recentMealTitle(day, meal, today),
        items: snapshotItems(entries),
      });
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** Meals whose day, meal name or foods contain every word of `query`; all of them when it's blank. */
export function filterRecentMeals(
  meals: RecentMeal[],
  query: string,
): RecentMeal[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return meals;
  return meals.filter((m) => {
    const hay = `${m.title} ${m.items
      .map((i) => `${i.name} ${i.brand ?? ''}`)
      .join(' ')}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
