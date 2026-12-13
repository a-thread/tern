import React from 'react';
import { render, screen } from '@testing-library/react-native';

import ItemRow from './ItemRow';

jest.mock('@/domain/food/hooks/useFoodDisplay', () => ({
  useFoodDisplay: () => ({ showTiers: false, showCalories: true }),
}));

it('puts a thousands separator in a large calorie count', () => {
  render(
    <ItemRow
      item={{
        name: 'Party platter',
        servings: 2,
        servingLabel: 'platter',
        calories: 1200,
        tier: 1,
      }}
    />,
  );
  expect(screen.getByText('2,400')).toBeTruthy();
});
