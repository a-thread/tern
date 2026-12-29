import React, { useCallback, useMemo } from 'react';

import type { MoodRepository } from './mood.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays } from '@shared/utils/date';
import { useSettings } from '../settings/SettingsContext';
import { useAward } from '../waypoints/hooks/useAward';
import { entryFor } from './models/moodStats';
import { isValidScore, type MoodEntry } from './models/moodEntry';
import { WaypointSource } from '../waypoints/models/waypoint';
import { t } from '@shared/i18n/i18n';

/** How far back the context keeps check-ins: enough for the longest Trends range. */
const HISTORY_DAYS = 180;

type MoodContextValue = {
  ready: boolean;
  reload: () => Promise<unknown>;
  enabled: boolean;
  entries: MoodEntry[];
  today: MoodEntry | undefined;
  onDay: MoodEntry | undefined;
  /** False if a score is off the scale or the day can't be edited. */
  checkIn: (mood: number, stress: number) => boolean;
  clearDay: () => void;
};

const [MoodContext, useMood] = createRequiredContext<MoodContextValue>(
  'useMood',
  'MoodProvider',
);
export { useMood };

/** Mood and stress check-ins, and the waypoint for checking in. Must sit inside SettingsProvider and WaypointsProvider. */
export function MoodProvider({
  repo,
  children,
}: {
  repo: MoodRepository;
  children: React.ReactNode;
}) {
  const { settings } = useSettings();
  const today = useDayKey();
  const { day, editable } = useViewedDay();

  const { entries, ready, loaded, reload, change } = useSyncedList(
    useCallback(
      () => repo.load(addDays(today, -(HISTORY_DAYS - 1)), today),
      [repo, today],
    ),
    'Could not load check-ins',
  );

  const enabled = settings.trackMood;
  const todays = entryFor(entries, today);
  const onDay = entryFor(entries, day);
  const checkedIn = todays !== undefined;

  // Today's and yesterday's check-ins each earn their own day's waypoint.
  const yesterday = addDays(today, -1);
  useAward(WaypointSource.Mood, checkedIn, enabled, { complete: loaded });
  useAward(
    WaypointSource.Mood,
    entryFor(entries, yesterday) !== undefined,
    enabled,
    { day: yesterday, complete: loaded },
  );

  const checkIn = useCallback(
    (mood: number, stress: number) => {
      if (!editable || !isValidScore(mood) || !isValidScore(stress))
        return false;
      const entry: MoodEntry = { day, mood, stress };
      change(
        (prev) => [...prev.filter((e) => e.day !== day), entry],
        repo.save(entry),
        {
          log: 'Could not save check-in',
          toast: t('domain.moodContext.couldntSaveYourCheck'),
        },
      );
      return true;
    },
    [repo, day, editable, change],
  );

  const clearDay = useCallback(() => {
    if (!editable) return;
    change((prev) => prev.filter((e) => e.day !== day), repo.remove(day), {
      log: 'Could not remove check-in',
      toast: t('domain.moodContext.couldntUndoThatPlease'),
    });
  }, [repo, day, editable, change]);

  const value = useMemo<MoodContextValue>(
    () => ({
      ready,
      reload,
      enabled,
      entries,
      today: todays,
      onDay,
      checkIn,
      clearDay,
    }),
    [ready, reload, enabled, entries, todays, onDay, checkIn, clearDay],
  );

  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}
