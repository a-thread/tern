import { useCallback } from 'react';

import { useSyncedList } from '@shared/hooks/useSyncedList';
import { useToast } from '@shared/state/ToastContext';
import { isTodayOrYesterday } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { SleepRepository } from '../sleep.repository';
import type { SleepEntry } from '../models/sleepEntry';
import { isValidNight } from '../models/sleepNight';
import { isValidSleepRating } from '../models/sleepScale';

const FAILURE = {
  log: 'Could not save sleep',
  toast: t('domain.sleepContext.couldntSave'),
};

/** Nights logged or rated by hand from `from` to `today`, and the ways to change them (today or yesterday only). */
export function useLoggedNights(
  repo: SleepRepository,
  from: string,
  today: string,
) {
  const toast = useToast();
  const { entries, ready, loaded, reload, change } = useSyncedList(
    useCallback(() => repo.load(from, today), [repo, from, today]),
    'Could not load sleep',
  );

  const entryOn = useCallback(
    (d: string): SleepEntry =>
      entries.find((e) => e.day === d) ?? {
        day: d,
        bedAt: null,
        wakeAt: null,
        rating: null,
        updatedAt: new Date().toISOString(),
      },
    [entries],
  );
  const save = useCallback(
    (entry: SleepEntry) => {
      const stamped = { ...entry, updatedAt: new Date().toISOString() };
      change(
        (prev) => [...prev.filter((e) => e.day !== entry.day), stamped],
        repo.save(stamped),
        FAILURE,
      );
    },
    [repo, change],
  );

  // A night that couldn't be read looks blank, and saving would replace what's stored.
  const refuseUnread = useCallback(() => {
    if (loaded) return false;
    toast.show(FAILURE.toast);
    return true;
  }, [loaded, toast]);

  const saveNight = useCallback(
    (
      d: string,
      night: { bedAt?: string; wakeAt?: string; rating?: number | null },
    ) => {
      const { bedAt, wakeAt, rating } = night;
      const timed = bedAt !== undefined && wakeAt !== undefined;
      if (
        !isTodayOrYesterday(d, today) ||
        (timed && !isValidNight(bedAt, wakeAt)) ||
        (rating != null && !isValidSleepRating(rating)) ||
        refuseUnread()
      )
        return false;
      save({
        ...entryOn(d),
        ...(timed ? { bedAt, wakeAt } : {}),
        ...(rating !== undefined ? { rating } : {}),
      });
      return true;
    },
    [today, entryOn, save, refuseUnread],
  );

  const rate = useCallback(
    (d: string, rating: number) => {
      if (!isTodayOrYesterday(d, today) || !isValidSleepRating(rating))
        return false;
      if (refuseUnread()) {
        // Only here: a rating merges into the night, so trying again can't replace times unseen.
        reload();
        return false;
      }
      save({ ...entryOn(d), rating });
      return true;
    },
    [today, entryOn, save, refuseUnread, reload],
  );

  const remove = useCallback(
    (d: string) => {
      if (!isTodayOrYesterday(d, today)) return;
      change((prev) => prev.filter((e) => e.day !== d), repo.remove(d), {
        log: 'Could not remove sleep',
        toast: t('domain.sleepContext.couldntRemove'),
      });
    },
    [today, repo, change],
  );

  const clearOwnTimes = useCallback(
    (d: string) => {
      const entry = entryOn(d);
      if (entry.rating === null) remove(d);
      else save({ ...entry, bedAt: null, wakeAt: null });
    },
    [entryOn, remove, save],
  );

  return {
    entries,
    ready,
    loaded,
    reload,
    saveNight,
    rate,
    remove,
    clearOwnTimes,
  };
}
