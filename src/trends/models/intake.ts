import {
  dayTotals,
  fiberTotal,
  type FoodEntry,
} from '../../domain/food/models/foodEntry';

export type IntakeAverage = {
  /** How many days with anything logged the averages are over. */
  days: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** Leaves out `today` when other days exist, since it's still in progress. */
export function averageIntake(
  byDay: Record<string, FoodEntry[]>,
  today?: string,
): IntakeAverage | null {
  let keys = Object.keys(byDay).filter((k) => byDay[k].length > 0);
  if (today && keys.length > 1) keys = keys.filter((k) => k !== today);
  if (!keys.length) return null;
  const sum = keys.reduce(
    (acc, k) => {
      const t = dayTotals(byDay[k]);
      return {
        calories: acc.calories + t.calories,
        protein: acc.protein + t.protein,
        carbs: acc.carbs + t.carbs,
        fat: acc.fat + t.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const n = keys.length;
  return {
    days: n,
    calories: Math.round(sum.calories / n),
    protein: Math.round(sum.protein / n),
    carbs: Math.round(sum.carbs / n),
    fat: Math.round(sum.fat / n),
  };
}

/** Fiber a day over the days with food logged, leaving out `today` like `averageIntake`; `complete` is false when any food had no figure. */
export function averageFiber(
  byDay: Record<string, FoodEntry[]>,
  today?: string,
): { grams: number; complete: boolean } | null {
  let keys = Object.keys(byDay).filter((k) => byDay[k].length > 0);
  if (today && keys.length > 1) keys = keys.filter((k) => k !== today);
  if (!keys.length) return null;
  const totals = keys.map((k) => fiberTotal(byDay[k]));
  return {
    grams: totals.reduce((sum, f) => sum + f.grams, 0) / keys.length,
    complete: totals.every((f) => f.complete),
  };
}
