import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { SyncEngine } from '@shared/backend/sync/syncEngine';
import { useSyncSchedule } from './hooks/useSyncSchedule';

/** A phone that syncs with an account: its engine, and word of each local write. */
export type SyncHandle = {
  engine: SyncEngine;
  onLocalWrite: (listener: () => void) => () => void;
};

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
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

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
  useSyncSchedule(run, onLocalWrite);

  const value = useMemo<SyncContextValue>(
    () => ({ changed, syncNow, pending: engine.pending }),
    [changed, syncNow, engine],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}
