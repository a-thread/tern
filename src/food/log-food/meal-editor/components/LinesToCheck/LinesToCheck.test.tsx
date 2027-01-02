import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import {
  SavedMealsProvider,
  useSavedMeals,
} from '@/domain/saved-meals/SavedMealsContext';
import { createMemorySavedMealsRepository } from '@/domain/saved-meals/savedMeals.repository';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import {
  SavedMealLimits,
  type SavedMealItem,
} from '@/domain/saved-meals/models/savedMeals';
import { LinesToCheck } from './LinesToCheck';

jest.mock('@/domain/food/hooks/useFoodDisplay', () => ({
  useFoodDisplay: () => ({ showTiers: true, showTierNumber: true }),
}));

const mayonnaise: SavedMealItem = {
  name: 'Mayonnaise',
  servings: 1,
  servingLabel: '2 tbsp',
  tier: 1,
  calories: 188,
  protein: 0,
  carbs: 0,
  fat: 20,
};
const salt = { text: 'salt', reason: LineProblem.NoAmount };

const onFix = jest.fn();
const meals: { current: ReturnType<typeof useSavedMeals> | null } = {
  current: null,
};

function Grab() {
  meals.current = useSavedMeals();
  return null;
}

async function show(unread: UnreadLine[], items: SavedMealItem[] = []) {
  await render(
    <SavedMealsProvider repo={createMemorySavedMealsRepository()}>
      <Grab />
      <LinesToCheck onFix={onFix} />
    </SavedMealsProvider>,
  );
  await act(async () =>
    meals.current!.startPastedDraft({
      name: '',
      servings: null,
      items,
      unread,
    }),
  );
}

beforeEach(() => jest.clearAllMocks());

it('hands a line over to be finished', async () => {
  await show([salt]);
  await fireEvent.press(screen.getByLabelText('Add salt'));
  expect(onFix).toHaveBeenCalledWith(salt);
});

it('leaves a line out', async () => {
  await show([salt]);
  await fireEvent.press(screen.getByLabelText('Leave out salt'));
  expect(screen.queryByText('salt')).toBeNull();
});

it('adds a line once its type is picked', async () => {
  await show([
    {
      text: '2 tbsp mayonnaise',
      reason: LineProblem.NoType,
      item: mayonnaise,
    },
  ]);
  await fireEvent.press(screen.getByText('Processed'));
  expect(meals.current!.draft?.items.map((i) => [i.name, i.tier])).toEqual([
    ['Mayonnaise', 3],
  ]);
  expect(screen.queryByText('2 tbsp mayonnaise')).toBeNull();
});

it('says the meal is full rather than asking for what can’t be added', async () => {
  await show([salt], Array(SavedMealLimits.MAX_ITEMS).fill(mayonnaise));
  expect(screen.getByText('Meal is full')).toBeTruthy();
  expect(screen.queryByLabelText('Add salt')).toBeNull();
});

it('stops saying so once there is room', async () => {
  await show(
    [],
    Array(SavedMealLimits.MAX_ITEMS + 1).fill({
      ...mayonnaise,
      pastedLine: 'one more',
    }),
  );
  await act(async () => meals.current!.removeDraftItem(0));
  expect(screen.queryByText('Meal is full')).toBeNull();
  expect(screen.getByLabelText('Add one more')).toBeTruthy();
});
