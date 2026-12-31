import React from 'react';
import { Animated, Text } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BottomSheet } from './BottomSheet';

jest.mock('../../hooks/useReduceMotion', () => ({
  useReduceMotion: () => true,
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const sheet = (visible: boolean, onHidden?: () => void) => (
  <SafeAreaProvider initialMetrics={metrics}>
    <BottomSheet visible={visible} onClose={() => {}} onHidden={onHidden}>
      <Text>Body</Text>
    </BottomSheet>
  </SafeAreaProvider>
);

describe('BottomSheet with reduce motion', () => {
  it('fades without sliding, both ways', () => {
    const timing = jest.spyOn(Animated, 'timing');
    const ui = render(sheet(true));
    ui.rerender(sheet(false));
    const durations = timing.mock.calls.map(([, config]) => config.duration);
    // One fade and one instant move each for opening and closing.
    expect(durations.filter((d) => d === 0)).toHaveLength(2);
    expect(durations).toHaveLength(4);
    timing.mockRestore();
  });

  it('still lets the modal go once closed', () => {
    jest.useFakeTimers();
    const onHidden = jest.fn();
    const ui = render(sheet(true, onHidden));
    act(() => jest.advanceTimersByTime(1000));
    ui.rerender(sheet(false, onHidden));
    act(() => jest.advanceTimersByTime(1000));
    expect(onHidden).toHaveBeenCalledTimes(1);
    expect(ui.queryByText('Body')).toBeNull();
    jest.useRealTimers();
  });
});
