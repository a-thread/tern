import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { buildCommonIndex } from '@/domain/common-foods/models/commonFoods';
import PasteRecipeScreen from './PasteRecipeScreen';

const mockStart = jest.fn();
const mockIndex = buildCommonIndex(
  require('@/domain/common-foods/commonFoods.json'),
);
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0 }),
}));
jest.mock('@/domain/common-foods/CommonFoodsContext', () => ({
  useCommonFoods: () => ({ index: mockIndex }),
}));
jest.mock('@/domain/food/hooks/useFoodDisplay', () => ({
  useFoodDisplay: () => ({ showTiers: false }),
}));
jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({
    units: jest.requireActual('@shared/utils/units').Units.Imperial,
  }),
}));
jest.mock('@/domain/saved-meals/SavedMealsContext', () => ({
  useSavedMeals: () => ({ startPastedDraft: mockStart }),
}));

const popTo = jest.fn();
const paste = async (text: string) => {
  const props = { navigation: { popTo, goBack: jest.fn() } } as never;
  await render(
    <PasteRecipeScreen
      {...(props as React.ComponentProps<typeof PasteRecipeScreen>)}
    />,
  );
  await fireEvent.changeText(screen.getByLabelText('Paste a recipe'), text);
  await fireEvent.press(screen.getByText('Add'));
};

beforeEach(() => jest.clearAllMocks());

it('fills the meal and returns to the editor already open', async () => {
  await paste('2 eggs\n1 cup milk');
  expect(mockStart).toHaveBeenCalledTimes(1);
  expect(popTo).toHaveBeenCalledWith('MealEditor');
});

it('stays and says so when nothing is found', async () => {
  await paste('zzzz');
  expect(screen.getByText(/No foods found/)).toHaveProp(
    'accessibilityLiveRegion',
    'polite',
  );
  expect(popTo).not.toHaveBeenCalled();
});

it('says so when a paste was too long to keep whole', async () => {
  await paste('2 eggs\n'.repeat(2000));
  expect(screen.getByText(/cut off/)).toBeTruthy();
});
