import { Meal } from '../../food/models/foodEntry';
import type { MealCheckIn } from './mealCheckIn';

/** A `meal_checkins` row. `meal` stays a string until it's checked against `Meal`. */
export type MealCheckInRow = {
  day: string;
  meal: string;
  fullness: number;
  feeling: number;
  note: string | null;
};

const MEALS: readonly string[] = Object.values(Meal);

export const hasKnownMeal = (row: MealCheckInRow) => MEALS.includes(row.meal);

export const rowToMealCheckIn = (row: MealCheckInRow): MealCheckIn => ({
  day: row.day,
  meal: row.meal as Meal,
  fullness: Number(row.fullness),
  feeling: Number(row.feeling),
  ...(row.note ? { note: row.note } : {}),
});
