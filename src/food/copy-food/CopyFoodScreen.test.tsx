import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../../BackendContext';
import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { ToastProvider } from '@shared/state/ToastContext';
import { ViewedDayProvider } from '@shared/state/ViewedDayContext';
import {
  addDays,
  dayKey,
  formatLongDate,
  formatShortDate,
} from '@shared/utils/date';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import { WaypointsProvider } from '../../domain/waypoints/WaypointsContext';
import { createLocalFoodRepository } from '../../domain/food/food.repository.local';
import { FoodProvider } from '../../domain/food/FoodContext';
import { Meal } from '../../domain/food/models/foodEntry';
import CopyFoodScreen from './CopyFoodScreen';

const today = dayKey();
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function open() {
  const backend = createMemoryBackend();
  const food = createLocalFoodRepository(await createMigratedSqlJsDb());
  await food.add(today, {
    id: 'oats',
    name: 'Oats',
    meal: Meal.Breakfast,
    servings: 1,
    servingLabel: '1 cup',
    calories: 300,
    protein: 10,
    carbs: 54,
    fat: 5,
    tier: 1,
  });
  const navigation = { goBack: jest.fn() };
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <ViewedDayProvider>
              <FoodProvider repo={food}>
                <CopyFoodScreen
                  navigation={navigation as never}
                  route={{ params: { meal: Meal.Breakfast } } as never}
                />
              </FoodProvider>
            </ViewedDayProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await waitFor(() => expect(ui.getByText('Copy breakfast')).toBeTruthy());
  return { ...ui, food, navigation };
}

describe('CopyFoodScreen', () => {
  it('lists days as checkboxes and copies nothing until one is ticked', async () => {
    const ui = await open();
    const first = ui.getByRole('checkbox', {
      name: formatLongDate(addDays(today, 1)),
    });
    expect(first.props.accessibilityState).toEqual({ checked: false });
    expect(ui.getByText('Pick a day to copy to')).toBeTruthy();
    await act(async () =>
      fireEvent.press(ui.getByText('Pick a day to copy to')),
    );
    expect(ui.navigation.goBack).not.toHaveBeenCalled();
  });

  it('copies the meal to every ticked day at once', async () => {
    const ui = await open();
    const a = addDays(today, 1);
    const b = addDays(today, 4);
    await act(async () => fireEvent.press(ui.getByText(formatLongDate(a))));
    expect(
      ui.getByText(`Copy breakfast to ${formatShortDate(a)}`),
    ).toBeTruthy();
    await act(async () => fireEvent.press(ui.getByText(formatLongDate(b))));
    await act(async () =>
      fireEvent.press(ui.getByText('Copy breakfast to 2 days')),
    );
    expect(ui.navigation.goBack).toHaveBeenCalled();
    await waitFor(async () => {
      expect(await ui.food.load(a)).toMatchObject([
        { name: 'Oats', planned: true },
      ]);
      expect(await ui.food.load(b)).toMatchObject([
        { name: 'Oats', planned: true },
      ]);
    });
    expect(await ui.food.load(addDays(today, 2))).toEqual([]);
  });

  it('copies into another meal, offering the same day once the meal differs', async () => {
    const ui = await open();
    expect(ui.queryByText('Today')).toBeNull();
    await act(async () => fireEvent.press(ui.getByText('Lunch')));
    await act(async () => fireEvent.press(ui.getByText('Today')));
    expect(
      ui.getByText(`Copy breakfast to lunch on ${formatShortDate(today)}`),
    ).toBeTruthy();
    // Back to breakfast, today drops out of the list and the selection.
    await act(async () => fireEvent.press(ui.getByText('Breakfast')));
    expect(ui.queryByText('Today')).toBeNull();
    expect(ui.getByText('Pick a day to copy to')).toBeTruthy();

    await act(async () => fireEvent.press(ui.getByText('Dinner')));
    await act(async () => fireEvent.press(ui.getByText('Today')));
    await act(async () =>
      fireEvent.press(
        ui.getByText(`Copy breakfast to dinner on ${formatShortDate(today)}`),
      ),
    );
    await waitFor(async () =>
      expect(
        (await ui.food.load(today)).filter((f) => f.meal === Meal.Dinner),
      ).toMatchObject([{ name: 'Oats', planned: true }]),
    );
  });
});
