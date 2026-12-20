import React, { useCallback, useMemo } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { SickDaysRepository } from './sickDays.repository';
import { canEditSickDay, SickDayWindow } from './models/sickDayWindow';

/** How much history is read: enough for the 6-month views. */
const HISTORY_DAYS = 180;
const SICK_FAILURE = {
  log: 'Could not save a day',
  toast: t('domain.sickDaysContext.couldntSaveThatSickDay'),
};

type SickDaysContextValue = {
  ready: boolean;
  /** Reads the days again from storage. */
  reload: () => Promise<unknown>;
  /** HISTORY_DAYS days back from today, and any marked ahead. */
  days: ReadonlySet<string>;
  todayIsSick: boolean;
  /** A week back through a few days ahead (`SickDayWindow`); false for any other day. */
  markSick: (day?: string) => boolean;
  /** Marks the next `count` days too, up to `SickDayWindow.AHEAD_DAYS`; false if more. */
  keepSick: (count: number) => boolean;
  /** Same window as `markSick`. */
  unmarkSick: (day?: string) => void;
};

const [SickDaysContext, useSickDays] =
  createRequiredContext<SickDaysContextValue>(
    'useSickDays',
    'SickDaysProvider',
  );
export { useSickDays };

/** The days marked sick. Has no dependencies, so it sits above Activity and Food. */
export function SickDaysProvider({
  repo,
  children,
}: {
  repo: SickDaysRepository;
  children: React.ReactNode;
}) {
  const today = useDayKey();
  const { entries, ready, reload, change } = useSyncedList<string>(
    useCallback(
      () =>
        repo.load(
          addDays(today, -(HISTORY_DAYS - 1)),
          addDays(today, SickDayWindow.AHEAD_DAYS),
        ),
      [repo, today],
    ),
    'Could not load days',
  );
  const days = useMemo(() => new Set(entries), [entries]);

  const editable = useCallback(
    (day: string) => canEditSickDay(day, today),
    [today],
  );

  const markSick = useCallback(
    (day: string = today) => {
      if (!editable(day)) return false;
      change(
        (prev) => (prev.includes(day) ? prev : [...prev, day]),
        repo.add(day),
        SICK_FAILURE,
      );
      return true;
    },
    [today, editable, repo, change],
  );

  const keepSick = useCallback(
    (count: number) => {
      if (count < 1 || count > SickDayWindow.AHEAD_DAYS) return false;
      for (let i = 1; i <= count; i++) markSick(addDays(today, i));
      return true;
    },
    [today, markSick],
  );

  const unmarkSick = useCallback(
    (day: string = today) => {
      if (!editable(day)) return;
      change(
        (prev) => prev.filter((d) => d !== day),
        repo.remove(day),
        SICK_FAILURE,
      );
    },
    [today, editable, repo, change],
  );

  const value = useMemo<SickDaysContextValue>(
    () => ({
      ready,
      reload,
      days,
      todayIsSick: days.has(today),
      markSick,
      keepSick,
      unmarkSick,
    }),
    [ready, reload, days, today, markSick, keepSick, unmarkSick],
  );

  return (
    <SickDaysContext.Provider value={value}>
      {children}
    </SickDaysContext.Provider>
  );
}
