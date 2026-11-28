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

  /** While the app is open, look for other phones' changes this often. */
  static readonly EVERY_MS = 60_000;
}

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

  const syncNow = useCallback(async () => {
    try {
      const tables = await engine.sync();
      if (live.current && tables.size > 0) {
        setChanged({ tables, at: Date.now() });
      }
      return true;
    } catch (e) {
      // Offline or refused: what's waiting stays waiting, and the next try sends it.
      console.warn('Could not sync with the account', e);
      return false;
    }
  }, [engine]);

  useEffect(() => {
    live.current = true;
    syncNow();
    let timer = setInterval(syncNow, SyncTiming.EVERY_MS);
    const appState = AppState.addEventListener('change', (state) => {
      clearInterval(timer);
      if (state !== 'active') return;
      syncNow();
      timer = setInterval(syncNow, SyncTiming.EVERY_MS);
    });
    let soon: ReturnType<typeof setTimeout> | undefined;
    const stopWatching = onLocalWrite(() => {
      clearTimeout(soon);
      soon = setTimeout(syncNow, SyncTiming.AFTER_WRITE_MS);
    });
    return () => {
      live.current = false;
      clearInterval(timer);
      clearTimeout(soon);
      appState.remove();
      stopWatching();
    };
  }, [syncNow, onLocalWrite]);

  const value = useMemo<SyncContextValue>(
    () => ({ changed, syncNow, pending: engine.pending }),
    [changed, syncNow, engine],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}
