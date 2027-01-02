import React from 'react';
import { act, render } from '@testing-library/react-native';

import { DoneBadge } from './DoneBadge';

describe('DoneBadge', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is just the tick for a row that was already done', () => {
    const ui = render(<DoneBadge />);
    expect(ui.queryByTestId('drawing-tick')).toBeNull();
    expect(
      ui.getByText('[check]', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it('draws itself for a new arrival, then settles into the same tick', () => {
    const ui = render(<DoneBadge draw />);
    expect(ui.getByTestId('drawing-tick')).toBeTruthy();
    act(() => jest.advanceTimersByTime(2000));
    expect(ui.queryByTestId('drawing-tick')).toBeNull();
    expect(
      ui.getByText('[check]', { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});
