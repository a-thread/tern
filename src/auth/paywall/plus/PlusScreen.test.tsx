import React from 'react';
import { render } from '@testing-library/react-native';

import { mockPlus } from '@/domain/subscription/subscription.mock';
import PlusScreen from './PlusScreen';

jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
const mockUpdate = jest.fn();
let mockSettings = {};
jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: mockSettings, updateSettings: mockUpdate }),
}));
jest.mock('@/domain/auth/AuthContext', () => ({ useAuth: () => null }));
const mockPaywall = jest.fn();
jest.mock('../PaywallScreen', () => (props: object) => {
  mockPaywall(props);
  return null;
});

const navigation = { goBack: jest.fn(), popTo: jest.fn() };
const open = (params?: { showTarget?: boolean }) =>
  render(
    <PlusScreen
      navigation={navigation as never}
      route={{ key: 'plus', name: 'Plus', params } as never}
    />,
  );

beforeEach(() => jest.clearAllMocks());

describe('PlusScreen', () => {
  it('stays while there is no Plus', () => {
    mockPlus.active = false;
    open();
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  it('lists the target for someone who tapped it, even with counts hidden', () => {
    mockPlus.active = false;
    open({ showTarget: true });
    expect(mockPaywall).toHaveBeenLastCalledWith(
      expect.objectContaining({ calorieTarget: true }),
    );
  });

  it('goes back once Plus is on', () => {
    mockPlus.active = true;
    open();
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('turns the adaptive target on and opens it, when bought for that', () => {
    mockPlus.active = true;
    open({ showTarget: true });
    expect(mockUpdate).toHaveBeenCalledWith({
      adaptTarget: true,
      askAim: true,
    });
    expect(navigation.popTo).toHaveBeenCalledWith('Settings', {
      screen: 'Targets',
    });
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  it('keeps the aim of a target that was already on', () => {
    mockPlus.active = true;
    mockSettings = { adaptTarget: true };
    open({ showTarget: true });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(navigation.popTo).toHaveBeenCalled();
    mockSettings = {};
  });
});
