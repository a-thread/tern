import React from 'react';
import { AccessibilityInfo } from 'react-native';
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

  // The meals row is already listed when logging the last meal makes it arrive.
  it('draws when a tick already on screen arrives', () => {
    const ui = render(<DoneBadge />);
    ui.rerender(<DoneBadge draw />);
    expect(ui.getByTestId('drawing-tick')).toBeTruthy();
    // The arrival is forgotten while or after it draws; neither starts it again.
    act(() => jest.advanceTimersByTime(2000));
    ui.rerender(<DoneBadge />);
    expect(ui.queryByTestId('drawing-tick')).toBeNull();
  });

  it('does not draw late once Reduce Motion is turned off', async () => {
    let change: (on: boolean) => void = () => {};
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((_, listener) => {
        change = listener as unknown as (on: boolean) => void;
        return { remove: () => {} } as ReturnType<
          typeof AccessibilityInfo.addEventListener
        >;
      });
    const ui = render(<DoneBadge draw />);
    await act(async () => {});
    expect(ui.queryByTestId('drawing-tick')).toBeNull();
    act(() => change(false));
    expect(ui.queryByTestId('drawing-tick')).toBeNull();
    jest.restoreAllMocks();
  });
});
