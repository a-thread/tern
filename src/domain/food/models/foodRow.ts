import type { SqlValue } from '@shared/backend/localDb';
import type { FoodEntry, Meal, NewFoodEntry, Tier } from './foodEntry';
import { MeasureShape, parseMeasure } from './measure';

/** A `food_entries` row, as synced with the account. */
export type FoodRow = {
  id: string;
  logged_on: string;
  meal: Meal;
  name: string;
  brand: string | null;
  servings: number | string;
  serving_label: string;
  calories: number | string;
  protein: number | string;
  carbs: number | string;
  fat: number | string;
  tier: number;
  tier_overridden: boolean;
  measure?: unknown;
};

/** The same row as SQLite stores it. */
export type LocalFoodRow = Omit<FoodRow, 'tier_overridden' | 'measure'> & {
  tier_overridden: number;
  measure: string | null;
};

export function rowToFood(row: FoodRow): FoodEntry {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand ?? undefined,
    meal: row.meal,
    servings: Number(row.servings),
    servingLabel: row.serving_label,
    calories: Number(row.calories),
    protein: Number(row.protein),
    carbs: Number(row.carbs),
    fat: Number(row.fat),
    tier: row.tier as Tier,
    tierOverridden: row.tier_overridden || undefined,
    measure: parseMeasure(row.measure),
  };
}

/** Maps only the fields present in `patch`, so a partial update never clobbers the rest. */
export function patchToRow(patch: Partial<NewFoodEntry>) {
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.brand !== undefined) row.brand = patch.brand;
  if (patch.meal !== undefined) row.meal = patch.meal;
  if (patch.servings !== undefined) row.servings = patch.servings;
  if (patch.servingLabel !== undefined) row.serving_label = patch.servingLabel;
  if (patch.calories !== undefined) row.calories = patch.calories;
  if (patch.protein !== undefined) row.protein = patch.protein;
  if (patch.carbs !== undefined) row.carbs = patch.carbs;
  if (patch.fat !== undefined) row.fat = patch.fat;
  if (patch.tier !== undefined) row.tier = patch.tier;
  if (patch.tierOverridden !== undefined)
    row.tier_overridden = patch.tierOverridden;
  if (patch.measure !== undefined)
    row.measure = patch.measure && MeasureShape.stamp(patch.measure);
  return row;
}

// SQLite has no boolean or json: flags are 0/1 and a measure is JSON text.
export const localRowToFood = (row: LocalFoodRow) =>
  rowToFood({
    ...row,
    tier_overridden: row.tier_overridden === 1,
    measure: row.measure === null ? undefined : JSON.parse(row.measure),
  });

export const toLocalValue = (value: unknown): SqlValue => {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'object') return JSON.stringify(value);
  return value as string | number;
};
