import React, { useCallback, useMemo } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { UnwellDaysRepository } from './unwellDays.repository';
import { canEditUnwellDay, UnwellDayWindow } from './models/unwellDayWindow';

class UnwellHistory {
  /** How much history is read: enough for the 6-month views. */
  static readonly HISTORY_DAYS = 180;
  static readonly UNWELL_FAILURE = {
    log: 'Could not save a day',
    toast: t('domain.unwellDaysContext.couldntSaveThatDay'),
  };
}

type UnwellDaysContextValue = {
  ready: boolean;
  /** The last read succeeded: only then is an unmarked day a well one. */
  loaded: boolean;
  /** Reads the days again from storage. */
  reload: () => Promise<unknown>;
  /** HISTORY_DAYS days back from today, and any marked ahead. */
  days: ReadonlySet<string>;
  todayIsUnwell: boolean;
  /** A week back through a few days ahead (`UnwellDayWindow`); false for any other day. */
  markUnwell: (day?: string) => boolean;
  /** Marks the next `count` days too, up to `UnwellDayWindow.AHEAD_DAYS`; false if more. */
  keepUnwell: (count: number) => boolean;
  /** Same window as `markUnwell`. */
  unmarkUnwell: (day?: string) => void;
};

const [UnwellDaysContext, useUnwellDays] =
  createRequiredContext<UnwellDaysContextValue>(
    'useUnwellDays',
    'UnwellDaysProvider',
  );
export { useUnwellDays };

/** The days marked unwell. Has no dependencies, so it sits above Activity and Food. */
export function UnwellDaysProvider({
  repo,
  children,
}: {
  repo: UnwellDaysRepository;
  children: React.ReactNode;
}) {
  const today = useDayKey();
  const { entries, ready, loaded, reload, change } = useSyncedList<string>(
    useCallback(
      () =>
        repo.load(
          addDays(today, -(UnwellHistory.HISTORY_DAYS - 1)),
          addDays(today, UnwellDayWindow.AHEAD_DAYS),
        ),
      [repo, today],
    ),
    'Could not load days',
  );
  const days = useMemo(() => new Set(entries), [entries]);

  const editable = useCallback(
    (day: string) => canEditUnwellDay(day, today),
    [today],
  );

  const markUnwell = useCallback(
    (day: string = today) => {
      if (!editable(day)) return false;
      change(
        (prev) => (prev.includes(day) ? prev : [...prev, day]),
        repo.add(day),
        UnwellHistory.UNWELL_FAILURE,
      );
      return true;
    },
    [today, editable, repo, change],
  );

  const keepUnwell = useCallback(
    (count: number) => {
      if (count < 1 || count > UnwellDayWindow.AHEAD_DAYS) return false;
      for (let i = 1; i <= count; i++) markUnwell(addDays(today, i));
      return true;
    },
    [today, markUnwell],
  );

  const unmarkUnwell = useCallback(
    (day: string = today) => {
      if (!editable(day)) return;
      change(
        (prev) => prev.filter((d) => d !== day),
        repo.remove(day),
        UnwellHistory.UNWELL_FAILURE,
      );
    },
    [today, editable, repo, change],
  );

  const value = useMemo<UnwellDaysContextValue>(
    () => ({
      ready,
      loaded,
      reload,
      days,
      todayIsUnwell: days.has(today),
      markUnwell,
      keepUnwell,
      unmarkUnwell,
    }),
    [ready, loaded, reload, days, today, markUnwell, keepUnwell, unmarkUnwell],
  );

  return (
    <UnwellDaysContext.Provider value={value}>
      {children}
    </UnwellDaysContext.Provider>
  );
}
