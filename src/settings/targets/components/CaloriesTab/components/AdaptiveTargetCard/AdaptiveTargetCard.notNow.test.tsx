import React from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { addDays, weekStartKey } from '@shared/utils/date';
import { Meal } from '@/domain/food/models/foodEntry';
import { Aim } from '@/domain/settings/models/aim';
import { AdaptiveTargetCard } from './AdaptiveTargetCard';

// The card with the real hook: what it says depends on what the hook decides.
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
const TODAY = '2026-10-29';
jest.mock('@shared/hooks/useDayKey', () => ({ useDayKey: () => '2026-10-29' }));
let mockSettings: Record<string, unknown>;
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: mockSettings, updateSettings: jest.fn() }),
}));
jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({ formatWeight: (lb: number) => `${lb} lb` }),
}));

// Three weeks of 2,050 a day while the trend falls 1.2 lb: 2,000 is suggested for 2,100.
const mockFood = Object.fromEntries(
  Array.from({ length: 30 }, (_, i) => [
    addDays(TODAY, -(i + 1)),
    [Meal.Breakfast, Meal.Lunch, Meal.Dinner].map((meal) => ({
      meal,
      calories: 2050 / 3,
      servings: 1,
    })),
  ]),
);
const mockWeights = Array.from({ length: 45 }, (_, k) => ({
  id: `w${k}`,
  lb: 170 + (1.2 / 21) * (44 - k),
  loggedAt: `${addDays(TODAY, k - 45)}T12:00:00`,
}));
// Stable, like the real contexts: new values each render would reload forever.
const mockFoodContext = {
  foodLog: [],
  loadHistory: async () => mockFood,
  loadSkippedHistory: async () => ({}),
};
const mockUnwell = { days: new Set<string>() };
jest.mock('@/domain/food/FoodContext', () => ({
  useFood: () => mockFoodContext,
}));
jest.mock('@/domain/unwell-days/UnwellDaysContext', () => ({
  useUnwellDays: () => mockUnwell,
}));
jest.mock('@/domain/weight/WeightContext', () => ({
  useWeight: () => ({ weightEntries: mockWeights }),
}));

const FITS = 'Your target fits your aim for now.';

async function card(over: Record<string, unknown>) {
  mockSettings = {
    trackFood: true,
    trackCalories: true,
    trackWeight: true,
    showCalories: true,
    adaptTarget: true,
    askAim: false,
    aim: Aim.LoseSlowly,
    calorieTarget: 2100,
    lastSuggestionWeek: null,
    onboarding: { estimateOfferHidden: false },
    ...over,
  };
  render(<AdaptiveTargetCard />);
  await act(async () => {});
}

describe('AdaptiveTargetCard after "Not now"', () => {
  it("doesn't say the target fits while another was just suggested", async () => {
    await card({ lastSuggestionWeek: weekStartKey(TODAY) });
    expect(screen.queryByText(FITS)).toBeNull();
    expect(screen.getByText('No new suggestion until next week.')).toBeTruthy();
  });

  it('still says it fits when there is nothing to change', async () => {
    await card({
      calorieTarget: 2000,
      lastSuggestionWeek: weekStartKey(TODAY),
    });
    expect(screen.getByText(FITS)).toBeTruthy();
  });
});
