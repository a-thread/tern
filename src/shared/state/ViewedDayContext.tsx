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

import { useDayKey } from '../hooks/useDayKey';
import { addDays, isTodayOrYesterday } from '../utils/date';
import { PlanAhead } from '../models/planAhead';
import { RemountMemory } from './remountMemory';
import { StoreSheet } from './storeSheet';

export type ViewedDay = {
  /** The day Home and Food are showing (YYYY-MM-DD). */
  day: string;
  today: string;
  isToday: boolean;
  /** Today and yesterday can still be filled in; earlier days are read-only. */
  editable: boolean;
  /** A day after today: food can be planned on it, and nothing else can be logged. */
  planning: boolean;
  /** Look at `day` instead. A day more than `PlanAhead.DAYS` after today is ignored. */
  setDay: (day: string) => void;
  showToday: () => void;
};

// Optional: outside the provider, the viewed day is today.
const ViewedDayContext = createContext<ViewedDay | null>(null);

const REMEMBERED = 'viewedDay';
type Remembered = { picked: string | null; today: string };

/** Shared by Today and Food; resets to today at midnight and on backgrounding (after a while, for a day being planned). */
export function ViewedDayProvider({ children }: { children: React.ReactNode }) {
  const today = useDayKey();
  const [picked, setPicked] = useState<string | null>(() => {
    const last = RemountMemory.get<Remembered>(REMEMBERED);
    return last?.today === today ? last.picked : null;
  });
  const shownOn = useRef(today);
  const planningRef = useRef(false);
  planningRef.current = picked !== null && picked > today;
  const awayAt = useRef<number | null>(null);

  // A new day starts on today.
  useEffect(() => {
    if (shownOn.current === today) return;
    shownOn.current = today;
    setPicked(null);
  }, [today]);

  useEffect(() => {
    RemountMemory.set(REMEMBERED, { picked, today });
  }, [picked, today]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' && !StoreSheet.isOpen()) {
        if (planningRef.current) awayAt.current = Date.now();
        else setPicked(null);
      } else if (state === 'active' && awayAt.current !== null) {
        if (Date.now() - awayAt.current > PlanAhead.KEEP_AWAY_MS)
          setPicked(null);
        awayAt.current = null;
      }
    });
    return () => sub.remove();
  }, []);

  const setDay = useCallback(
    (day: string) =>
      setPicked(
        day === today || day > addDays(today, PlanAhead.DAYS) ? null : day,
      ),
    [today],
  );
  const showToday = useCallback(() => setPicked(null), []);

  const value = useMemo(
    () => viewedDay(picked ?? today, today, setDay, showToday),
    [picked, today, setDay, showToday],
  );
  return (
    <ViewedDayContext.Provider value={value}>
      {children}
    </ViewedDayContext.Provider>
  );
}

const noop = () => {};

function viewedDay(
  day: string,
  today: string,
  setDay: (day: string) => void,
  showToday: () => void,
): ViewedDay {
  return {
    day,
    today,
    isToday: day === today,
    editable: isTodayOrYesterday(day, today),
    planning: day > today,
    setDay,
    showToday,
  };
}

/** The day being looked at. Without a provider (tests, isolated screens) it is always today. */
export function useViewedDay(): ViewedDay {
  const shared = useContext(ViewedDayContext);
  const today = useDayKey();
  return useMemo(
    () => shared ?? viewedDay(today, today, noop, noop),
    [shared, today],
  );
}
