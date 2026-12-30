import { useEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { LogKind } from '../models/logKind';
import type { DayLogs } from '../models/logged';

class NewLogs {
  /** How long a closing sheet takes to clear the screen underneath. */
  static readonly SHEET_MS = 450;
}

/** Rewarded already, so a second screen showing the same log stays quiet. */
const rewarded = new Set<string>();

export type NewLog = { kind: LogKind; spot?: string };

/**
 * Calls `onNew` when something logged by hand shows up on the viewed day: at once while the screen
 * is in front, else when it comes back. What was already there when the day loaded never counts.
 */
export function useNewLogs(logs: DayLogs, onNew: (log: NewLog) => void) {
  const focused = useIsFocused();
  const { day } = useViewedDay();
  const known = useRef(new Map<string, Set<string>>());
  const focusedAt = useRef<number | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const notify = useRef(onNew);
  notify.current = onNew;

  useEffect(() => {
    if (!focused) {
      focusedAt.current = null;
      return;
    }
    focusedAt.current ??= Date.now();
    const wait = Math.max(0, focusedAt.current + NewLogs.SHEET_MS - Date.now());
    for (const kind of Object.values(LogKind)) {
      const entries = logs[kind];
      if (!entries) continue;
      const key = `${day}:${kind}`;
      const seen = known.current.get(key);
      if (!seen) {
        known.current.set(key, new Set(entries.map((e) => e.id)));
        continue;
      }
      const fresh = entries.filter((e) => !seen.has(e.id));
      fresh.forEach((e) => seen.add(e.id));
      const news = fresh.filter((e) => !rewarded.has(e.id));
      if (!news.length) continue;
      news.forEach((e) => rewarded.add(e.id));
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        notify.current({ kind, spot: news[0].spot });
      }, wait);
      timers.current.add(timer);
    }
  });

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
}
