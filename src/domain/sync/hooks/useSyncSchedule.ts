import { useEffect } from 'react';
import { AppState } from 'react-native';

import { nextPollMs, SyncTiming } from '../models/syncTiming';

export function useSyncSchedule(
  run: () => Promise<boolean | null>,
  onLocalWrite: (listener: () => void) => () => void,
) {
  useEffect(() => {
    let live = true;
    let wait = SyncTiming.INITIAL_POLL_MS;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let writeTimer: ReturnType<typeof setTimeout> | undefined;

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
