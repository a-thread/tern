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
jest.mock('@/domain/auth/AuthContext', () => ({ useAuth: () => null }));
jest.mock('../PaywallScreen', () => () => null);

const navigation = { goBack: jest.fn() };
const open = () =>
  render(
    <PlusScreen
      navigation={navigation as never}
      route={{ key: 'plus', name: 'Plus' } as never}
    />,
  );

beforeEach(() => jest.clearAllMocks());

describe('PlusScreen', () => {
  it('stays while there is no Plus', () => {
    mockPlus.active = false;
    open();
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  it('goes back once Plus is on', () => {
    mockPlus.active = true;
    open();
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
