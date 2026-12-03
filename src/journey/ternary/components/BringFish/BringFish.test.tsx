import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { ToastProvider } from '@shared/state/ToastContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { sampleTernary } from '@/domain/ternary/ternary.mock';
import { useIsFocused } from '@react-navigation/native';
import { BringFish } from './BringFish';

jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => true,
}));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('@react-navigation/native', () => ({
  useIsFocused: jest.fn(() => true),
}));
jest.mock('@/domain/ternary/TernaryContext', () => ({
  useTernary: jest.fn(),
}));

function open(bringFish: jest.Mock, unseenFish: string[] = []) {
  const markFishSeen = jest.fn();
  jest.mocked(useTernary).mockReturnValue({
    ternary: sampleTernary('2026-11-29'),
    bringFish,
    unseenFish,
    markFishSeen,
  } as unknown as ReturnType<typeof useTernary>);
  render(
    <ToastProvider>
      <BringFish />
    </ToastProvider>,
  );
  return { markFishSeen };
}

describe('BringFish', () => {
  beforeEach(() => jest.clearAllMocks());

  it('marks waiting fish seen once you can see them', () => {
    const { markFishSeen } = open(jest.fn(), ['f1']);
    expect(markFishSeen).toHaveBeenCalled();
  });

  it('leaves fish waiting while another screen covers this one', () => {
    jest.mocked(useIsFocused).mockReturnValue(false);
    const { markFishSeen } = open(jest.fn(), ['f1']);
    expect(markFishSeen).not.toHaveBeenCalled();
    jest.mocked(useIsFocused).mockReturnValue(true);
  });

  it('with Reduce Motion, lands the fish at once: no leap, but the tap and the toast', async () => {
    const bringFish = jest.fn(() => Promise.resolve());
    open(bringFish);
    expect(screen.getByText('Maya brought you a fish')).toBeTruthy();

    await act(async () =>
      fireEvent.press(screen.getByLabelText('Bring Sam a fish')),
    );

    expect(bringFish).toHaveBeenCalledWith('sam');
    expect(
      screen.queryByTestId('leaping-fish', { includeHiddenElements: true }),
    ).toBeNull();
    expect(Haptics.notificationAsync).toHaveBeenCalledWith('success');
    expect(screen.getByText('You brought Sam a fish.')).toBeTruthy();
  });

  it('celebrates nothing when the fish could not be brought', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    open(jest.fn(() => Promise.reject(new Error('offline'))));

    await act(async () =>
      fireEvent.press(screen.getByLabelText('Bring Jo a fish')),
    );

    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(screen.getByText(/Couldn’t bring that fish/)).toBeTruthy();
  });
});
