import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AdaptiveTargetCard } from './AdaptiveTargetCard';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { adaptTarget: true, onboarding: {} },
    updateSettings: jest.fn(),
  }),
}));
jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({ formatWeight: String }),
}));
let mockAvailable = true;
jest.mock('@/domain/food/hooks/useAdaptiveTarget', () => ({
  useAdaptiveTarget: () => ({
    available: mockAvailable,
    unlocked: false,
    on: false,
    estimate: null,
  }),
}));

beforeEach(() => {
  mockAvailable = true;
  mockNavigate.mockClear();
});

describe('AdaptiveTargetCard without Tern Plus', () => {
  it('leads to Plus, even with the target switched on earlier', () => {
    render(<AdaptiveTargetCard />);
    fireEvent.press(screen.getByText('Comes with Tern Plus'));
    expect(mockNavigate).toHaveBeenCalledWith('Plus', { showTarget: true });
  });

  it("isn't sold where it wouldn't work", () => {
    mockAvailable = false;
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText('Comes with Tern Plus')).toBeNull();
    expect(screen.getByText(/weight tracked/i)).toBeTruthy();
  });
});
