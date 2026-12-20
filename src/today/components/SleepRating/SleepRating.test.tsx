import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { PICK_SHOWS_MS, SleepRating } from './SleepRating';

const mockRate = jest.fn();
let mockDay = '2026-12-20';
jest.mock('@/domain/sleep/SleepContext', () => ({
  useSleep: () => ({ rate: mockRate }),
}));
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay }),
}));
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: jest.fn(() => false),
}));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn() }));

const choice = (word: string) =>
  screen.getByLabelText(`Rate the night: ${word}`);

describe('SleepRating', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockRate.mockClear();
    mockDay = '2026-12-20';
    jest.mocked(useReduceMotion).mockReturnValue(false);
  });
  afterEach(() => jest.useRealTimers());

  it('shows the pick, then saves it once', () => {
    render(<SleepRating />);
    fireEvent.press(choice('Rested'));
    expect(choice('Rested').props.accessibilityState.selected).toBe(true);
    expect(mockRate).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(PICK_SHOWS_MS));
    expect(mockRate.mock.calls).toEqual([['2026-12-20', 4]]);
  });

  it('keeps only the last of two quick picks', () => {
    render(<SleepRating />);
    fireEvent.press(choice('Poor'));
    fireEvent.press(choice('Okay'));
    act(() => jest.advanceTimersByTime(PICK_SHOWS_MS * 2));
    expect(mockRate.mock.calls).toEqual([['2026-12-20', 3]]);
  });

  it('still saves when it goes away mid-animation', () => {
    const { unmount } = render(<SleepRating />);
    fireEvent.press(choice('Rested'));
    unmount();
    expect(mockRate.mock.calls).toEqual([['2026-12-20', 4]]);
  });

  it('saves to the day it was picked on when the day changes', () => {
    const { rerender } = render(<SleepRating />);
    fireEvent.press(choice('Rested'));
    mockDay = '2026-12-19';
    rerender(<SleepRating />);
    expect(mockRate.mock.calls).toEqual([['2026-12-20', 4]]);
    expect(choice('Rested').props.accessibilityState.selected).toBe(false);
  });

  it('with Reduce Motion, saves at once', () => {
    jest.mocked(useReduceMotion).mockReturnValue(true);
    render(<SleepRating />);
    fireEvent.press(choice('Rested'));
    expect(mockRate.mock.calls).toEqual([['2026-12-20', 4]]);
  });
});
