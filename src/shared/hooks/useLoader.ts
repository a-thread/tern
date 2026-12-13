import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reloads when `load` (a `useCallback`) changes. `ready` once the first load settles either
 * way; `reload` resolves to null on failure (logged, never thrown).
 */
export function useLoader<T>(
  load: () => Promise<T>,
  onLoaded: (value: T) => void,
  failureNote: string,
): { ready: boolean; reload: () => Promise<T | null> } {
  const [ready, setReady] = useState(false);
  const mounted = useRef(true);
  // Bumped by each load, so one that finishes after a newer one started (yesterday's log
  // arriving after today's) doesn't overwrite it.
  const latest = useRef(0);
  const apply = useRef(onLoaded);
  apply.current = onLoaded;

  const reload = useCallback(async (): Promise<T | null> => {
    const id = ++latest.current;
    try {
      const value = await load();
      if (mounted.current && id === latest.current) apply.current(value);
      return value;
    } catch (e) {
      console.warn(failureNote, e);
      return null;
    }
  }, [load, failureNote]);

  useEffect(() => {
    mounted.current = true;
    reload().finally(() => mounted.current && setReady(true));
    return () => {
      mounted.current = false;
    };
  }, [reload]);

  return { ready, reload };
}
