import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TargetAccess, TargetPrompt } from '@/domain/food/models/targetPrompt';
import { EstimateReadyCard } from './EstimateReadyCard';

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
const mockTurnOff = jest.fn();
const mockUpdate = jest.fn();
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({
    settings: { onboarding: {} },
    updateSettings: mockUpdate,
  }),
}));
let mockAccess: TargetAccess;
let mockPrompt: TargetPrompt;
jest.mock('@/domain/food/hooks/useAdaptiveTarget', () => ({
  useAdaptiveTarget: () => ({
    access: mockAccess,
    prompt: mockPrompt,
    turnOff: mockTurnOff,
  }),
}));

const TITLE = 'Tern can now estimate your energy use';

beforeEach(() => {
  mockAccess = TargetAccess.Locked;
  mockPrompt = TargetPrompt.Offer;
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
    mockAccess = TargetAccess.Off;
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
    mockAccess = TargetAccess.On;
    mockPrompt = TargetPrompt.PickAim;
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
    mockPrompt = TargetPrompt.None;
    render(<EstimateReadyCard />);
    expect(screen.queryByText(TITLE)).toBeNull();
  });
});
