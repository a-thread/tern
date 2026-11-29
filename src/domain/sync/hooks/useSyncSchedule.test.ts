import { act, renderHook } from '@testing-library/react-native';

import { SyncTiming } from '../models/syncTiming';
import { useSyncSchedule } from './useSyncSchedule';

const MINUTE = 60_000;

describe('useSyncSchedule', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function mount() {
    const run = jest.fn(async () => false);
    let wrote = () => {};
    renderHook(() =>
      useSyncSchedule(run, (listener) => {
        wrote = listener;
        return () => {};
      }),
    );
    return { run, write: () => wrote() };
  }

  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms);
    });

  it('runs on opening, then waits longer each time nothing changes', async () => {
    const { run } = mount();
    await wait(0);
    expect(run).toHaveBeenCalledTimes(1);
    await wait(MINUTE);
    expect(run).toHaveBeenCalledTimes(2);
    // Now two minutes: one isn't enough.
    await wait(MINUTE);
    expect(run).toHaveBeenCalledTimes(2);
    await wait(MINUTE);
    expect(run).toHaveBeenCalledTimes(3);
  });

  it('runs soon after a write, and starts looking quickly again', async () => {
    const { run, write } = mount();
    await wait(0);
    await wait(MINUTE + 2 * MINUTE);
    expect(run).toHaveBeenCalledTimes(3);
    write();
    await wait(SyncTiming.WRITE_DEBOUNCE_MS);
    expect(run).toHaveBeenCalledTimes(4);
    await wait(MINUTE);
    expect(run).toHaveBeenCalledTimes(5);
  });
});
