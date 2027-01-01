import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend, type Backend } from '../../BackendContext';
import { RemountMemory } from '@shared/state/remountMemory';
import { dayKey } from '@shared/utils/date';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { FoodProvider, useFood } from '../food/FoodContext';
import { SavedMealsProvider, useSavedMeals } from './SavedMealsContext';
import {
  itemsToEntries,
  snapshotItems,
  type SavedMealItem,
} from './models/savedMeals';
import { isDraftDirty, LineProblem } from './models/mealDraft';
import { type FoodEntry, Meal } from '../food/models/foodEntry';
import { WaypointSource } from '../waypoints/models/waypoint';

const entry = (name: string, over: Partial<FoodEntry> = {}): FoodEntry => ({
  id: `id-${name}`,
  name,
  meal: Meal.Breakfast,
  servings: 1,
  servingLabel: '1 serving',
  calories: 100,
  protein: 5,
  carbs: 10,
  fat: 2,
  tier: 1,
  ...over,
});

async function setup(backend: Backend = createMemoryBackend()) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <WaypointsProvider repo={backend.waypoints}>
      <FoodProvider repo={backend.food}>
        <SavedMealsProvider repo={backend.savedMeals}>
          {children}
        </SavedMealsProvider>
      </FoodProvider>
    </WaypointsProvider>
  );
  const hook = renderHook(
    () => ({ saved: useSavedMeals(), food: useFood(), points: useWaypoints() }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.saved.ready).toBe(true);
    expect(hook.result.current.food.ready).toBe(true);
    expect(hook.result.current.points.ready).toBe(true);
  });
  return { ...hook, backend };
}

describe('saving meals', () => {
  it('saves entries as a named meal, sorted by name, and persists it', async () => {
    const { result, backend } = await setup();
    let outcome: ReturnType<typeof result.current.saved.saveMeal> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveMeal('  Usual   breakfast ', [
        entry('Oats'),
        entry('Banana'),
      ]);
      result.current.saved.saveMeal('Big salad', [entry('Lettuce')]);
    });
    expect(outcome).toMatchObject({ ok: true, replaced: false });
    expect(result.current.saved.meals.map((m) => m.name)).toEqual([
      'Big salad',
      'Usual breakfast',
    ]);
    const stored = await backend.savedMeals.list();
    expect(
      stored
        .find((m) => m.name === 'Usual breakfast')
        ?.items.map((i) => i.name),
    ).toEqual(['Oats', 'Banana']);
  });

  it('replaces a meal with the same name (ignoring case), keeping its id', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Lunch', [entry('Soup')]);
    });
    const id = result.current.saved.meals[0].id;

    let outcome: ReturnType<typeof result.current.saved.saveMeal> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveMeal('lunch', [
        entry('Sandwich'),
        entry('Apple'),
      ]);
    });
    expect(outcome).toMatchObject({ ok: true, replaced: true });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0].id).toBe(id);
    expect(result.current.saved.meals[0].items.map((i) => i.name)).toEqual([
      'Sandwich',
      'Apple',
    ]);
    expect((await backend.savedMeals.list())[0].items).toHaveLength(2);
  });

  it('never replaces a recipe with one day of foods', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveRecipe(
        'Chili',
        { ...entry('Chili'), servingLabel: 'whole batch' },
        8,
      );
    });
    let outcome: ReturnType<typeof result.current.saved.saveMeal> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveMeal('chili', [entry('Soup')]);
    });
    expect(outcome).toMatchObject({ ok: false });
    expect(result.current.saved.meals[0].servings).toBe(8);
  });

  it('refuses a blank name or an empty meal', async () => {
    const { result } = await setup();
    let a, b;
    await act(async () => {
      a = result.current.saved.saveMeal('   ', [entry('Oats')]);
      b = result.current.saved.saveMeal('Empty', []);
    });
    expect(a).toMatchObject({ ok: false });
    expect(b).toMatchObject({ ok: false });
    expect(result.current.saved.meals).toEqual([]);
  });
});

describe('renaming and deleting', () => {
  it('renames, but not onto another meal’s name', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Breakfast A', [entry('Oats')]);
      result.current.saved.saveMeal('Breakfast B', [entry('Eggs')]);
    });
    const a = result.current.saved.meals.find((m) => m.name === 'Breakfast A')!;

    let error: string | null = 'unset';
    await act(async () => {
      error = result.current.saved.renameMeal(a.id, 'breakfast b');
    });
    expect(error).toMatch(/already have/);

    await act(async () => {
      error = result.current.saved.renameMeal(a.id, 'Porridge');
    });
    expect(error).toBeNull();
    expect(result.current.saved.meals.map((m) => m.name)).toEqual([
      'Breakfast B',
      'Porridge',
    ]);
    expect((await backend.savedMeals.list()).map((m) => m.name).sort()).toEqual(
      ['Breakfast B', 'Porridge'],
    );
  });

  it('allows changing only the case of its own name', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('lunch', [entry('Soup')]);
    });
    let error: string | null = 'unset';
    await act(async () => {
      error = result.current.saved.renameMeal(
        result.current.saved.meals[0].id,
        'Lunch',
      );
    });
    expect(error).toBeNull();
    expect(result.current.saved.meals[0].name).toBe('Lunch');
  });

  it('deletes a meal from the list and the store', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Lunch', [entry('Soup')]);
    });
    await act(async () =>
      result.current.saved.deleteMeal(result.current.saved.meals[0].id),
    );
    expect(result.current.saved.meals).toEqual([]);
    expect(await backend.savedMeals.list()).toEqual([]);
  });
});

describe('adding a saved meal to the log', () => {
  it('adds every item, with its portion, to the chosen meal, and persists them', async () => {
    const { result, backend } = await setup();
    // Start from a clean log so counts are exact.
    await act(async () => {
      result.current.food.foodLog.forEach((f) =>
        result.current.food.removeFoodEntry(f.id),
      );
    });
    await act(async () => {
      result.current.saved.saveMeal('Usual', [
        entry('Oats', { servingLabel: '40 g', calories: 150 }),
        entry('Banana', { servingLabel: '1 medium (118 g)', calories: 105 }),
      ]);
    });
    const meal = result.current.saved.meals[0];

    await act(async () => {
      result.current.food.addFoodEntries(
        itemsToEntries(meal.items, Meal.Lunch),
      );
    });
    const lunch = result.current.food.foodLog.filter(
      (f) => f.meal === Meal.Lunch,
    );
    expect(lunch.map((f) => [f.name, f.servingLabel, f.calories])).toEqual([
      ['Oats', '40 g', 150],
      ['Banana', '1 medium (118 g)', 105],
    ]);
    expect(new Set(lunch.map((f) => f.id)).size).toBe(2);
    expect(
      (await backend.food.load(dayKey())).filter((f) => f.meal === Meal.Lunch),
    ).toHaveLength(2);
  });

  it('earns the meals bonus once when a saved meal completes the day', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.food.foodLog.forEach((f) =>
        result.current.food.removeFoodEntry(f.id),
      );
    });
    const before = result.current.points.waypoints;

    // One saved meal holding a food, added to each core meal in turn.
    await act(async () => {
      result.current.saved.saveMeal('Basics', [entry('Toast')]);
    });
    const meal = result.current.saved.meals[0];
    await act(async () => {
      [Meal.Breakfast, Meal.Lunch, Meal.Dinner].forEach((m) =>
        result.current.food.addFoodEntries(itemsToEntries(meal.items, m)),
      );
    });
    // The all-meals bonus, once, plus 5 for each meal that has food in it.
    expect(result.current.points.waypoints).toBe(before + 15 + 3 * 5);
    expect(
      result.current.points.celebrations.filter(
        (c) => c.source === WaypointSource.Meals,
      ),
    ).toHaveLength(1);
  });
});

const item = (name: string, over: Partial<FoodEntry> = {}) =>
  snapshotItems([entry(name, over)])[0];

describe('building a meal from scratch', () => {
  it('collects foods in a draft, then saves it as a new meal', async () => {
    const { result, backend } = await setup();
    act(() => result.current.saved.startDraft());
    expect(result.current.saved.draft).toMatchObject({
      id: null,
      name: '',
      items: [],
    });

    act(() => {
      result.current.saved.setDraftName('  Post-run  snack ');
      result.current.saved.addDraftItem(
        item('Banana', { servingLabel: '1 medium (118 g)' }),
      );
      result.current.saved.addDraftItem(item('Yogurt'));
    });

    let outcome:
      ReturnType<typeof result.current.saved.commitDraft> | undefined;
    await act(async () => {
      outcome = result.current.saved.commitDraft();
    });
    expect(outcome).toMatchObject({ ok: true, created: true });
    expect(result.current.saved.draft).toBeNull();
    expect(result.current.saved.meals.map((m) => m.name)).toEqual([
      'Post-run snack',
    ]);
    const stored = await backend.savedMeals.list();
    expect(stored[0].items.map((i) => [i.name, i.servingLabel])).toEqual([
      ['Banana', '1 medium (118 g)'],
      ['Yogurt', '1 serving'],
    ]);
  });

  it('will not save without a name, without foods, or under a name in use', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Lunch', [entry('Soup')]);
    });
    act(() => result.current.saved.startDraft());

    let outcome:
      ReturnType<typeof result.current.saved.commitDraft> | undefined;
    await act(async () => {
      outcome = result.current.saved.commitDraft();
    });
    expect(outcome).toMatchObject({ ok: false });

    act(() => {
      result.current.saved.setDraftName('lunch');
      result.current.saved.addDraftItem(item('Sandwich'));
    });
    await act(async () => {
      outcome = result.current.saved.commitDraft();
    });
    expect(outcome).toMatchObject({ ok: false });
    expect((outcome as { error: string }).error).toMatch(/already have/);
    expect(result.current.saved.draft).not.toBeNull(); // still open to fix
    expect(result.current.saved.meals).toHaveLength(1);
  });

  it('keeps the draft through a remount under the same person', async () => {
    RemountMemory.ownedBy('a');
    const first = await setup();
    act(() => first.result.current.saved.startDraft());
    act(() => first.result.current.saved.setDraftName('Snack'));
    first.unmount();

    const { result } = await setup();
    expect(result.current.saved.draft).toMatchObject({ name: 'Snack' });
    act(() => result.current.saved.discardDraft());
  });

  it('discarding leaves the meals alone', async () => {
    const { result } = await setup();
    act(() => {
      result.current.saved.startDraft();
      result.current.saved.setDraftName('Nope');
      result.current.saved.addDraftItem(item('Toast'));
    });
    act(() => result.current.saved.discardDraft());
    expect(result.current.saved.draft).toBeNull();
    expect(result.current.saved.meals).toEqual([]);
  });
});

describe('editing a saved meal', () => {
  type Result = Awaited<ReturnType<typeof setup>>['result'];
  const saveTwoFoods = async (result: Result) => {
    await act(async () => {
      result.current.saved.saveMeal('Usual', [entry('Oats'), entry('Banana')]);
    });
    return result.current.saved.meals[0];
  };

  it('changes portions, removes and adds foods, and keeps the meal id', async () => {
    const { result, backend } = await setup();
    const original = await saveTwoFoods(result);

    act(() => {
      result.current.saved.startDraft(original.id);
      result.current.saved.stepDraftItem(0, 0.5);
      result.current.saved.removeDraftItem(1);
      result.current.saved.addDraftItem(item('Coffee'));
    });
    expect(
      result.current.saved.draft?.items.map((i) => [i.name, i.servings]),
    ).toEqual([
      ['Oats', 1.5],
      ['Coffee', 1],
    ]);
    // The saved meal is untouched until the draft is committed.
    expect(result.current.saved.meals[0].items.map((i) => i.name)).toEqual([
      'Oats',
      'Banana',
    ]);

    let outcome:
      ReturnType<typeof result.current.saved.commitDraft> | undefined;
    await act(async () => {
      outcome = result.current.saved.commitDraft();
    });
    expect(outcome).toMatchObject({ ok: true, created: false });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0].id).toBe(original.id);
    expect(
      result.current.saved.meals[0].items.map((i) => [i.name, i.servings]),
    ).toEqual([
      ['Oats', 1.5],
      ['Coffee', 1],
    ]);
    expect((await backend.savedMeals.list())[0].items).toHaveLength(2);
  });

  it('can rename while editing, and discarding changes nothing', async () => {
    const { result } = await setup();
    const original = await saveTwoFoods(result);
    act(() => {
      result.current.saved.startDraft(original.id);
      result.current.saved.setDraftName('Big breakfast');
      result.current.saved.removeDraftItem(0);
    });
    act(() => result.current.saved.discardDraft());
    expect(result.current.saved.meals[0]).toMatchObject({ name: 'Usual' });
    expect(result.current.saved.meals[0].items).toHaveLength(2);

    act(() => {
      result.current.saved.startDraft(original.id);
      result.current.saved.setDraftName('Big breakfast');
    });
    await act(async () => {
      result.current.saved.commitDraft();
    });
    expect(result.current.saved.meals[0].name).toBe('Big breakfast');
  });
});

describe('servings', () => {
  it('a saved meal makes one serving, and once a recipe it is not saved over', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Chili', [entry('Beef'), entry('Beans')]);
    });
    const id = result.current.saved.meals[0].id;
    expect(result.current.saved.meals[0].servings).toBe(1);

    // Made a recipe in the meal editor.
    act(() => result.current.saved.startDraft(id));
    act(() => result.current.saved.setDraftServings(8));
    await act(async () => {
      result.current.saved.commitDraft();
    });
    expect(result.current.saved.meals[0].servings).toBe(8);

    let outcome: ReturnType<typeof result.current.saved.saveMeal> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveMeal('chili', [entry('Beef')]);
    });
    expect(outcome).toMatchObject({ ok: false });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0].servings).toBe(8);
    expect(result.current.saved.meals[0].items).toHaveLength(2);
  });

  it('saves a day’s foods as a recipe that makes several servings', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.saved.saveMeal(
        'Chili',
        [entry('Beef'), entry('Beans')],
        6,
      );
    });
    expect(result.current.saved.meals[0].servings).toBe(6);
    expect((await backend.savedMeals.list())[0].servings).toBe(6);
  });

  it('replaces a recipe with another recipe, keeping its id', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Chili', [entry('Beef')], 6);
    });
    const id = result.current.saved.meals[0].id;
    let outcome: ReturnType<typeof result.current.saved.saveMeal> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveMeal(
        'chili',
        [entry('Beef'), entry('Beans')],
        8,
      );
    });
    expect(outcome).toMatchObject({ ok: true, replaced: true });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0]).toMatchObject({ id, servings: 8 });
    expect(result.current.saved.meals[0].items).toHaveLength(2);
  });

  it('changes the servings in a draft, which then counts as changed and is saved with it', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Chili', [entry('Beef')]);
    });
    const id = result.current.saved.meals[0].id;
    act(() => result.current.saved.startDraft(id));
    expect(isDraftDirty(result.current.saved.draft!)).toBe(false);
    act(() => result.current.saved.setDraftServings(6));
    expect(result.current.saved.draft?.servings).toBe(6);
    expect(isDraftDirty(result.current.saved.draft!)).toBe(true);
    await act(async () => {
      result.current.saved.commitDraft();
    });
    expect(result.current.saved.meals[0].servings).toBe(6);
    expect((await backend.savedMeals.list())[0].servings).toBe(6);
  });

  it('keeps servings whole and between 1 and 100', async () => {
    const { result } = await setup();
    act(() => {
      result.current.saved.startDraft();
      result.current.saved.setDraftServings(0);
    });
    expect(result.current.saved.draft?.servings).toBe(1);
    act(() => result.current.saved.setDraftServings(250));
    expect(result.current.saved.draft?.servings).toBe(100);
    act(() => result.current.saved.setDraftServings(2.6));
    expect(result.current.saved.draft?.servings).toBe(3);
  });
});

describe('logging a saved meal at a different size', () => {
  it('adds every item scaled, and leaves the saved meal unchanged', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.food.foodLog.forEach((f) =>
        result.current.food.removeFoodEntry(f.id),
      );
    });
    await act(async () => {
      result.current.saved.saveMeal('Usual', [
        entry('Oats', { servings: 1, calories: 150 }),
        entry('Banana', { servings: 2, calories: 100 }),
      ]);
    });
    const meal = result.current.saved.meals[0];
    await act(async () => {
      result.current.food.addFoodEntries(
        itemsToEntries(meal.items, Meal.Lunch, 0.5),
      );
    });
    const lunch = result.current.food.foodLog.filter(
      (f) => f.meal === Meal.Lunch,
    );
    expect(lunch.map((f) => [f.name, f.servings])).toEqual([
      ['Oats', 0.5],
      ['Banana', 1],
    ]);
    expect(result.current.saved.meals[0].items.map((i) => i.servings)).toEqual([
      1, 2,
    ]);
  });
});

describe('quick successive saves', () => {
  it('treats two saves of the same name in one moment as one meal', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('Lunch', [entry('Soup')]);
      result.current.saved.saveMeal('lunch', [entry('Sandwich')]);
    });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0].items.map((i) => i.name)).toEqual([
      'Sandwich',
    ]);
  });
});

describe('saving a homemade batch as a recipe', () => {
  const batch = {
    name: 'Chili',
    servings: 1,
    servingLabel: 'whole batch',
    calories: 2400,
    protein: 160,
    carbs: 200,
    fat: 96,
    tier: 1 as const,
  };

  it('saves one item for the batch, making that many servings, and persists it', async () => {
    const { result, backend } = await setup();
    await act(async () => {
      expect(result.current.saved.saveRecipe(' Chili ', batch, 8).ok).toBe(
        true,
      );
    });
    const [meal] = result.current.saved.meals;
    expect(meal).toMatchObject({ name: 'Chili', servings: 8, items: [batch] });
    await waitFor(async () =>
      expect(await backend.savedMeals.list()).toHaveLength(1),
    );
  });

  it('never replaces a meal of the same name', async () => {
    const { result } = await setup();
    await act(async () => {
      result.current.saved.saveMeal('chili', [entry('Beans')]);
    });
    let outcome: ReturnType<typeof result.current.saved.saveRecipe> | undefined;
    await act(async () => {
      outcome = result.current.saved.saveRecipe('Chili', batch, 8);
    });
    expect(outcome).toMatchObject({ ok: false });
    expect(result.current.saved.meals).toHaveLength(1);
    expect(result.current.saved.meals[0].servings).toBe(1);
  });
});

describe('finishing a pasted meal', () => {
  const pasted = (name: string): SavedMealItem => ({
    name,
    servings: 1,
    servingLabel: '30 g',
    calories: 100,
    protein: 1,
    carbs: 1,
    fat: 1,
    tier: 1,
    tierOverridden: false,
  });

  it('adds a line with the type picked for it, and swaps a food in place', async () => {
    const { result } = await setup();
    const line = {
      text: '2 tbsp mayonnaise',
      reason: LineProblem.NoType,
      item: pasted('Mayonnaise'),
    };
    act(() =>
      result.current.saved.startPastedDraft({
        name: 'Sauce',
        servings: 1,
        items: [],
        unread: [line],
      }),
    );
    act(() => result.current.saved.typeLine(line, 3));
    expect(result.current.saved.draft?.unread).toEqual([]);
    expect(result.current.saved.draft?.items).toMatchObject([
      { name: 'Mayonnaise', tier: 3, pastedLine: line.text },
    ]);

    act(() => result.current.saved.swapDraftItem(0));
    expect(result.current.saved.fixingText).toBe(line.text);
    act(() => result.current.saved.addDraftItem(pasted('Yogurt')));
    expect(result.current.saved.draft?.items).toMatchObject([
      { name: 'Yogurt', pastedLine: line.text },
    ]);
    expect(result.current.saved.fixingText).toBeUndefined();
  });
});
