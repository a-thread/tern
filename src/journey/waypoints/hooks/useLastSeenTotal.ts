import { useCallback, useEffect, useState } from 'react';

import { storedLastSeenTotal } from '@/domain/waypoints/lastSeenTotal.repository';

/** `lastSeen`: undefined while reading, null if never opened or unreadable. */
export function useLastSeenTotal(): {
  lastSeen: number | null | undefined;
  remember: (total: number) => void;
} {
  const [lastSeen, setLastSeen] = useState<number | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let alive = true;
    storedLastSeenTotal
      .load()
      .then((total) => alive && setLastSeen(total))
      .catch(() => alive && setLastSeen(null));
    return () => {
      alive = false;
    };
  }, []);

  const remember = useCallback((total: number) => {
    storedLastSeenTotal.save(total).catch(() => {});
  }, []);

  return { lastSeen, remember };
}
