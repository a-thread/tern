import { addDays, dayKey } from '@shared/utils/date';
import { HealthAccess } from '../models/healthAccess';
import type { HealthReader } from '../healthReader';

/**
 * Days before yesterday are read once until `forget` (on return to the app, Sync now, pull to
 * refresh): a 6-month read is slow. Yesterday stays live because a ring or watch often syncs the
 * next morning.
 */
export function withPastDayCache<T>(
  reader: HealthReader<Record<string, T>>,
  now: () => Date = () => new Date(),
): HealthReader<Record<string, T>> {
  const cache = new Map<string, T>();
  const fetched = new Set<string>();
  const clear = () => {
    cache.clear();
    fetched.clear();
  };

  return {
    status: async () => {
      const s = await reader.status();
      if (s !== HealthAccess.Connected) clear();
      return s;
    },
    connect: async () => {
      clear();
      return reader.connect();
    },
    forget: clear,
    getRange: async (from, to) => {
      const settled = addDays(dayKey(now()), -1);
      let start = from;
      while (start <= to && start < settled && fetched.has(start)) {
        start = addDays(start, 1);
      }
      const out: Record<string, T> = {};
      for (let d = from; d < start; d = addDays(d, 1)) {
        if (cache.has(d)) out[d] = cache.get(d) as T;
      }
      if (start > to) return out;
      const fresh = await reader.getRange(start, to);
      for (let d = start; d <= to && d < settled; d = addDays(d, 1)) {
        fetched.add(d);
        if (d in fresh) cache.set(d, fresh[d]);
      }
      // A sample spanning midnight comes back under the day it started; that day's full list is cached.
      for (const [d, v] of Object.entries(fresh)) if (d >= start) out[d] = v;
      return out;
    },
  };
}

/** The same cache for a reader that returns a list, grouped by `dayOf`. */
export function withPastDayCacheList<T>(
  reader: HealthReader<T[]>,
  dayOf: (item: T) => string,
  now?: () => Date,
): HealthReader<T[]> {
  const cached = withPastDayCache<T[]>(
    {
      status: () => reader.status(),
      connect: () => reader.connect(),
      getRange: async (from, to) => {
        const byDay: Record<string, T[]> = {};
        for (const item of await reader.getRange(from, to)) {
          (byDay[dayOf(item)] ??= []).push(item);
        }
        return byDay;
      },
    },
    now,
  );
  return {
    status: cached.status,
    connect: cached.connect,
    forget: cached.forget,
    getRange: async (from, to) => {
      const byDay = await cached.getRange(from, to);
      return Object.keys(byDay)
        .sort()
        .flatMap((d) => byDay[d]);
    },
  };
}
