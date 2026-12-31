import React from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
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
let mockAdditions: { name: string; meal: string }[] = [];
jest.mock('../hooks/useSessionAdditions', () => ({
  useSessionAdditions: () => mockAdditions,
}));
// A free search that missed: nothing on the phone, one packaged match.
jest.mock('./hooks/useFoodLookup', () => ({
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

  it('reads out an addition only while it is the screen in view', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const announce = jest.mocked(
      AccessibilityInfo.announceForAccessibilityWithOptions,
    );
    announce.mockClear();
    let focused = true;
    const props = {
      navigation: { isFocused: () => focused },
      route: { params: { meal: 'lunch' } },
    } as unknown as React.ComponentProps<typeof LogFoodScreen>;
    const ui = render(<LogFoodScreen {...props} />);

    mockAdditions = [{ name: 'Oats', meal: 'lunch' }];
    ui.rerender(<LogFoodScreen {...props} />);
    expect(announce).toHaveBeenCalledTimes(1);

    // Under the scanner, which says it itself.
    focused = false;
    mockAdditions = [...mockAdditions, { name: 'Banana', meal: 'lunch' }];
    ui.rerender(<LogFoodScreen {...props} />);
    focused = true;
    ui.rerender(<LogFoodScreen {...props} />);
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('does not repeat what was added before the screen opened', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const announce = jest.mocked(
      AccessibilityInfo.announceForAccessibilityWithOptions,
    );
    announce.mockClear();
    mockAdditions = [{ name: 'Oats', meal: 'lunch' }];
    const props = {
      navigation: { isFocused: () => true },
      route: { params: { meal: 'lunch' } },
    } as unknown as React.ComponentProps<typeof LogFoodScreen>;
    render(<LogFoodScreen {...props} />);
    expect(announce).not.toHaveBeenCalled();
  });
});
