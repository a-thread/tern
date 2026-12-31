import React, { useEffect } from 'react';
import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@shared/state/ToastContext';
import { AppProviders } from './AppProviders';
import { BackendProvider, createMemoryBackend } from './BackendContext';
import { useFood } from './domain/food/FoodContext';
import { Meal } from './domain/food/models/foodEntry';
import EditFoodEntryScreen from './food/edit-food/EditFoodEntryScreen';
import FoodDetailScreen from './food/log-food/food-detail/FoodDetailScreen';
import ExercisesScreen from './movement/exercises/ExercisesScreen';

jest.mock('./RemindersSync', () => ({ RemindersSync: () => null }));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const navigation = { goBack() {}, navigate() {}, setOptions() {} };

// Sized by the bar, not by weight, so the serving size is typed.
const bar = { name: 'Oat bar', servingLabel: '1 bar', tier: 2, calories: 190 };

const open = (screenToOpen: React.ReactNode) =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <BackendProvider backend={createMemoryBackend()}>
          <AppProviders>{screenToOpen}</AppProviders>
        </BackendProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );

const show = (Screen: React.ComponentType<any>, params: object) =>
  open(<Screen navigation={navigation} route={{ params }} />);

function EditFirstEntry() {
  const { foodLog, addFoodEntry } = useFood();
  const id = foodLog.find((f) => f.name === bar.name)?.id;
  useEffect(() => {
    if (!id) addFoodEntry({ ...bar, meal: Meal.Lunch, servings: 1 } as any);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return id ? (
    <EditFoodEntryScreen
      {...({ navigation, route: { params: { entryId: id } } } as any)}
    />
  ) : null;
}

describe('text fields are named for screen readers', () => {
  it('the serving size of a food being logged', async () => {
    show(FoodDetailScreen, { meal: Meal.Lunch, result: bar });
    expect(await screen.findByLabelText('Serving size')).toBeTruthy();
  });

  it('the serving size of a logged food', async () => {
    open(<EditFirstEntry />);
    expect(await screen.findByLabelText('Serving size')).toBeTruthy();
  });

  it('the exercise search', async () => {
    show(ExercisesScreen, {});
    expect(await screen.findByLabelText('Search exercises')).toBeTruthy();
  });
});

describe('a food is headed by its name for screen readers', () => {
  it('while being logged', async () => {
    show(FoodDetailScreen, { meal: Meal.Lunch, result: bar });
    expect(await screen.findByRole('header', { name: 'Oat bar' })).toBeTruthy();
  });

  it('once logged', async () => {
    open(<EditFirstEntry />);
    expect(await screen.findByRole('header', { name: 'Oat bar' })).toBeTruthy();
  });
});
