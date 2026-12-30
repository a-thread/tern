import React, { useCallback, useMemo, useState } from 'react';
import type { WeightRepository } from './weight.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { useLoader } from '@shared/hooks/useLoader';
import { usePersist } from '@shared/hooks/usePersist';
import { addDays, dayKey } from '@shared/utils/date';
import { newId } from '@shared/utils/id';
import { computeTrend } from './models/weightTrend';
import { isLoggedToday, type WeightEntry } from './models/weightEntry';
import { useSettings } from '../settings/SettingsContext';
import { useAward } from '../waypoints/hooks/useAward';
import { WaypointSource } from '../waypoints/models/waypoint';
import { useDayKey } from '@shared/hooks/useDayKey';
import { t } from '@shared/i18n/i18n';

type WeightContextValue = {
  /** Newest first. */
  weightEntries: WeightEntry[];
  /** Smoothed trend, oldest to newest. Empty until something is logged. */
  weightTrend: number[];
  ready: boolean;
  /** The weigh-ins were read: only then does a missing one mean none. */
  loaded: boolean;
  reload: () => Promise<unknown>;
  /** Logs a weigh-in, now unless `loggedAt` says otherwise (filling in yesterday). */
  addWeightEntry: (lb: number, loggedAt?: string) => void;
  /** Corrects an existing weigh-in in place, keeping when it was logged. */
  updateWeightEntry: (id: string, lb: number) => void;
  isWeighInSkipped: (day: string) => boolean;
  /** Marks `day` as not weighing in (or takes the mark back). It earns nothing and is not a weigh-in. */
  setWeighInSkipped: (day: string, skipped: boolean) => void;
};

const [WeightContext, useWeight] = createRequiredContext<WeightContextValue>(
  'useWeight',
  'WeightProvider',
);
export { useWeight };

export function WeightProvider({
  repo: weight,
  children,
}: {
  repo: WeightRepository;
  children: React.ReactNode;
}) {
  const {
    entries: weightEntries,
    ready: entriesReady,
    loaded: entriesLoaded,
    reload: reloadEntries,
    change,
  } = useSyncedList(
    useCallback(() => weight.load(), [weight]),
    'Could not load weight entries',
  );

  const [skippedDays, setSkippedDays] = useState<string[]>([]);
  const { ready: skippedReady, reload: reloadSkipped } = useLoader(
    useCallback(() => weight.loadSkipped(), [weight]),
    setSkippedDays,
    'Could not load skipped weigh-ins',
  );
  const persistSkipped = usePersist(reloadSkipped);
  const ready = entriesReady && skippedReady;
  const reload = useCallback(
    () => Promise.all([reloadEntries(), reloadSkipped()]),
    [reloadEntries, reloadSkipped],
  );

  const isWeighInSkipped = useCallback(
    (day: string) => skippedDays.includes(day),
    [skippedDays],
  );

  const setWeighInSkipped = useCallback(
    (day: string, skipped: boolean) => {
      setSkippedDays((prev) => {
        const rest = prev.filter((d) => d !== day);
        return skipped ? [...rest, day] : rest;
      });
      persistSkipped(weight.setSkipped(day, skipped), {
        log: 'Could not save skipped weigh-in',
        toast: t('domain.weightContext.couldntSaveThatChange'),
      });
    },
    [weight, persistSkipped],
  );

  // A weigh-in today or yesterday earns that day's waypoint, whatever it says.
  const { settings } = useSettings();
  const today = useDayKey();
  const yesterday = addDays(today, -1);
  const weighedOn = useCallback(
    (day: string) =>
      weightEntries.some((e) =>
        isLoggedToday(e.loggedAt, new Date(`${day}T12:00:00`)),
      ),
    [weightEntries],
  );
  const tracking = settings.trackWeight;
  useAward(WaypointSource.Weight, weighedOn(today), tracking, {
    complete: entriesLoaded,
  });
  useAward(WaypointSource.Weight, weighedOn(yesterday), tracking, {
    day: yesterday,
    complete: entriesLoaded,
  });

  const addWeightEntry = useCallback(
    (lb: number, loggedAt: string = new Date().toISOString()) => {
      const entry: WeightEntry = { id: newId(), lb, loggedAt };
      // A day with a weigh-in on it isn't skipped any more.
      const day = dayKey(new Date(loggedAt));
      if (skippedDays.includes(day)) setWeighInSkipped(day, false);
      // Newest first, wherever a back-dated one lands.
      change(
        (prev) =>
          [entry, ...prev].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt)),
        weight.add(entry),
        {
          log: 'Could not save weight entry',
          toast: t('domain.weightContext.couldntSaveThatWeigh'),
        },
      );
    },
    [weight, change, skippedDays, setWeighInSkipped],
  );

  const updateWeightEntry = useCallback(
    (id: string, lb: number) => {
      change(
        (prev) => prev.map((e) => (e.id === id ? { ...e, lb } : e)),
        weight.update(id, lb),
        {
          log: 'Could not update weight entry',
          toast: t('domain.weightContext.couldntSaveThatChange'),
        },
      );
    },
    [weight, change],
  );

  const weightTrend = useMemo(
    () => computeTrend(weightEntries),
    [weightEntries],
  );

  const value = useMemo<WeightContextValue>(
    () => ({
      weightEntries,
      weightTrend,
      ready,
      loaded: entriesLoaded,
      reload,
      addWeightEntry,
      updateWeightEntry,
      isWeighInSkipped,
      setWeighInSkipped,
    }),
    [
      weightEntries,
      weightTrend,
      ready,
      entriesLoaded,
      reload,
      addWeightEntry,
      updateWeightEntry,
      isWeighInSkipped,
      setWeighInSkipped,
    ],
  );

  return (
    <WeightContext.Provider value={value}>{children}</WeightContext.Provider>
  );
}
