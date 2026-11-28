import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import type { SyncEngine } from '@shared/backend/sync/syncEngine';

/** A phone that syncs with an account: its engine, and word of each local write. */
export type SyncHandle = {
  engine: SyncEngine;
  onLocalWrite: (listener: () => void) => () => void;
};

export class SyncTiming {
  /** After a write, wait this long for more before sending, so a burst goes as one. */
  static readonly AFTER_WRITE_MS = 2000;

  /** While the app is open, look for other phones' changes this often at first. */
  static readonly QUICKEST_POLL_MS = 60_000;

  /** Each look that finds nothing doubles the wait, up to this. */
  static readonly SLOWEST_POLL_MS = 10 * 60_000;
}

/** The wait before the next look: back to the quickest after a change, else twice as long. */
export const nextPollMs = (lastMs: number, changed: boolean) =>
  changed
    ? SyncTiming.QUICKEST_POLL_MS
    : Math.min(lastMs * 2, SyncTiming.SLOWEST_POLL_MS);

type SyncContextValue = {
  /** The tables the last sync changed on this phone, newest first; consumers reload those. */
  changed: { tables: ReadonlySet<string>; at: number } | null;
  /** Sends and brings in now; false when the account couldn't be reached. */
  syncNow: () => Promise<boolean>;
  /** How many rows have changes not yet in the account. */
  pending: () => Promise<number>;
};

// Optional on purpose: null on a phone that doesn't sync (signed out, or Plus ended).
const SyncContext = createContext<SyncContextValue | null>(null);

export const useSync = () => useContext(SyncContext);

export function SyncProvider({
  sync,
  children,
}: {
  sync?: SyncHandle;
  children: React.ReactNode;
}) {
  if (!sync) return <>{children}</>;
  return <Syncing sync={sync}>{children}</Syncing>;
}

function Syncing({
  sync,
  children,
}: {
  sync: SyncHandle;
  children: React.ReactNode;
}) {
  const { engine, onLocalWrite } = sync;
  const [changed, setChanged] = useState<SyncContextValue['changed']>(null);
  const live = useRef(true);

  /** True when it brought in changes; null when the account couldn't be reached. */
  const run = useCallback(async (): Promise<boolean | null> => {
    try {
      const tables = await engine.sync();
      if (live.current && tables.size > 0) {
        setChanged({ tables, at: Date.now() });
      }
      return tables.size > 0;
    } catch (e) {
      // Offline or refused: what's waiting stays waiting, and the next try sends it.
      console.warn('Could not sync with the account', e);
      return null;
    }
  }, [engine]);

  const syncNow = useCallback(async () => (await run()) !== null, [run]);

  useEffect(() => {
    live.current = true;
    // Looks back off while nothing changes, so an idle app costs the account little.
    let wait = SyncTiming.QUICKEST_POLL_MS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const brought = await run();
        wait = nextPollMs(wait, brought === true);
        if (live.current) look();
      }, wait);
    };
    const now = () => {
      wait = SyncTiming.QUICKEST_POLL_MS;
      run().finally(() => live.current && look());
    };
    now();
    const appState = AppState.addEventListener('change', (state) => {
      clearTimeout(timer);
      if (state === 'active') now();
    });
    let soon: ReturnType<typeof setTimeout> | undefined;
    const stopWatching = onLocalWrite(() => {
      clearTimeout(soon);
      soon = setTimeout(now, SyncTiming.AFTER_WRITE_MS);
    });
    return () => {
      live.current = false;
      clearTimeout(timer);
      clearTimeout(soon);
      appState.remove();
      stopWatching();
    };
  }, [run, onLocalWrite]);

  const value = useMemo<SyncContextValue>(
    () => ({ changed, syncNow, pending: engine.pending }),
    [changed, syncNow, engine],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}
