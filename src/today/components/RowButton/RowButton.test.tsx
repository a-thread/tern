import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { CONFIRM_MS, RowButton } from './RowButton';

jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: jest.fn(() => false),
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

const onPress = jest.fn();
const show = (confirmLabel?: string) => (
  <RowButton
    label='Mark taken'
    accessibilityLabel='Mark taken'
    confirmLabel={confirmLabel}
    onPress={onPress}
  />
);
const tap = () => fireEvent.press(screen.getByLabelText('Mark taken'));

describe('RowButton', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    onPress.mockClear();
    jest.mocked(useReduceMotion).mockReturnValue(false);
  });
  afterEach(() => jest.useRealTimers());

  it('without a confirm word, acts at once', () => {
    render(show());
    tap();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the confirm word, then acts once', () => {
    render(show('Taken'));
    tap();
    tap();
    expect(screen.getByText('Taken')).toBeTruthy();
    expect(onPress).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(CONFIRM_MS));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('confirms without a haptic', () => {
    render(show('Taken'));
    tap();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it('goes back to a plain button when the row stays', () => {
    render(show('Taken'));
    tap();
    expect(
      screen.getByLabelText('Mark taken').props.accessibilityState.busy,
    ).toBe(true);
    act(() => jest.advanceTimersByTime(CONFIRM_MS));
    expect(
      screen.getByLabelText('Mark taken').props.accessibilityState.busy,
    ).toBe(false);
  });

  it('still acts when it goes away mid-confirmation', () => {
    const { unmount } = render(show('Taken'));
    tap();
    unmount();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('with Reduce Motion, acts at once', () => {
    jest.mocked(useReduceMotion).mockReturnValue(true);
    render(show('Taken'));
    tap();
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
