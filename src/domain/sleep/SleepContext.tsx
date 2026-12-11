import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useLoader } from '@shared/hooks/useLoader';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { useHealthRefresh } from '@shared/hooks/useHealthRefresh';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { addDays, isTodayOrYesterday } from '@shared/utils/date';
import { useSettings } from '../settings/SettingsContext';
import { HealthAccess } from '../health/models/healthAccess';
import type { SleepRepository } from './sleep.repository';
import type { SleepReader } from './sleepReader';
import type { SleepEntry } from './models/sleepEntry';
import { isValidNight, mergeNights, SleepSource, type SleepNight } from './models/sleepNight';
import { isValidSleepRating } from './models/sleepScale';
import { nightsFromSamples } from './models/nightsFromSamples';
import { usualTimes } from './models/usualTimes';
import { type SleepSample } from './models/sleepSample';
import { t } from '@shared/i18n/i18n';

/** How far back nights are kept: enough for the longest Trends range. */
const HISTORY_DAYS = 180;
/** With no night from the health app in this many mornings, stop waiting for one. */
const WAIT_MORNINGS = 3;

type SleepContextValue = {
  /** False until nights have loaded once. */
  ready: boolean;
  /** Reads everything again, the health app included (pull to refresh, Sync now). */
  reload: () => Promise<unknown>;
  /** Sleep tracking is switched on in Settings. */
  enabled: boolean;
  /** Whether Tern may read sleep from the health app, whatever the switch says. */
  access: HealthAccess;
  /** Whether sleep can be read from the health app in this build. */
  available: boolean;
  /** Re-reads only the nights logged or rated by hand, as when another phone changed them. */
  reloadLogged: () => Promise<unknown>;
  /** Re-reads the health app's nights afresh. False if the read failed. */
  syncSleep: () => Promise<boolean>;
  /** Asks for permission to read sleep, then reloads. Resolves to whether it was granted. */
  connect: () => Promise<boolean>;
  /** Every night of the last 180 days by the day it ended, read and logged merged. */
  nights: Record<string, SleepNight>;
  /** The health app's nights before any are merged with what was logged by hand. */
  readNights: Record<string, SleepNight>;
  /** The viewed day's night: the one that ended that morning. */
  onDay: SleepNight | undefined;
  /** The health app usually brings a night, so a missing one may still be on its way. */
  waitingForHealth: boolean;
  /** Usual bedtime and wake time, in minutes after midnight; null before there's enough history. */
  usual: ReturnType<typeof usualTimes>;
  /** Logs a night's times on `day` (today or yesterday). False if they don't make a night. */
  saveTimes: (day: string, bedAt: string, wakeAt: string) => boolean;
  /** Saves times and a rating for `day` in one write; either may be left out. False if they don't make a night. */
  saveNight: (
    day: string,
    night: { bedAt?: string; wakeAt?: string; rating?: number | null },
  ) => boolean;
  /** Rates `day`'s night, read or logged. */
  rate: (day: string, rating: number) => boolean;
  /** Drops times logged by hand, so the health app's night shows again; keeps any rating. */
  clearOwnTimes: (day: string) => void;
  /** Removes everything logged by hand for `day`. */
  remove: (day: string) => void;
};

const [SleepContext, useSleep] = createRequiredContext<SleepContextValue>(
  'useSleep',
  'SleepProvider',
);
export { useSleep };

const FAILURE = {
  log: 'Could not save sleep',
  toast: t('domain.sleepContext.couldntSave'),
};

/**
 * Nights read from the health app, merged with nights logged or rated by hand. Earns nothing:
 * rewards are for what people do, and how long they slept isn't that. Inside SettingsProvider.
 */
export function SleepProvider({
  repo,
  reader,
  children,
}: {
  repo: SleepRepository;
  /** The health app's sleep; absent where it can't be read. */
  reader?: SleepReader | null;
  children: React.ReactNode;
}) {
  const { settings, updateSettings, ready: settingsReady } = useSettings();
  const today = useDayKey();
  const { day } = useViewedDay();
  const from = addDays(today, -(HISTORY_DAYS - 1));
  const readSleep = settings.healthData.readSleep && !!reader;

  const {
    entries,
    ready: entriesReady,
    reload: reloadEntries,
    change,
  } = useSyncedList(
    useCallback(() => repo.load(from, today), [repo, from, today]),
    'Could not load sleep',
  );

  const [access, setAccess] = useState(HealthAccess.Unavailable);
  const { reload: reloadAccess } = useLoader(
    useCallback(
      async () => (reader ? reader.status() : HealthAccess.Unavailable),
      [reader],
    ),
    setAccess,
    'Could not check sleep access',
  );

  const [samples, setSamples] = useState<SleepSample[]>([]);
  const { ready: readReady, reload: reloadRead } = useLoader(
    useCallback(
      async () => (readSleep && reader ? reader.getRange(from, today) : []),
      [readSleep, reader, from, today],
    ),
    setSamples,
    'Could not read sleep',
  );

  const forget = useCallback(() => reader?.forget?.(), [reader]);
  useHealthRefresh(reloadAccess, !!reader);
  useHealthRefresh(reloadRead, readSleep, forget);

  const source =
    Platform.OS === 'ios' ? SleepSource.HealthKit : SleepSource.HealthConnect;
  const read = useMemo(
    () => (readSleep ? nightsFromSamples(samples, source) : {}),
    [readSleep, samples, source],
  );
  const nights = useMemo(() => mergeNights(read, entries), [read, entries]);
  const usual = useMemo(() => usualTimes(Object.values(nights)), [nights]);
  const waitingForHealth =
    readSleep &&
    access === HealthAccess.Connected &&
    Array.from({ length: WAIT_MORNINGS }, (_, i) =>
      addDays(today, -(i + 1)),
    ).some((d) => read[d]);

  // Ring and watch owners never have to find the switch: sleep the health app already holds
  // switches tracking on once, unless it was ever switched on or off before.
  const found = Object.keys(read).length > 0;
  useEffect(() => {
    if (!settingsReady || settings.sleepDecided || !found) return;
    updateSettings({ trackSleep: true, sleepDecided: true });
  }, [settingsReady, settings.sleepDecided, found, updateSettings]);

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

  const saveTimes = useCallback(
    (d: string, bedAt: string, wakeAt: string) => {
      if (!isTodayOrYesterday(d, today) || !isValidNight(bedAt, wakeAt))
        return false;
      save({ ...entryOn(d), bedAt, wakeAt });
      return true;
    },
    [today, entryOn, save],
  );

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
        (rating != null && !isValidSleepRating(rating))
      )
        return false;
      const entry = entryOn(d);
      save({
        ...entry,
        ...(timed ? { bedAt, wakeAt } : {}),
        ...(rating !== undefined ? { rating } : {}),
      });
      return true;
    },
    [today, entryOn, save],
  );

  const rate = useCallback(
    (d: string, rating: number) => {
      if (!isTodayOrYesterday(d, today) || !isValidSleepRating(rating))
        return false;
      save({ ...entryOn(d), rating });
      return true;
    },
    [today, entryOn, save],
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

  const connect = useCallback(async () => {
    if (!reader) return false;
    const now = await reader.connect();
    setAccess(now);
    const ok = now === HealthAccess.Connected;
    if (ok) await reloadRead();
    return ok;
  }, [reader, reloadRead]);

  const syncSleep = useCallback(async () => {
    forget();
    await reloadAccess();
    return (await reloadRead()) !== null;
  }, [forget, reloadAccess, reloadRead]);

  const reload = useCallback(async () => {
    forget();
    return Promise.all([reloadEntries(), reloadAccess(), reloadRead()]);
  }, [forget, reloadEntries, reloadAccess, reloadRead]);

  const value = useMemo<SleepContextValue>(
    () => ({
      ready: entriesReady && readReady,
      reload,
      reloadLogged: reloadEntries,
      syncSleep,
      enabled: settings.trackSleep,
      access,
      available: !!reader,
      connect,
      nights,
      readNights: read,
      onDay: nights[day],
      waitingForHealth,
      usual,
      saveTimes,
      saveNight,
      rate,
      clearOwnTimes,
      remove,
    }),
    [
      entriesReady,
      readReady,
      reload,
      reloadEntries,
      syncSleep,
      settings.trackSleep,
      access,
      reader,
      connect,
      nights,
      read,
      day,
      waitingForHealth,
      usual,
      saveTimes,
      saveNight,
      rate,
      clearOwnTimes,
      remove,
    ],
  );

  return (
    <SleepContext.Provider value={value}>{children}</SleepContext.Provider>
  );
}
