import React from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { LeapingFish, LeapTimes } from './LeapingFish';

jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: jest.fn(() => false),
}));

const from = { x: 160, y: 300 };
const to = { x: 60, y: 120 };

describe('LeapingFish', () => {
  afterEach(() => jest.useRealTimers());

  it('leaps first, and lands afterwards', () => {
    jest.useFakeTimers();
    const onLanded = jest.fn();
    render(<LeapingFish from={from} to={to} onLanded={onLanded} />);
    expect(
      screen.getByTestId('leaping-fish', { includeHiddenElements: true }),
    ).toBeTruthy();
    // Native-driven, so jest can't time it: it only lands once the clock runs.
    expect(onLanded).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(LeapTimes.MS));
    expect(onLanded).toHaveBeenCalledTimes(1);
  });

  it('with Reduce Motion, draws nothing and lands at once', () => {
    jest.useFakeTimers();
    jest.mocked(useReduceMotion).mockReturnValue(true);
    const onLanded = jest.fn();
    render(<LeapingFish from={from} to={to} onLanded={onLanded} />);
    expect(
      screen.queryByTestId('leaping-fish', { includeHiddenElements: true }),
    ).toBeNull();
    expect(onLanded).toHaveBeenCalledTimes(1);
  });
});
