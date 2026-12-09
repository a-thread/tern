import { patchToRow, rowToFood } from './foodRow';
import { Meal } from './foodEntry';

describe('food row mapping', () => {
  it('maps a database row (numerics may arrive as strings) to a FoodEntry', () => {
    const entry = rowToFood({
      id: 'abc',
      logged_on: '2026-09-18',
      meal: Meal.Lunch,
      name: 'Turkey sandwich',
      brand: null,
      servings: '1.50',
      serving_label: '1 sandwich',
      calories: '460.0',
      protein: 32,
      carbs: 48,
      fat: 14,
      tier: 3,
      tier_overridden: false,
    });
    expect(entry).toMatchObject({
      id: 'abc',
      brand: undefined,
      servings: 1.5,
      calories: 460,
      tier: 3,
      tierOverridden: undefined,
    });
  });

  it('reads fiber, and none (not zero) when the column is empty', () => {
    const row = {
      id: 'abc',
      logged_on: '2026-09-18',
      meal: Meal.Lunch,
      name: 'Oats',
      brand: null,
      servings: 1,
      serving_label: '1 cup',
      calories: 300,
      protein: 10,
      carbs: 54,
      fat: 5,
      tier: 1,
      tier_overridden: false,
    };
    expect(rowToFood({ ...row, fiber: '8.0' }).fiber).toBe(8);
    expect(rowToFood({ ...row, fiber: null })).not.toHaveProperty('fiber');
    expect(rowToFood(row)).not.toHaveProperty('fiber');
    expect(patchToRow({ fiber: 8 })).toEqual({ fiber: 8 });
  });

  it('only writes the fields present in a patch', () => {
    expect(patchToRow({ meal: Meal.Dinner, servings: 2 })).toEqual({
      meal: 'dinner',
      servings: 2,
    });
    expect(patchToRow({})).toEqual({});
  });
});

describe('measure column', () => {
  const measure = {
    per100: { calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
    portions: [{ label: 'large egg', grams: 50 }],
    unit: 'large egg',
    quantity: 2,
  };
  const row = {
    id: 'abc',
    logged_on: '2026-09-18',
    meal: Meal.Breakfast,
    name: 'Egg',
    brand: null,
    servings: 1,
    serving_label: '2 large eggs (100 g)',
    calories: 143,
    protein: 12.6,
    carbs: 0.7,
    fat: 9.5,
    tier: 1,
    tier_overridden: false,
  };

  it('reads a stored measure, and none when there is none', () => {
    expect(rowToFood({ ...row, measure }).measure).toEqual(measure);
    expect(rowToFood(row).measure).toBeUndefined();
  });

  it('writes the measure, with its version, only when the patch has one', () => {
    expect(patchToRow({ measure })).toEqual({ measure: { ...measure, v: 1 } });
    expect(
      rowToFood({ ...row, measure: { ...measure, v: 1 } }).measure,
    ).toEqual(measure);
  });
});
