import { useEffect } from 'react';
import { AppState } from 'react-native';

import { nextPollMs, SyncTiming } from '../models/syncTiming';

/** Runs sync on open, resume, local writes, and while idle. */
export function useSyncSchedule(
  run: () => Promise<boolean | null>,
  onLocalWrite: (listener: () => void) => () => void,
) {
  useEffect(() => {
    // Prevent async callbacks and timers from updating after this effect is cleaned up.
    let live = true;
    let wait = SyncTiming.INITIAL_POLL_MS;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let writeTimer: ReturnType<typeof setTimeout> | undefined;

    // Run a sync, then adapt the idle interval based on whether a sync changed data.
    const schedule = () => {
      clearTimeout(pollTimer);
      pollTimer = setTimeout(async () => {
        wait = nextPollMs(wait, (await run()) === true);
        if (live) schedule();
      }, wait);
    };

    // Event-triggered syncs resume from the quickest poll interval.
    const syncNow = () => {
      wait = SyncTiming.INITIAL_POLL_MS;
      run().finally(() => live && schedule());
    };

    syncNow();
    const appState = AppState.addEventListener('change', (state) => {
      clearTimeout(pollTimer);
      if (state === 'active') syncNow();
    });

    // Coalesce bursts of local writes into a single delayed sync.
    const stopWatching = onLocalWrite(() => {
      clearTimeout(writeTimer);
      writeTimer = setTimeout(syncNow, SyncTiming.WRITE_DEBOUNCE_MS);
    });

    return () => {
      live = false;
      clearTimeout(pollTimer);
      clearTimeout(writeTimer);
      appState.remove();
      stopWatching();
    };
  }, [run, onLocalWrite]);
}
