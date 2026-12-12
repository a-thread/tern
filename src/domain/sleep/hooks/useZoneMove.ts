import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { dayKey } from '@shared/utils/date';
import { zoneMove, type ZoneMove } from '../models/zoneMove';

const KEY = 'tern.sleep.zoneMove';

async function checkZone(): Promise<ZoneMove> {
  const raw = await AsyncStorage.getItem(KEY).catch(() => null);
  let last: ZoneMove | null = null;
  try {
    last = raw ? (JSON.parse(raw) as ZoneMove) : null;
  } catch {
    // Unreadable: start again from today's zone.
  }
  const now = new Date();
  const next = zoneMove(last, now.getTimezoneOffset(), dayKey(now));
  if (next !== last)
    await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  return next;
}

/** When this phone last moved time zones, checked whenever the app comes to the front; null until read. */
export function useZoneMove(): ZoneMove | null {
  const [move, setMove] = useState<ZoneMove | null>(null);
  useEffect(() => {
    let on = true;
    const check = () => {
      void checkZone().then((next) => {
        if (on) setMove(next);
      });
    };
    check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => {
      on = false;
      sub.remove();
    };
  }, []);
  return move;
}
