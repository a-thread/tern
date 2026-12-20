import React, { useCallback, useMemo } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { SickDaysRepository } from './sickDays.repository';

/** How much history is read: enough for the 6-month views. */
const HISTORY_DAYS = 180;
const SICK_FAILURE = {
  log: 'Could not save sick day',
  toast: t('domain.sickDaysContext.couldntSaveThatSickDay'),
};

type SickDaysContextValue = {
  ready: boolean;
  /** Reads the days again from storage. */
  reload: () => Promise<unknown>;
  /** HISTORY_DAYS days back from today. */
  days: ReadonlySet<string>;
  todayIsSick: boolean;
  /** Today or yesterday only; false for any other day. */
  markSick: (day?: string) => boolean;
  /** Today or yesterday only. */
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
      () => repo.load(addDays(today, -(HISTORY_DAYS - 1)), today),
      [repo, today],
    ),
    'Could not load sick days',
  );
  const days = useMemo(() => new Set(entries), [entries]);

  const editable = useCallback(
    (day: string) => day === today || day === addDays(today, -1),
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
      unmarkSick,
    }),
    [ready, reload, days, today, markSick, unmarkSick],
  );

  return (
    <SickDaysContext.Provider value={value}>
      {children}
    </SickDaysContext.Provider>
  );
}
