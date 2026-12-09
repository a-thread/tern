import React, { useCallback, useMemo } from 'react';

import type { DigestionRepository } from './digestion.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays, atTimeOn } from '@shared/utils/date';
import { newId } from '@shared/utils/id';
import { useSettings } from '../settings/SettingsContext';
import {
  entriesOn,
  isValidRating,
  type DigestionEntry,
} from './models/digestionEntry';
import { t } from '@shared/i18n/i18n';

/** How far back the context keeps entries: enough for the longest Trends range. */
export const HISTORY_DAYS = 180;

type DigestionContextValue = {
  /** False until entries have loaded once. */
  ready: boolean;
  /** Reads everything again from storage (pull to refresh). */
  reload: () => Promise<unknown>;
  /** Digestion tracking is switched on in Settings. */
  enabled: boolean;
  /** The last 180 days of entries. */
  entries: DigestionEntry[];
  /** The viewed day's entries, in the order they were logged. */
  onDay: DigestionEntry[];
  /** Logs one on the viewed day. False if the rating is off the scale or the day can't be edited. */
  log: (rating: number) => boolean;
  /** Changes an entry's rating. False if the rating is off the scale or the day can't be edited. */
  rate: (id: string, rating: number) => boolean;
  remove: (id: string) => void;
};

const [DigestionContext, useDigestion] =
  createRequiredContext<DigestionContextValue>(
    'useDigestion',
    'DigestionProvider',
  );
export { useDigestion };

/** Bowel movements and how they went. Earns nothing: it's only there to look back on. Must sit inside SettingsProvider. */
export function DigestionProvider({
  repo,
  children,
}: {
  repo: DigestionRepository;
  children: React.ReactNode;
}) {
  const { settings } = useSettings();
  const today = useDayKey();
  const { day, editable } = useViewedDay();

  const { entries, ready, reload, change } = useSyncedList(
    useCallback(
      () => repo.load(addDays(today, -(HISTORY_DAYS - 1)), today),
      [repo, today],
    ),
    'Could not load digestion',
  );

  const enabled = settings.trackDigestion;
  const onDay = useMemo(() => entriesOn(entries, day), [entries, day]);

  const log = useCallback(
    (rating: number) => {
      if (!editable || !isValidRating(rating)) return false;
      const entry: DigestionEntry = {
        id: newId(),
        day,
        rating,
        loggedAt: day === today ? new Date().toISOString() : atTimeOn(day),
      };
      change((prev) => [...prev, entry], repo.add(entry), {
        log: 'Could not save digestion',
        toast: t('domain.digestionContext.couldntSave'),
      });
      return true;
    },
    [repo, day, today, editable, change],
  );

  const rate = useCallback(
    (id: string, rating: number) => {
      if (!editable || !isValidRating(rating)) return false;
      change(
        (prev) => prev.map((e) => (e.id === id ? { ...e, rating } : e)),
        repo.rate(id, rating),
        {
          log: 'Could not change digestion',
          toast: t('domain.digestionContext.couldntSave'),
        },
      );
      return true;
    },
    [repo, editable, change],
  );

  const remove = useCallback(
    (id: string) => {
      if (!editable) return;
      change((prev) => prev.filter((e) => e.id !== id), repo.remove(id), {
        log: 'Could not remove digestion',
        toast: t('domain.digestionContext.couldntRemove'),
      });
    },
    [repo, editable, change],
  );

  const value = useMemo<DigestionContextValue>(
    () => ({ ready, reload, enabled, entries, onDay, log, rate, remove }),
    [ready, reload, enabled, entries, onDay, log, rate, remove],
  );

  return (
    <DigestionContext.Provider value={value}>
      {children}
    </DigestionContext.Provider>
  );
}
