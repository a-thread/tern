import React, { Suspense } from 'react';
import { Animated } from 'react-native';
import { act, render } from '@testing-library/react-native';

import { useEntrance } from './useEntrance';

// A tab out of sight is frozen with Suspense, which re-runs layout effects when it comes back.
const never = new Promise(() => {});
function Freeze({ frozen }: { frozen: boolean }) {
  if (frozen) throw never;
  return null;
}
function Chart({ span }: { span: string }) {
  useEntrance(span);
  return null;
}
const tab = (frozen: boolean, span = 'a') => (
  <Suspense fallback={null}>
    <Chart span={span} />
    <Freeze frozen={frozen} />
  </Suspense>
);

describe('useEntrance', () => {
  let runs: jest.SpyInstance;
  beforeEach(() => {
    jest.useFakeTimers();
    runs = jest.spyOn(Animated, 'timing');
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  // Jest ends a native-driven run on its first tick, so "partway" is no ticks at all.
  const comeBack = (ui: ReturnType<typeof render>, span?: string) => {
    ui.rerender(tab(true, span));
    ui.rerender(tab(false, span));
  };

  it('does not play again when its tab is shown again', () => {
    const ui = render(tab(false));
    act(() => jest.advanceTimersByTime(1000));
    comeBack(ui);
    expect(runs).toHaveBeenCalledTimes(1);
  });

  it('plays again if it was left partway', () => {
    const ui = render(tab(false));
    comeBack(ui);
    expect(runs).toHaveBeenCalledTimes(2);
  });

  // The value is left partway, even though the old span had finished.
  it('plays again when switched back before the next span finished', () => {
    const ui = render(tab(false));
    act(() => jest.advanceTimersByTime(1000));
    ui.rerender(tab(false, 'b'));
    ui.rerender(tab(false, 'a'));
    expect(runs).toHaveBeenCalledTimes(3);
  });

  it('plays for a new span', () => {
    const ui = render(tab(false));
    act(() => jest.advanceTimersByTime(1000));
    ui.rerender(tab(false, 'b'));
    expect(runs).toHaveBeenCalledTimes(2);
  });
});
