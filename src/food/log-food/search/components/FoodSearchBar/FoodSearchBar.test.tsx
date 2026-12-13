import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { FoodSearchBar } from './FoodSearchBar';

it('offers the barcode scan as a button', () => {
  render(<FoodSearchBar value='' onChange={jest.fn()} onScan={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Scan a barcode' })).toBeTruthy();
});
