import React from 'react';
import { Text } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';

import { SlideUpOverlay } from './SlideUpOverlay';

let mockStill = false;
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => mockStill,
}));

const sheet = (open: boolean) => (
  <SlideUpOverlay open={open}>
    <Text>Sign in</Text>
  </SlideUpOverlay>
);

describe('SlideUpOverlay', () => {
  beforeEach(() => {
    mockStill = false;
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it('shows nothing until opened', () => {
    render(sheet(false));
    expect(screen.queryByText('Sign in')).toBeNull();
  });

  it('stays up while it slides down, then goes', () => {
    const ui = render(sheet(true));
    expect(screen.getByText('Sign in')).toBeTruthy();
    ui.rerender(sheet(false));
    expect(screen.getByText('Sign in')).toBeTruthy();
    act(() => jest.runAllTimers());
    expect(screen.queryByText('Sign in')).toBeNull();
  });

  it('goes at once with Reduce Motion on', () => {
    mockStill = true;
    const ui = render(sheet(true));
    ui.rerender(sheet(false));
    expect(screen.queryByText('Sign in')).toBeNull();
  });
});
