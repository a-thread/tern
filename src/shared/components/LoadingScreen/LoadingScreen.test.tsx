import React from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';
import { act, render } from '@testing-library/react-native';

import BirdArt from '../BirdArt/BirdArt';
import LoadingBird from '../LoadingBird/LoadingBird';
import { LoadingHost } from './LoadingHost';
import LoadingScreen from './LoadingScreen';

afterEach(() => jest.restoreAllMocks());

describe('LoadingScreen', () => {
  it('has one bird that says it is loading, with more crossing the sky for show', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(false);
    const { getAllByRole, UNSAFE_getAllByType } = render(<LoadingScreen />);
    await act(async () => {});
    // Only the main bird is announced; the rest are scenery.
    expect(getAllByRole('progressbar')).toHaveLength(1);
    expect(UNSAFE_getAllByType(BirdArt).length).toBeGreaterThan(1);
  });

  it('is the one bird, still, when reduce motion is on', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    const { UNSAFE_getAllByType } = render(<LoadingScreen />);
    await act(async () => {});
    expect(UNSAFE_getAllByType(BirdArt)).toHaveLength(1);
  });

  it('keeps its face white on any page colour', async () => {
    const { UNSAFE_getByType } = render(
      <LoadingScreen background='#12181E' />,
    );
    await act(async () => {});
    expect(UNSAFE_getByType(LoadingBird).props.backing).toBe('#FFFFFF');
  });

  // Startup hands from one gate to the next, each asking for the loading screen.
  it('keeps one scene flying as one loading screen gives way to the next', async () => {
    const loop = jest.spyOn(Animated, 'loop');
    const gate = (step: number) => (
      <LoadingHost>
        {step === 1 ? <LoadingScreen /> : null}
        {step === 2 ? (
          <View>
            <LoadingScreen />
          </View>
        ) : null}
      </LoadingHost>
    );
    const ui = render(gate(1));
    await act(async () => {});
    const started = loop.mock.calls.length;

    ui.rerender(gate(2));
    expect(loop).toHaveBeenCalledTimes(started);
    expect(ui.getAllByRole('progressbar')).toHaveLength(1);

    ui.rerender(gate(3));
    expect(ui.UNSAFE_queryAllByType(BirdArt)).toHaveLength(0);
  });
});
