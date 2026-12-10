import type { Measure } from './measure';

export type Tier = 1 | 2 | 3 | 4;

export enum Meal {
  Breakfast = 'breakfast',
  Lunch = 'lunch',
  Dinner = 'dinner',
  Snack = 'snack',
}

export type FoodEntry = {
  id: string;
  name: string;
  brand?: string;
  meal: Meal;
  servings: number;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Grams per serving; absent when the food had no fiber figure. */
  fiber?: number;
  tier: Tier;
  tierOverridden?: boolean;
  /** Planned ahead and not yet eaten: shown, but counted nowhere until it's marked eaten. */
  planned?: boolean;
  /** How the amount was measured (eggs, cups, grams), when known; older entries have none. */
  measure?: Measure;
};

/** A food entry before it has an id: what a caller hands to be stored. */
export type NewFoodEntry = Omit<FoodEntry, 'id'>;

/** Anything with a per-serving nutrition and a serving count: a log entry or a saved-meal item. */
type Servable = Pick<
  FoodEntry,
  'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'servings'
>;

export function dayTotals(log: Servable[]) {
  return log.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories * f.servings,
      protein: acc.protein + f.protein * f.servings,
      carbs: acc.carbs + f.carbs * f.servings,
      fat: acc.fat + f.fat * f.servings,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Fiber eaten; `complete` is false when some food had no fiber figure, so the total is a floor. */
export function fiberTotal(log: Servable[]) {
  return {
    grams: log.reduce((sum, f) => sum + (f.fiber ?? 0) * f.servings, 0),
    complete: log.every((f) => f.fiber !== undefined),
  };
}
