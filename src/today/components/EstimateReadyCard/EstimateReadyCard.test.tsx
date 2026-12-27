import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { EstimateReadyCard } from './EstimateReadyCard';

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
let mockAskAim = false;
const mockTurnOff = jest.fn();
const mockUpdate = jest.fn();
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { onboarding: {}, askAim: mockAskAim, showCalories: true },
    updateSettings: mockUpdate,
  }),
}));
let mockWorthOffering = true;
let mockLocked = true;
let mockOn = false;
jest.mock('@/domain/food/hooks/useAdaptiveTarget', () => ({
  useAdaptiveTarget: () => ({
    worthOffering: mockWorthOffering,
    locked: mockLocked,
    on: mockOn,
    holding: false,
    turnOff: mockTurnOff,
  }),
}));

const TITLE = 'Tern can now estimate your energy use';

beforeEach(() => {
  mockAskAim = false;
  mockOn = false;
  mockWorthOffering = true;
  mockLocked = true;
  mockTurnOff.mockClear();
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

  it('keeps asking for an aim until one is picked', () => {
    mockWorthOffering = false;
    mockLocked = false;
    mockOn = true;
    mockAskAim = true;
    render(<EstimateReadyCard />);
    fireEvent.press(screen.getByText('Pick an aim to get suggestions.'));
    expect(mockNavigate).toHaveBeenCalledWith('Settings', {
      screen: 'Targets',
    });
    expect(mockUpdate).not.toHaveBeenCalled();
    fireEvent.press(screen.getByText('Not now'));
    expect(mockTurnOff).toHaveBeenCalled();
  });

  it('shows nothing when there is nothing to offer', () => {
    mockWorthOffering = false;
    render(<EstimateReadyCard />);
    expect(screen.queryByText(TITLE)).toBeNull();
  });
});
