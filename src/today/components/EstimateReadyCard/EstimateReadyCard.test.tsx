import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { EstimateReadyCard } from './EstimateReadyCard';

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
let mockHidden = false;
const mockUpdate = jest.fn();
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { onboarding: { estimateOfferHidden: mockHidden } },
    updateSettings: mockUpdate,
  }),
}));
let mockWorthOffering = true;
let mockLocked = true;
jest.mock('@/domain/food/hooks/useAdaptiveTarget', () => ({
  useAdaptiveTarget: () => ({
    worthOffering: mockWorthOffering,
    locked: mockLocked,
  }),
}));

const TITLE = 'Tern can now estimate your energy use';

beforeEach(() => {
  mockHidden = false;
  mockWorthOffering = true;
  mockLocked = true;
  mockNavigate.mockClear();
  mockUpdate.mockClear();
});

describe('EstimateReadyCard', () => {
  it('leads to Plus, asking for the target to be shown once bought', () => {
    render(<EstimateReadyCard />);
    fireEvent.press(screen.getByText(TITLE));
    expect(mockNavigate).toHaveBeenCalledWith('Plus', { showTarget: true });
  });

  it('turns the target on and opens it for someone who already has Plus', () => {
    mockLocked = false;
    render(<EstimateReadyCard />);
    fireEvent.press(screen.getByText('Turn on target suggestions'));
    expect(mockUpdate).toHaveBeenCalledWith({
      adaptTarget: true,
      askAim: true,
    });
    expect(mockNavigate).toHaveBeenCalledWith('Settings', {
      screen: 'Targets',
    });
  });

  it('is put away for good with "Not now"', () => {
    render(<EstimateReadyCard />);
    fireEvent.press(screen.getByText('Not now'));
    expect(mockUpdate).toHaveBeenCalledWith({
      onboarding: { estimateOfferHidden: true },
    });
  });

  it('shows nothing once put away, or when there is nothing to offer', () => {
    mockHidden = true;
    render(<EstimateReadyCard />);
    expect(screen.queryByText(TITLE)).toBeNull();
    mockHidden = false;
    mockWorthOffering = false;
    render(<EstimateReadyCard />);
    expect(screen.queryByText(TITLE)).toBeNull();
  });
});
