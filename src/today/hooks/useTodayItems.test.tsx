import React, { type ReactElement } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../../AppProviders';
import { BackendProvider, createMemoryBackend } from '../../BackendContext';
import { createMemoryFoodRepository } from '../../domain/food/food.repository';
import { createMemoryWeightRepository } from '../../domain/weight/weight.repository';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useMedication } from '../../domain/medication/MedicationContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { Frequency } from '@shared/models/frequency';
import { dayKey } from '@shared/utils/date';
import { type FoodEntry, Meal } from '../../domain/food/models/foodEntry';
import { formatMinutes } from '../../domain/settings/models/reminderTimes';
import { useTodayItems } from './useTodayItems';
import type { TodayActions } from './todayItem';

jest.mock('../../RemindersSync', () => ({ RemindersSync: () => null }));

const med = (id: string, at: number) => ({
  id,
  name: id,
  at,
  frequency: Frequency.Daily,
  weekday: 1,
  remind: false,
});

const plan = (name: string, meal = Meal.Breakfast): FoodEntry => ({
  id: name,
  name,
  meal,
  servings: 1,
  servingLabel: '1 serving',
  calories: 100,
  protein: 1,
  carbs: 1,
  fat: 1,
  tier: 1,
  planned: true,
});

async function setup(planned: FoodEntry[] = []) {
  const backend = {
    ...createMemoryBackend(),
    food: createMemoryFoodRepository([]),
    weight: createMemoryWeightRepository([]),
  };
  for (const entry of planned)
    await backend.food.add(dayKey(new Date()), entry);
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ToastProvider>
      <BackendProvider backend={backend}>
        <AppProviders>{children}</AppProviders>
      </BackendProvider>
    </ToastProvider>
  );
  const hook = renderHook(
    () => ({
      items: useTodayItems(),
      settings: useSettings(),
      meds: useMedication(),
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.meds.ready).toBe(true));
  await act(async () =>
    hook.result.current.settings.updateSettings({
      trackFood: true,
      trackWeight: true,
      weighInFrequency: Frequency.Daily,
      trackWater: true,
      trackMood: true,
      medications: [med('Iron', 1200), med('Vitamin D', 480)],
    }),
  );
  return { ...hook, backend };
}

const todoKeys = (items: ReturnType<typeof useTodayItems>) =>
  items.filter((i) => i.todo).map((i) => i.key);
const doneKeys = (items: ReturnType<typeof useTodayItems>) =>
  items.filter((i) => i.done).map((i) => i.key);

describe('useTodayItems', () => {
  it('orders Left to do by tracker: meals, weight, water, check-in, then each medication by when it is due', async () => {
    const { result } = await setup();
    await waitFor(() =>
      expect(todoKeys(result.current.items)).toEqual([
        'meals',
        'weight',
        'water',
        'check-in',
        'medication-Vitamin D',
        'medication-Iron',
      ]),
    );
  });

  it('keeps the same order once rows move to done', async () => {
    const { result } = await setup();
    await waitFor(() => expect(todoKeys(result.current.items)).toHaveLength(6));
    await act(async () => result.current.meds.setTaken('Iron', true));
    expect(todoKeys(result.current.items)).toEqual([
      'meals',
      'weight',
      'water',
      'check-in',
      'medication-Vitamin D',
    ]);
    // The sample steps may have reached the goal, which sorts last.
    expect(doneKeys(result.current.items).at(0)).toBe('medication-Iron');
  });

  it('asks for each medication by name and due time, with a labelled Mark taken button', async () => {
    const { result } = await setup();
    await waitFor(() => expect(todoKeys(result.current.items)).toHaveLength(6));
    const vitaminD = result.current.items.find(
      (i) => i.key === 'medication-Vitamin D',
    )?.todo;
    expect(vitaminD).toMatchObject({
      title: 'Take Vitamin D',
      sub: `Due ${formatMinutes(480)}`,
    });
    const button = vitaminD?.right as ReactElement<{
      label: string;
      accessibilityLabel: string;
    }>;
    expect(button.props.label).toBe('Mark taken');
    expect(button.props.accessibilityLabel).toBe(
      `Mark Vitamin D due ${formatMinutes(480)} taken`,
    );
  });
});

type Button = ReactElement<{
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}>;

const mealTodo = (items: ReturnType<typeof useTodayItems>) =>
  items.find((i) => i.key === 'meals')?.todo;

describe('planned food on the meal row', () => {
  it('names one planned food and marks it eaten, moving on to the next meal', async () => {
    const { result, backend } = await setup([plan('Oats')]);
    await waitFor(() =>
      expect(mealTodo(result.current.items)).toMatchObject({
        title: 'Log breakfast',
        sub: 'Planned · Oats',
      }),
    );
    const button = mealTodo(result.current.items)?.right as Button;
    expect(button.props.label).toBe('Ate this');
    expect(button.props.accessibilityLabel).toBe('Mark Oats as eaten');

    // The row itself still logs something else.
    const navigate = jest.fn();
    mealTodo(result.current.items)?.onPress?.({
      navigation: { navigate } as unknown as TodayActions['navigation'],
      openWaterSheet: jest.fn(),
    });
    expect(navigate).toHaveBeenCalledWith('LogFood', { meal: Meal.Breakfast });

    await act(async () => button.props.onPress());
    expect(mealTodo(result.current.items)?.title).toBe('Log lunch');
    expect(mealTodo(result.current.items)?.right).toBeUndefined();
    const stored = await backend.food.load(dayKey(new Date()));
    expect(stored.map((f) => Boolean(f.planned))).toEqual([false]);
  });

  it('marks the whole planned meal at once, leaving other meals planned', async () => {
    const { result, backend } = await setup([
      plan('Oats'),
      plan('Tea'),
      plan('Soup', Meal.Lunch),
    ]);
    await waitFor(() =>
      expect(mealTodo(result.current.items)?.sub).toBe('Planned · Oats, Tea'),
    );
    const button = mealTodo(result.current.items)?.right as Button;
    expect(button.props.label).toBe('Ate all');
    expect(button.props.accessibilityLabel).toBe(
      'Mark all planned breakfast as eaten',
    );

    await act(async () => button.props.onPress());
    expect(mealTodo(result.current.items)).toMatchObject({
      title: 'Log lunch',
      sub: 'Planned · Soup',
    });
    const stored = await backend.food.load(dayKey(new Date()));
    expect(stored.filter((f) => f.planned).map((f) => f.name)).toEqual([
      'Soup',
    ]);
  });

  it('offers nothing to mark when the next meal has no plan', async () => {
    const { result } = await setup([plan('Soup', Meal.Lunch)]);
    await waitFor(() =>
      expect(mealTodo(result.current.items)).toMatchObject({
        title: 'Log breakfast',
        sub: 'No meals logged yet',
      }),
    );
    expect(mealTodo(result.current.items)?.right).toBeUndefined();
  });
});
