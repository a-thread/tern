import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TargetAccess, TargetPrompt } from '@/domain/food/models/targetPrompt';
import { AdaptiveTargetCard } from './AdaptiveTargetCard';
import { EnergyStatus } from '@/domain/food/models/energyBalance';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
let mockShowCalories = true;
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: {
      adaptTarget: true,
      onboarding: {},
      showCalories: mockShowCalories,
    },
    updateSettings: jest.fn(),
  }),
}));
jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({ formatWeight: String }),
}));
let mockAdaptive: Record<string, unknown>;
const mockRetry = jest.fn();
jest.mock('@/domain/food/hooks/useAdaptiveTarget', () => ({
  useAdaptiveTarget: () => mockAdaptive,
}));

beforeEach(() => {
  mockShowCalories = true;
  mockAdaptive = {
    access: TargetAccess.Locked,
    prompt: TargetPrompt.None,
    estimate: null,
    failed: false,
    retry: mockRetry,
  };
  mockNavigate.mockClear();
  mockRetry.mockClear();
});

describe('AdaptiveTargetCard without Tern Plus', () => {
  it('leads to Plus, even with the target switched on earlier', () => {
    render(<AdaptiveTargetCard />);
    fireEvent.press(screen.getByText('Comes with Tern Plus'));
    expect(mockNavigate).toHaveBeenCalledWith('Plus', { showTarget: true });
  });

  it("isn't sold to someone who hides calorie counts, who'd get nothing", () => {
    mockShowCalories = false;
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText('Comes with Tern Plus')).toBeNull();
    expect(screen.getByText(/calorie counts are hidden/i)).toBeTruthy();
    fireEvent.press(screen.getByText('Adapt my target'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("isn't sold while the store hasn't answered", () => {
    mockAdaptive.access = TargetAccess.Checking;
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText('Comes with Tern Plus')).toBeNull();
  });

  it("isn't sold where it wouldn't work", () => {
    mockAdaptive.access = TargetAccess.NotTracked;
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText('Comes with Tern Plus')).toBeNull();
    expect(screen.getByText(/weight tracked/i)).toBeTruthy();
  });
});

describe('AdaptiveTargetCard when on', () => {
  beforeEach(() => {
    mockAdaptive.access = TargetAccess.On;
  });

  it('offers to try again when the log could not be read', () => {
    mockAdaptive.failed = true;
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText('Working it out…')).toBeNull();
    fireEvent.press(screen.getByText('Try again'));
    expect(mockRetry).toHaveBeenCalled();
  });

  it('shows no estimate to someone who hides calorie counts', () => {
    mockShowCalories = false;
    mockAdaptive.estimate = {
      status: EnergyStatus.Ready,
      kcal: 2142,
      trendChangeLb: 0,
      meanIntake: 2142,
      low: 1900,
      high: 2300,
    };
    render(<AdaptiveTargetCard />);
    expect(screen.queryByText(/2,142/)).toBeNull();
    expect(screen.getByText(/calorie counts are hidden/i)).toBeTruthy();
  });
});
