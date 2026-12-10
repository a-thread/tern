import type { SqlValue } from '@shared/backend/localDb';
import type { FoodEntry, Meal, NewFoodEntry, Tier } from './foodEntry';
import { brandName } from './foodName';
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
  fiber?: number | string | null;
  tier: number;
  tier_overridden: boolean;
  planned?: boolean;
  measure?: unknown;
};

/** The same row as SQLite stores it. */
export type LocalFoodRow = Omit<
  FoodRow,
  'tier_overridden' | 'planned' | 'measure'
> & {
  tier_overridden: number;
  planned: number;
  measure: string | null;
};

export function rowToFood(row: FoodRow): FoodEntry {
  return {
    id: row.id,
    name: row.name,
    // Earlier versions saved some brands as tags.
    brand: row.brand ? brandName(row.brand) : undefined,
    meal: row.meal,
    servings: Number(row.servings),
    servingLabel: row.serving_label,
    calories: Number(row.calories),
    protein: Number(row.protein),
    carbs: Number(row.carbs),
    fat: Number(row.fat),
    ...(row.fiber != null && { fiber: Number(row.fiber) }),
    tier: row.tier as Tier,
    tierOverridden: row.tier_overridden || undefined,
    planned: row.planned || undefined,
    measure: parseMeasure(row.measure),
  };
}

// Typed by every field, so a new one doesn't compile until it has a column.
const COLUMNS: Record<keyof NewFoodEntry, string> = {
  name: 'name',
  brand: 'brand',
  meal: 'meal',
  servings: 'servings',
  servingLabel: 'serving_label',
  calories: 'calories',
  protein: 'protein',
  carbs: 'carbs',
  fat: 'fat',
  fiber: 'fiber',
  tier: 'tier',
  tierOverridden: 'tier_overridden',
  planned: 'planned',
  measure: 'measure',
};

/** Maps only the fields present in `patch`, so a partial update never clobbers the rest. */
export function patchToRow(patch: Partial<NewFoodEntry>) {
  const row: Record<string, unknown> = {};
  for (const [field, value] of Object.entries(patch)) {
    const column = COLUMNS[field as keyof NewFoodEntry];
    if (column && value !== undefined) row[column] = value;
  }
  if (patch.measure) row.measure = MeasureShape.stamp(patch.measure);
  return row;
}

// SQLite has no boolean or json: flags are 0/1 and a measure is JSON text.
export const localRowToFood = (row: LocalFoodRow) =>
  rowToFood({
    ...row,
    tier_overridden: row.tier_overridden === 1,
    planned: row.planned === 1,
    measure: row.measure === null ? undefined : JSON.parse(row.measure),
  });

export const toLocalValue = (value: unknown): SqlValue => {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'object') return JSON.stringify(value);
  return value as string | number;
};
