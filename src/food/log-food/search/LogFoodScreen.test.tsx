import React from 'react';
import { render, screen } from '@testing-library/react-native';

import LogFoodScreen from './LogFoodScreen';

jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/domain/food/FoodContext', () => ({
  useFood: () => ({ workingLog: [] }),
}));
jest.mock('@/domain/saved-meals/SavedMealsContext', () => ({
  useSavedMeals: () => ({ draft: null, startDraft: jest.fn() }),
}));
jest.mock('@/domain/meal-check-ins/MealCheckInsContext', () => ({
  useMealCheckIns: () => ({ enabled: false, forMeal: () => null }),
}));
jest.mock('../hooks/useSessionAdditions', () => ({
  useSessionAdditions: () => [],
}));
// A free search that missed: nothing on the phone, one packaged match.
jest.mock('./hooks/useFoodLookup', () => ({
  FOOD_FILTERS: ['All', 'Meals', 'Recent'],
  useFoodLookup: () => ({
    trimmed: 'zzzz',
    searching: true,
    yourMeals: [],
    pastMeals: [],
    recent: [],
    foods: [],
    pending: false,
    failedLabels: [],
    failedAll: false,
    lockedMatches: [{ id: 'off-1', name: 'Zzzz bar' }],
    retryFailed: jest.fn(),
    nothingFound: true,
  }),
}));

describe('LogFoodScreen', () => {
  it('shows the locked match below Create a food, so it moves nothing', () => {
    const props = {
      navigation: {},
      route: { params: { meal: 'lunch' } },
    } as unknown as React.ComponentProps<typeof LogFoodScreen>;
    render(<LogFoodScreen {...props} />);

    const tree = JSON.stringify(screen.toJSON());
    const create = tree.indexOf('Create a food manually');
    expect(create).toBeGreaterThan(-1);
    expect(tree.indexOf('Zzzz bar')).toBeGreaterThan(create);
  });
});
