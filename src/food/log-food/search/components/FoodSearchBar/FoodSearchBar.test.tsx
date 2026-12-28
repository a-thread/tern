import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { FoodSearchBar } from './FoodSearchBar';

it('offers the barcode scan as a button', () => {
  render(<FoodSearchBar value='' onChange={jest.fn()} onScan={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Scan a barcode' })).toBeTruthy();
});

it('names the search field and gives the scan button a full touch target', () => {
  render(<FoodSearchBar value='' onChange={jest.fn()} onScan={jest.fn()} />);
  expect(screen.getByLabelText('Search foods')).toBeTruthy();
  const scan = screen.getByRole('button', { name: 'Scan a barcode' });
  expect(scan.props.hitSlop).toBe(5);
});
