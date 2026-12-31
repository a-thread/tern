import { useAward } from '../../waypoints/hooks/useAward';
import { WaypointSource } from '../../waypoints/models/waypoint';
import { type FoodEntry, Meal } from '../models/foodEntry';
import { allMealsLogged } from '../models/meals';

type DayMeals = {
  day: string;
  eaten: FoodEntry[];
  skipped: Meal[];
  /** Whether `eaten` and `skipped` are `day`'s, and the day can still be paid. */
  active: boolean;
  /** Whether the read is in; until then an award is never taken back. */
  complete: boolean;
};

/** Keeps the meal awards in step with the day's log. */
export function useMealAwards({
  day,
  eaten,
  skipped,
  active,
  complete,
}: DayMeals) {
  const award = { day, complete };
  useAward(WaypointSource.Meals, allMealsLogged(eaten, skipped), active, award);

  // Per-meal awards need food; "nothing today" only counts toward all meals.
  useAward(
    WaypointSource.Breakfast,
    eaten.some((f) => f.meal === Meal.Breakfast),
    active,
    award,
  );
  useAward(
    WaypointSource.Lunch,
    eaten.some((f) => f.meal === Meal.Lunch),
    active,
    award,
  );
  useAward(
    WaypointSource.Dinner,
    eaten.some((f) => f.meal === Meal.Dinner),
    active,
    award,
  );
}
