import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { createMemoryBackend } from '../../BackendContext';
import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { ToastProvider } from '@shared/state/ToastContext';
import { PlanAhead } from '@shared/models/planAhead';
import {
  ViewedDayProvider,
  useViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey } from '@shared/utils/date';
import { SettingsProvider } from '../settings/SettingsContext';
import { WaypointsProvider, useWaypoints } from '../waypoints/WaypointsContext';
import { WaypointSource } from '../waypoints/models/waypoint';
import { createLocalFoodRepository } from './food.repository.local';
import { FoodProvider, useFood } from './FoodContext';
import { Meal, type NewFoodEntry } from './models/foodEntry';

const today = dayKey();
const ahead = addDays(today, 2);

const oats: NewFoodEntry = {
  name: 'Oats',
  meal: Meal.Breakfast,
  servings: 1,
  servingLabel: '1 cup',
  calories: 300,
  protein: 10,
  carbs: 54,
  fat: 5,
  tier: 1,
};

// The local repository, since the memory one keeps a single day and planning spans several.
async function setup() {
  const backend = createMemoryBackend();
  const food = createLocalFoodRepository(await createMigratedSqlJsDb());
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <ViewedDayProvider>
            <FoodProvider repo={food}>{children}</FoodProvider>
          </ViewedDayProvider>
        </WaypointsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({ food: useFood(), viewed: useViewedDay(), points: useWaypoints() }),
    { wrapper },
  );
  await waitFor(() => {
    expect(hook.result.current.food.ready).toBe(true);
    expect(hook.result.current.points.ready).toBe(true);
  });
  const view = async (day: string) => {
    await act(async () => hook.result.current.viewed.setDay(day));
    await waitFor(() => expect(hook.result.current.food.loadedDay).toBe(day));
  };
  return { ...hook, view, repo: food };
}

const breakfastAward = (
  events: { source: WaypointSource; day: string }[],
  day: string,
) => events.some((e) => e.source === WaypointSource.Breakfast && e.day === day);

describe('undo after moving to another day', () => {
  it('puts the food back on its own day, not the one now shown', async () => {
    const { result, view, repo } = await setup();
    const yesterday = addDays(today, -1);
    await view(yesterday);
    // As a toast's Undo holds them.
    const { addFoodEntry, replaceFoodEntries } = result.current.food;
    await view(today);

    await act(async () => {
      addFoodEntry(oats);
      replaceFoodEntries([], [{ ...oats, name: 'Stew' }]);
    });

    expect(result.current.food.foodLog).toEqual([]);
    expect((await repo.load(yesterday)).map((f) => f.name)).toEqual([
      'Oats',
      'Stew',
    ]);
  });
});

describe('food that was not newly eaten', () => {
  it('is told apart when put back or swapped in', async () => {
    const { result } = await setup();
    const log = () => result.current.food.foodLog;
    await act(async () => result.current.food.addFoodEntry(oats));
    expect(result.current.food.wasPutBack(log()[0].id)).toBe(false);

    await act(async () => result.current.food.removeFoodEntry(log()[0].id));
    await act(async () => result.current.food.restoreFoodEntry(oats));
    expect(result.current.food.wasPutBack(log()[0].id)).toBe(true);

    await act(async () => {
      result.current.food.replaceFoodEntries([log()[0].id], [oats]);
    });
    expect(result.current.food.wasPutBack(log()[0].id)).toBe(true);
  });
});

describe('planning food ahead', () => {
  it('saves food added on a day ahead as planned, apart from what was eaten', async () => {
    const { result, view, repo } = await setup();
    await view(ahead);
    await act(async () => result.current.food.addFoodEntry(oats));
    expect(result.current.food.foodLog).toEqual([]);
    expect(result.current.food.plannedLog).toMatchObject([
      { name: 'Oats', planned: true },
    ]);
    expect(result.current.food.workingLog).toBe(result.current.food.plannedLog);
    await waitFor(async () =>
      expect(await repo.load(ahead)).toMatchObject([{ planned: true }]),
    );
  });

  it('leaves a restored or swapped plan new for the day it is eaten', async () => {
    const { result, view } = await setup();
    await view(ahead);
    const planned = () => result.current.food.plannedLog;
    await act(async () => result.current.food.restoreFoodEntry(oats));
    expect(result.current.food.wasPutBack(planned()[0].id)).toBe(false);

    await act(async () => {
      result.current.food.replaceFoodEntries([planned()[0].id], [oats]);
    });
    expect(result.current.food.wasPutBack(planned()[0].id)).toBe(false);
  });

  it('keeps planned food out of history', async () => {
    const { result, view } = await setup();
    await view(ahead);
    await act(async () => result.current.food.addFoodEntry(oats));
    await waitFor(async () =>
      expect(
        await result.current.food.loadHistory(today, addDays(today, 14)),
      ).toEqual({}),
    );
  });

  it('marks nothing eaten and skips no meal on a day ahead', async () => {
    const { result, view } = await setup();
    await view(ahead);
    await act(async () => result.current.food.addFoodEntry(oats));
    const [planned] = result.current.food.plannedLog;
    await act(async () => {
      result.current.food.markEaten(planned.id);
      result.current.food.setMealSkipped(Meal.Lunch, true);
    });
    expect(result.current.food.plannedLog).toHaveLength(1);
    expect(result.current.food.skippedMeals).toEqual([]);
  });

  it('counts planned food only once it is marked eaten on the day', async () => {
    const { result, repo } = await setup();
    // Planned earlier for today.
    await act(async () =>
      repo.add(today, { ...oats, id: 'planned-oats', planned: true }),
    );
    await act(async () => {
      await result.current.food.reload();
    });
    expect(result.current.food.plannedLog).toHaveLength(1);
    expect(result.current.food.foodLog).toEqual([]);
    expect(breakfastAward(result.current.points.events, today)).toBe(false);

    await act(async () => result.current.food.markEaten('planned-oats'));
    expect(result.current.food.plannedLog).toEqual([]);
    expect(result.current.food.foodLog).toMatchObject([{ name: 'Oats' }]);
    await waitFor(() =>
      expect(breakfastAward(result.current.points.events, today)).toBe(true),
    );
    expect(await result.current.food.loadHistory(today, today)).toMatchObject({
      [today]: [{ name: 'Oats' }],
    });
  });
});

describe('marking a whole meal eaten', () => {
  it("marks only that meal's planned food eaten", async () => {
    const { result, repo } = await setup();
    await act(async () => {
      await repo.add(today, { ...oats, id: 'a', planned: true });
      await repo.add(today, { ...oats, id: 'b', name: 'Tea', planned: true });
      await repo.add(today, {
        ...oats,
        id: 'c',
        name: 'Soup',
        meal: Meal.Lunch,
        planned: true,
      });
    });
    await act(async () => {
      await result.current.food.reload();
    });
    await act(async () => result.current.food.markMealEaten(Meal.Breakfast));
    expect(result.current.food.foodLog.map((f) => f.id).sort()).toEqual([
      'a',
      'b',
    ]);
    expect(result.current.food.plannedLog).toMatchObject([{ id: 'c' }]);
    await waitFor(async () =>
      expect(
        (await repo.load(today)).filter((f) => !f.planned).map((f) => f.id),
      ).toHaveLength(2),
    );
  });

  it('does nothing on a day ahead', async () => {
    const { result, view } = await setup();
    await view(ahead);
    await act(async () => result.current.food.addFoodEntry(oats));
    await act(async () => result.current.food.markMealEaten(Meal.Breakfast));
    expect(result.current.food.plannedLog).toHaveLength(1);
  });
});

describe('copying food to another day', () => {
  it('copies eaten food to a day ahead as a plan, leaving the original', async () => {
    const { result, repo } = await setup();
    await act(async () => result.current.food.addFoodEntry(oats));
    const [eaten] = result.current.food.foodLog;
    let copied: string[] = [];
    await act(async () => {
      copied = result.current.food.copyToDays([eaten], [ahead]);
    });
    expect(copied).toEqual([ahead]);
    await waitFor(async () =>
      expect(await repo.load(ahead)).toMatchObject([
        { name: 'Oats', meal: Meal.Breakfast, planned: true },
      ]),
    );
    const [copy] = await repo.load(ahead);
    expect(copy.id).not.toBe(eaten.id);
    expect(await repo.load(today)).toMatchObject([{ id: eaten.id }]);
    expect((await repo.load(today))[0].planned).toBeFalsy();
  });

  it('copies to today as a plan, so nothing counts until it is marked eaten', async () => {
    const { result, view, repo } = await setup();
    await view(addDays(today, -3));
    const old = { ...oats, id: 'old-oats' };
    await act(async () => {
      result.current.food.copyToDays([old], [today]);
    });
    await waitFor(async () =>
      expect(await repo.load(today)).toMatchObject([{ planned: true }]),
    );
  });

  it('refuses the viewed day, yesterday and days past the planning range', async () => {
    const { result } = await setup();
    const entry = { ...oats, id: 'x' };
    for (const day of [
      today,
      addDays(today, -1),
      addDays(today, PlanAhead.DAYS + 1),
    ])
      expect(result.current.food.copyToDays([entry], [day])).toEqual([]);
    expect(result.current.food.copyToDays([], [ahead])).toEqual([]);
  });

  it('copies to several days at once, once each, skipping any it can not take', async () => {
    const { result, repo } = await setup();
    const entry = { ...oats, id: 'x' };
    const later = addDays(today, 5);
    let copied: string[] = [];
    await act(async () => {
      copied = result.current.food.copyToDays(
        [entry],
        [ahead, later, ahead, addDays(today, -1)],
      );
    });
    expect(copied).toEqual([ahead, later]);
    await waitFor(async () => {
      expect(await repo.load(ahead)).toHaveLength(1);
      expect(await repo.load(later)).toHaveLength(1);
    });
  });

  it('copies into another meal, on the viewed day too, where it shows at once', async () => {
    const { result, repo } = await setup();
    await act(async () => result.current.food.addFoodEntry(oats));
    const [eaten] = result.current.food.foodLog;
    let copied: string[] = [];
    await act(async () => {
      copied = result.current.food.copyToDays(
        [eaten],
        [today, ahead],
        Meal.Lunch,
      );
    });
    expect(copied).toEqual([today, ahead]);
    expect(result.current.food.plannedLog).toMatchObject([
      { name: 'Oats', meal: Meal.Lunch, planned: true },
    ]);
    await waitFor(async () =>
      expect(await repo.load(ahead)).toMatchObject([{ meal: Meal.Lunch }]),
    );
  });

  it('refuses the viewed day when the meal would stay the same', async () => {
    const { result } = await setup();
    const entry = { ...oats, id: 'x' };
    expect(
      result.current.food.copyToDays([entry], [today], Meal.Breakfast),
    ).toEqual([]);
  });

  it('un-marks "nothing today" on a meal that copies land in', async () => {
    const { result, repo } = await setup();
    await act(async () => result.current.food.setMealSkipped(Meal.Lunch, true));
    expect(result.current.food.skippedMeals).toEqual([Meal.Lunch]);
    await act(async () => {
      result.current.food.copyToDays(
        [{ ...oats, id: 'x' }],
        [today],
        Meal.Lunch,
      );
    });
    expect(result.current.food.skippedMeals).toEqual([]);
    await waitFor(async () =>
      expect(await repo.loadSkipped(today)).toEqual([]),
    );
  });
});

describe("today's meal awards", () => {
  const meals = [
    WaypointSource.Breakfast,
    WaypointSource.Lunch,
    WaypointSource.Dinner,
    WaypointSource.Meals,
  ];
  // The sample ledger has other awards today.
  const paid = (events: { source: WaypointSource; day: string }[]) =>
    events
      .filter((e) => e.day === today && meals.includes(e.source))
      .map((e) => e.source)
      .sort();

  it('pays each meal with food in it, and takes the award back once it is removed', async () => {
    const { result } = await setup();
    await act(async () =>
      result.current.food.addFoodEntries([
        oats,
        { ...oats, meal: Meal.Lunch },
        { ...oats, meal: Meal.Dinner },
      ]),
    );
    await waitFor(() =>
      expect(paid(result.current.points.events)).toEqual([...meals].sort()),
    );

    const lunch = result.current.food.foodLog.find(
      (f) => f.meal === Meal.Lunch,
    )!;
    await act(async () => result.current.food.removeFoodEntry(lunch.id));
    await waitFor(() =>
      expect(paid(result.current.points.events)).toEqual(
        [WaypointSource.Breakfast, WaypointSource.Dinner].sort(),
      ),
    );
  });

  it('counts "nothing today" toward all meals, but not as a meal of its own', async () => {
    const { result } = await setup();
    await act(async () => result.current.food.addFoodEntry(oats));
    await act(async () => result.current.food.setMealSkipped(Meal.Lunch, true));
    await act(async () =>
      result.current.food.setMealSkipped(Meal.Dinner, true),
    );
    await waitFor(() =>
      expect(paid(result.current.points.events)).toEqual(
        [WaypointSource.Breakfast, WaypointSource.Meals].sort(),
      ),
    );
  });
});
