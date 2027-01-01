import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ScanChoices } from './ScanChoices';
import { mockPlus } from '@/domain/subscription/subscription.mock';

jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);

const onType = jest.fn();
const show = (busy = false) =>
  render(
    <ScanChoices
      busy={busy}
      onPhoto={jest.fn()}
      onType={onType}
      onAddByHand={jest.fn()}
    />,
  );

beforeEach(() => {
  onType.mockClear();
  mockPlus.active = true;
});

it('says when a photo needs Plus', () => {
  mockPlus.active = false;
  show();
  expect(screen.getByText('Photo · Plus')).toBeTruthy();
});

it('holds the ways of reading a code while one is looked up', () => {
  show(true);
  fireEvent.press(screen.getByText('Type code'));
  expect(onType).not.toHaveBeenCalled();
});
