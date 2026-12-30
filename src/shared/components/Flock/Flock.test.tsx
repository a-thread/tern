import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { act, render } from '@testing-library/react-native';

import LoadingBird from '../LoadingBird/LoadingBird';
import Flock from './Flock';

afterEach(() => jest.restoreAllMocks());

const reduceMotion = (on: boolean) =>
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(on);

describe('Flock', () => {
  it('flies several birds on the native driver, none of them announced', async () => {
    reduceMotion(false);
    const timing = jest.spyOn(Animated, 'timing');
    const { queryByRole, UNSAFE_getAllByType } = render(
      <Flock width={400} height={800} />,
    );
    await act(async () => {});
    expect(UNSAFE_getAllByType(LoadingBird).length).toBeGreaterThan(3);
    expect(queryByRole('progressbar')).toBeNull();
    expect(timing.mock.calls.every(([, c]) => c.useNativeDriver)).toBe(true);
  });

  // A native loop repeats from wherever its value is, so a restart mid-lap would crawl.
  it('rewinds each clock before looping it', async () => {
    reduceMotion(false);
    const rewind = jest.spyOn(Animated.Value.prototype, 'setValue');
    const timing = jest.spyOn(Animated, 'timing');
    render(<Flock width={400} height={800} />);
    await act(async () => {});
    const laps = timing.mock.calls.filter(([, c]) => Number(c.duration) > 5000);
    expect(laps.length).toBeGreaterThan(0);
    laps.forEach(([clock]) => expect(rewind.mock.contexts).toContain(clock));
  });

  it('draws nothing when reduce motion is on', async () => {
    reduceMotion(true);
    const { toJSON } = render(<Flock width={400} height={800} />);
    await act(async () => {});
    expect(toJSON()).toBeNull();
  });
});
