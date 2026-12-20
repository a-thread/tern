import React from 'react';
import { Animated } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { ScoreChoice } from './ScoreChoice';

jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: jest.fn(() => false),
}));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn() }));

const show = (value: number | null, lively = true) => (
  <ScoreChoice
    words={['Low', 'Middle', 'High']}
    label='Sleep'
    value={value}
    onChange={() => {}}
    color='navy'
    tint='white'
    lively={lively}
  />
);

describe('ScoreChoice', () => {
  let spring: jest.SpyInstance;
  beforeEach(() => {
    spring = jest.spyOn(Animated, 'spring');
    jest.mocked(Haptics.selectionAsync).mockClear();
    jest.mocked(useReduceMotion).mockReturnValue(false);
  });
  afterEach(() => spring.mockRestore());

  it('springs only the choice just picked, not one saved earlier', () => {
    const { rerender } = render(show(2));
    expect(spring).not.toHaveBeenCalled();
    rerender(show(3));
    expect(spring).toHaveBeenCalledTimes(1);
  });

  it('taps on a new pick, and not on the same one again', () => {
    render(show(2));
    fireEvent.press(screen.getByLabelText('Sleep: Middle'));
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
    fireEvent.press(screen.getByLabelText('Sleep: High'));
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });

  it('stays still with Reduce Motion, and where it isn’t asked for', () => {
    const plain = render(show(1, false));
    plain.rerender(show(2, false));
    jest.mocked(useReduceMotion).mockReturnValue(true);
    const reduced = render(show(1));
    reduced.rerender(show(2));
    expect(spring).not.toHaveBeenCalled();
  });
});
