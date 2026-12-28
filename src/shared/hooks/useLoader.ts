import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reloads when `load` (a `useCallback`) changes; `reload` resolves to null on failure. `ready`
 * once a load settles either way, `loaded` while this `load` last succeeded, `failed` after a failure.
 */
export function useLoader<T>(
  load: () => Promise<T>,
  onLoaded: (value: T) => void,
  failureNote: string,
): {
  ready: boolean;
  loaded: boolean;
  failed: boolean;
  reload: () => Promise<T | null>;
} {
  const [ready, setReady] = useState(false);
  const [loadedBy, setLoadedBy] = useState<(() => Promise<T>) | null>(null);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(true);
  // Bumped by each load, so one that finishes after a newer one started (yesterday's log
  // arriving after today's) doesn't overwrite it.
  const latest = useRef(0);
  const apply = useRef(onLoaded);
  apply.current = onLoaded;

  const reload = useCallback(async (): Promise<T | null> => {
    const id = ++latest.current;
    const newest = () => mounted.current && id === latest.current;
    try {
      const value = await load();
      if (newest()) {
        apply.current(value);
        setLoadedBy(() => load);
        setFailed(false);
      }
      return value;
    } catch (e) {
      console.warn(failureNote, e);
      if (newest()) {
        setLoadedBy(null);
        setFailed(true);
      }
      return null;
    } finally {
      // A dropped load applied nothing, so only the newest one makes it ready.
      if (newest()) setReady(true);
    }
  }, [load, failureNote]);

  useEffect(() => {
    mounted.current = true;
    reload();
    return () => {
      mounted.current = false;
    };
  }, [reload]);

  return { ready, loaded: loadedBy === load, failed, reload };
}
