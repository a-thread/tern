import React from 'react';
import { act, render } from '@testing-library/react-native';

import type { SyncEngine } from '@shared/backend/sync/syncEngine';
import { nextPollMs, SyncProvider, SyncTiming } from './SyncContext';

const MINUTE = 60_000;

describe('nextPollMs', () => {
  it('doubles the wait while nothing changes, up to the slowest', () => {
    expect(nextPollMs(MINUTE, false)).toBe(2 * MINUTE);
    expect(nextPollMs(8 * MINUTE, false)).toBe(SyncTiming.SLOWEST_POLL_MS);
    expect(nextPollMs(SyncTiming.SLOWEST_POLL_MS, false)).toBe(
      SyncTiming.SLOWEST_POLL_MS,
    );
  });

  it('goes back to the quickest once something changed', () => {
    expect(nextPollMs(8 * MINUTE, true)).toBe(SyncTiming.QUICKEST_POLL_MS);
  });
});

describe('SyncProvider', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function mount() {
    const sync = jest.fn(async () => new Set<string>());
    let wrote = () => {};
    const engine = { sync, pending: async () => 0 } as unknown as SyncEngine;
    render(
      <SyncProvider
        sync={{
          engine,
          onLocalWrite: (listener) => {
            wrote = listener;
            return () => {};
          },
        }}
      >
        {null}
      </SyncProvider>,
    );
    return { sync, write: () => wrote() };
  }

  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms);
    });

  it('syncs on opening, then waits longer each time nothing changes', async () => {
    const { sync } = mount();
    await wait(0);
    expect(sync).toHaveBeenCalledTimes(1);
    await wait(MINUTE);
    expect(sync).toHaveBeenCalledTimes(2);
    // Now two minutes: one isn't enough.
    await wait(MINUTE);
    expect(sync).toHaveBeenCalledTimes(2);
    await wait(MINUTE);
    expect(sync).toHaveBeenCalledTimes(3);
  });

  it('syncs soon after a write, and starts looking quickly again', async () => {
    const { sync, write } = mount();
    await wait(0);
    await wait(MINUTE + 2 * MINUTE);
    expect(sync).toHaveBeenCalledTimes(3);
    write();
    await wait(SyncTiming.AFTER_WRITE_MS);
    expect(sync).toHaveBeenCalledTimes(4);
    await wait(MINUTE);
    expect(sync).toHaveBeenCalledTimes(5);
  });
});
