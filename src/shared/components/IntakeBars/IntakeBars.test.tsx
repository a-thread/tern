import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { render } from '@testing-library/react-native';

import { Meal, type FoodEntry } from '@/domain/food/models/foodEntry';
import { IntakeBars } from './IntakeBars';

let mockLog: { loadedDay: string | null; workingLog: FoodEntry[] };
let mockDay = '2026-03-02';

jest.mock('@/domain/food/FoodContext', () => ({ useFood: () => mockLog }));
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: jest.requireActual('@/domain/settings/models/appSettings')
      .initialSettings,
  }),
}));
jest.mock('../../state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay, today: '2026-03-02', planning: false }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));

const oats: FoodEntry = {
  id: 'oats',
  name: 'Oats',
  meal: Meal.Breakfast,
  servings: 1,
  servingLabel: '1 cup',
  calories: 800,
  protein: 30,
  carbs: 100,
  fat: 20,
  tier: 1,
};

const fill = (ui: ReturnType<typeof render>) =>
  (
    StyleSheet.flatten(
      ui.getByTestId('calorie-fill', { includeHiddenElements: true }).props
        .style,
    ) as ViewStyle
  ).width;

describe('IntakeBars', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("doesn't fill from empty when a day's log arrives", () => {
    mockDay = '2026-03-02';
    mockLog = { loadedDay: null, workingLog: [] };
    const ui = render(<IntakeBars />);
    expect(fill(ui)).toBe('2%');

    mockLog = { loadedDay: '2026-03-02', workingLog: [oats] };
    ui.rerender(<IntakeBars />);
    const loaded = fill(ui);
    expect(loaded).not.toBe('2%');

    // Another day: empty while it loads, then at its value at once.
    mockDay = '2026-03-01';
    mockLog = { loadedDay: '2026-03-02', workingLog: [] };
    ui.rerender(<IntakeBars />);
    expect(fill(ui)).toBe('2%');
    mockLog = { loadedDay: '2026-03-01', workingLog: [oats] };
    ui.rerender(<IntakeBars />);
    expect(fill(ui)).toBe(loaded);
  });
});
