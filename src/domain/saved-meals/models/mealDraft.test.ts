import { type FoodEntry, Meal } from '../../food/models/foodEntry';
import {
  addItem,
  draftFromPaste,
  draftFromMeal,
  emptyDraft,
  isDraftDirty,
  onAmountOf,
  removeItemAt,
  scaledTotals,
  stepItemServings,
  stepScale,
  validateDraft,
  MealScale,
} from './mealDraft';
import {
  itemsToEntries,
  scaleServings,
  snapshotItems,
  type SavedMeal,
  SavedMealLimits,
} from './savedMeals';
import { amountOf } from '../../food/models/measure';

const item = (name: string, servings = 1, calories = 100) => {
  const entry: FoodEntry = {
    id: name,
    name,
    meal: Meal.Breakfast,
    servings,
    servingLabel: '1 serving',
    calories,
    protein: 5,
    carbs: 10,
    fat: 2,
    tier: 1,
  };
  return snapshotItems([entry])[0];
};

describe('a pasted food that did not fit', () => {
  it('keeps its amount for when there is room', () => {
    const item = {
      name: 'Oats',
      servings: 1,
      servingLabel: '2 cups',
      tier: 1 as const,
      calories: 300,
      protein: 10,
      carbs: 54,
      fat: 6,
      measure: {
        unit: 'cup',
        quantity: 2,
        per100: { calories: 379, protein: 13, carbs: 68, fat: 7 },
        portions: [{ label: 'cup', grams: 80 }],
      },
    };
    const draft = draftFromPaste({
      name: '',
      servings: null,
      items: Array(SavedMealLimits.MAX_ITEMS + 1).fill(item),
      unread: [],
    });
    expect(draft.unread?.[0].result?.last).toEqual({
      unit: 'cup',
      quantity: 2,
    });
  });
});

describe('scaling a whole meal', () => {
  it('multiplies servings without floating-point mess', () => {
    expect(scaleServings(1, 0.5)).toBe(0.5);
    expect(scaleServings(1.5, 0.75)).toBe(1.13);
    expect(scaleServings(2, 1.25)).toBe(2.5);
  });

  it('logs scaled entries and leaves the saved items alone', () => {
    const items = [item('Oats', 1, 150), item('Banana', 2, 100)];
    const entries = itemsToEntries(items, Meal.Lunch, 0.5);
    expect(entries.map((e) => e.servings)).toEqual([0.5, 1]);
    expect(items.map((i) => i.servings)).toEqual([1, 2]);
    expect(itemsToEntries(items, Meal.Lunch).map((e) => e.servings)).toEqual([
      1, 2,
    ]);
  });

  it('steps the scale by a quarter, within limits', () => {
    expect(stepScale(1, 1)).toBe(1.25);
    expect(stepScale(1, -1)).toBe(0.75);
    expect(stepScale(MealScale.MIN, -1)).toBe(MealScale.MIN);
    expect(stepScale(MealScale.MAX, 1)).toBe(MealScale.MAX);
  });

  it('totals at the chosen scale', () => {
    const items = [item('A', 1, 200), item('B', 2, 50)];
    expect(scaledTotals(items, 1).calories).toBe(300);
    expect(scaledTotals(items, 0.5).calories).toBe(150);
    expect(scaledTotals(items, 2).calories).toBe(600);
  });
});

describe('drafts', () => {
  const saved: SavedMeal = {
    id: 'm1',
    name: 'Usual breakfast',
    items: [item('Oats'), item('Banana')],
    servings: 1,
    createdAt: '2026-09-20T00:00:00Z',
  };
  const other: SavedMeal = { ...saved, id: 'm2', name: 'Lunch' };

  it('starts empty for a new meal, and copies an existing one', () => {
    expect(emptyDraft()).toMatchObject({ id: null, name: '', items: [] });
    const d = draftFromMeal(saved);
    expect(d).toMatchObject({ id: 'm1', name: 'Usual breakfast' });
    expect(d.items).toEqual(saved.items);
    expect(d.items).not.toBe(saved.items);
  });

  it('knows whether anything changed', () => {
    const d = draftFromMeal(saved);
    expect(isDraftDirty(d)).toBe(false);
    expect(isDraftDirty({ ...d, name: '  Usual   breakfast ' })).toBe(false);
    expect(isDraftDirty({ ...d, name: 'Big breakfast' })).toBe(true);
    expect(isDraftDirty({ ...d, items: [...d.items, item('Coffee')] })).toBe(
      true,
    );
    expect(isDraftDirty({ ...emptyDraft(), name: 'x' })).toBe(true);
  });

  it('counts a change of servings as a change', () => {
    const d = draftFromMeal(saved);
    expect(d.servings).toBe(1);
    expect(emptyDraft().servings).toBe(1);
    expect(isDraftDirty({ ...d, servings: 8 })).toBe(true);
    expect(
      isDraftDirty({
        ...draftFromMeal({ ...saved, servings: 8 }),
        servings: 8,
      }),
    ).toBe(false);
  });

  it('validates the name, the items and clashes with other meals', () => {
    const d = draftFromMeal(saved);
    expect(validateDraft(d, [saved, other])).toBeNull();
    expect(validateDraft({ ...d, name: ' ' }, [saved])).toMatch(/name/i);
    expect(validateDraft({ ...d, items: [] }, [saved])).toMatch(
      /at least one/i,
    );
    expect(validateDraft({ ...d, name: 'lunch' }, [saved, other])).toMatch(
      /already have/,
    );
    expect(
      validateDraft({ ...emptyDraft(), name: 'Lunch', items: [item('X')] }, [
        other,
      ]),
    ).toMatch(/already have/);
    expect(
      validateDraft({ ...emptyDraft(), name: 'New', items: [item('X')] }, [
        saved,
        other,
      ]),
    ).toBeNull();
  });

  it('adds, removes and adjusts items without changing the original list', () => {
    const items = [item('A'), item('B')];
    expect(addItem(items, item('C')).map((i) => i.name)).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(removeItemAt(items, 0).map((i) => i.name)).toEqual(['B']);
    expect(stepItemServings(items, 1, 0.5)[1].servings).toBe(1.5);
    expect(stepItemServings(items, 1, -5)[1].servings).toBe(0.25); // never below a quarter
    expect(stepItemServings(items, 1, 0.25)[1].servings).toBe(1.25);
    expect(stepItemServings(items, 1, -0.25)[1].servings).toBe(0.75);
    expect(items[1].servings).toBe(1);
  });

  it('stops adding at the item limit', () => {
    const full = Array.from({ length: SavedMealLimits.MAX_ITEMS }, (_, i) =>
      item(`F${i}`),
    );
    expect(addItem(full, item('one more'))).toHaveLength(
      SavedMealLimits.MAX_ITEMS,
    );
  });
});

describe('stepItemServings with a measure', () => {
  const eggs = amountOf({
    per100: { calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
    portions: [{ label: 'large egg', grams: 50 }],
    unit: 'large egg',
    quantity: 2,
  });
  const items = [{ ...item('Eggs'), ...eggs }];

  it('steps a measured item in its own unit and updates its label and calories', () => {
    // Eggs are counted, so they move by quarters.
    const [up] = stepItemServings(items, 0, 0.25);
    expect(up).toMatchObject({
      servings: 1,
      servingLabel: '2.25 large eggs (112.5 g)',
    });
    expect(up.measure?.quantity).toBe(2.25);
    expect(up.calories).toBe(161);
    const [down] = stepItemServings(items, 0, -0.25);
    expect(down.measure?.quantity).toBe(1.75);
  });
});

describe('changing the food of an item', () => {
  const food = {
    id: 'x',
    name: 'Cream',
    servingLabel: '100 g',
    calories: 340,
    protein: 2,
    carbs: 3,
    fat: 36,
    tier: 1 as const,
  };

  it.each(['oz', 'lb', 'cup', null])('keeps an amount in %s', (unit) => {
    const item = {
      name: 'Cream cheese',
      servings: 1,
      servingLabel: '227 g',
      calories: 778,
      protein: 13,
      carbs: 12,
      fat: 76,
      tier: 1 as const,
      tierOverridden: false,
      measure: {
        unit,
        quantity: 2,
        per100: { calories: 343, protein: 6, carbs: 5, fat: 34 },
        portions: [],
      },
    };
    expect(onAmountOf(food, item).last).toEqual({ unit, quantity: 2 });
  });
});
