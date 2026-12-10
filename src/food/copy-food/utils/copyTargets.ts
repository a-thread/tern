import { addDays } from '@shared/utils/date';
import type { FoodEntry, Meal } from '@/domain/food/models/foodEntry';

/** Today through `ahead` days on; the day being copied from only when copying into another meal. */
export function copyTargets(
  from: string,
  today: string,
  ahead: number,
  includeFrom = false,
) {
  const days: string[] = [];
  for (let i = 0; i <= ahead; i++) {
    const day = addDays(today, i);
    if (day !== from || includeFrom) days.push(day);
  }
  return days;
}

/** What the Food page shows for the day (or one meal): planned food only where it can still be eaten or planned. */
export function copySource(
  eaten: FoodEntry[],
  planned: FoodEntry[],
  withPlanned: boolean,
  meal?: Meal,
) {
  const all = withPlanned ? [...eaten, ...planned] : eaten;
  return meal === undefined ? all : all.filter((f) => f.meal === meal);
}
