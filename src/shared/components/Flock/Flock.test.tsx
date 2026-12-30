import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';

import BirdArt from '../BirdArt/BirdArt';
import Flock from './Flock';
import { QuietSkies } from './models/quietSkies';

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
    expect(UNSAFE_getAllByType(BirdArt).length).toBeGreaterThan(3);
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

  it('fills its parent, flying once it has been measured', async () => {
    reduceMotion(false);
    const ui = render(<Flock groups={QuietSkies.BAND} />);
    await act(async () => {});
    expect(ui.UNSAFE_queryAllByType(BirdArt)).toHaveLength(0);
    fireEvent(ui.getByTestId('flock'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 330, height: 96 } },
    });
    expect(ui.UNSAFE_getAllByType(BirdArt)).toHaveLength(
      QuietSkies.BAND[0].birds.length,
    );
  });

  it('waits for a parent with a size', async () => {
    reduceMotion(false);
    const ui = render(<Flock groups={QuietSkies.BAND} />);
    await act(async () => {});
    fireEvent(ui.getByTestId('flock'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 0, height: 0 } },
    });
    expect(ui.UNSAFE_queryAllByType(BirdArt)).toHaveLength(0);
  });

  // A loop that never ends would otherwise stall everything queued behind animations.
  it('never counts as an interaction', async () => {
    reduceMotion(false);
    const timing = jest.spyOn(Animated, 'timing');
    render(<Flock width={400} height={800} />);
    await act(async () => {});
    expect(timing).toHaveBeenCalled();
    expect(timing.mock.calls.every(([, c]) => c.isInteraction === false)).toBe(
      true,
    );
  });

  it('draws nothing when reduce motion is on', async () => {
    reduceMotion(true);
    const { toJSON } = render(<Flock width={400} height={800} />);
    await act(async () => {});
    expect(toJSON()).toBeNull();
  });
});
