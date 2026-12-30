import { act, renderHook } from '@testing-library/react-native';

import { LogKind } from '../models/logKind';
import type { DayLogs } from '../models/logged';
import { useNewLogs } from './useNewLogs';

let mockFocused = true;
let mockDay = '2026-12-29';
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => mockFocused,
}));
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ day: mockDay }),
}));

const meals = (...ids: string[]): DayLogs => ({
  [LogKind.Meals]: ids.map((id) => ({ id, spot: 'lunch' })),
});
const loading: DayLogs = { [LogKind.Meals]: null };
const wait = (ms = 1000) => act(() => jest.advanceTimersByTime(ms));

function watch(first = meals()) {
  const onNew = jest.fn();
  let logs = first;
  const hook = renderHook(() => useNewLogs(logs, onNew));
  const update = (next = logs) => {
    logs = next;
    hook.rerender({});
  };
  return { onNew, update, unmount: hook.unmount };
}

beforeEach(() => {
  jest.useFakeTimers();
  mockFocused = true;
  mockDay = '2026-12-29';
});
afterEach(() => jest.useRealTimers());

describe('useNewLogs', () => {
  it('stays quiet about what was there when the day loaded', () => {
    const { onNew, update } = watch(loading);
    update(meals('old'));
    wait();
    expect(onNew).not.toHaveBeenCalled();
  });

  it('reports a new log with the meal it went into', () => {
    const { onNew, update } = watch();
    update(meals('a'));
    wait();
    expect(onNew).toHaveBeenCalledWith({ kind: LogKind.Meals, spot: 'lunch' });
  });

  it('holds a log made on a sheet until the screen is back and clear', () => {
    const { onNew, update } = watch();
    wait();
    mockFocused = false;
    update(meals('b'));
    wait();
    expect(onNew).not.toHaveBeenCalled();

    mockFocused = true;
    update();
    wait(200);
    expect(onNew).not.toHaveBeenCalled();
    wait(300);
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it('rewards a log on only one screen', () => {
    const first = watch();
    const second = watch();
    first.update(meals('c'));
    second.update(meals('c'));
    wait();
    expect(first.onNew).toHaveBeenCalledTimes(1);
    expect(second.onNew).not.toHaveBeenCalled();
  });

  it('plays on return when the screen is covered before it could', () => {
    const { onNew, update } = watch();
    wait();
    mockFocused = false;
    update(meals('f'));
    mockFocused = true;
    update();
    wait(100);
    mockFocused = false;
    update();
    wait();
    expect(onNew).not.toHaveBeenCalled();

    mockFocused = true;
    update();
    wait();
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it('counts a log again after everything was removed', () => {
    const { onNew, update } = watch();
    update(meals('g'));
    wait();
    update(meals());
    update(meals('g'));
    wait();
    expect(onNew).toHaveBeenCalledTimes(2);
  });

  it('forgets what it rewarded once every screen is gone, as on sign-out', () => {
    const first = watch();
    first.update(meals('night'));
    wait();
    first.unmount();

    const next = watch();
    next.update(meals('night'));
    wait();
    expect(next.onNew).toHaveBeenCalledTimes(1);
  });

  it('does not count another day as it loads', () => {
    const { onNew, update } = watch();
    mockDay = '2026-12-28';
    update(loading);
    update(meals('e'));
    wait();
    expect(onNew).not.toHaveBeenCalled();
  });
});
