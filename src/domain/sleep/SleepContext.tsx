import React, { useCallback, useMemo } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { addDays } from '@shared/utils/date';
import { useSettings } from '../settings/SettingsContext';
import { HealthAccess } from '../health/models/healthAccess';
import type { SleepRepository } from './sleep.repository';
import type { SleepReader } from './sleepReader';
import { mergeNights, type SleepNight } from './models/sleepNight';
import { usualTimes } from './models/usualTimes';
import { usualSleepHours } from './models/usualSleepHours';
import type { QuietHours } from '../settings/models/quietHours';
import { waitingForHealth } from './models/waitingForHealth';
import { useReadNights } from './hooks/useReadNights';
import { useLoggedNights } from './hooks/useLoggedNights';
import { useZoneMove } from './hooks/useZoneMove';
import { useSleepSwitchesOn } from './hooks/useSleepSwitchesOn';

/** How far back nights are kept: enough for the longest Trends range. */
const HISTORY_DAYS = 180;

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
  /** Why the last read of the health app failed; null when it worked. */
  readError: string | null;
  /** The viewed day's night: the one that ended that morning. */
  onDay: SleepNight | undefined;
  /** The health app usually brings a night, so a missing one may still be on its way. */
  waitingForHealth: boolean;
  /** Usual bedtime and wake time, in minutes after midnight; null before there's enough history. */
  usual: ReturnType<typeof usualTimes>;
  /** When someone is usually asleep, so reminders stay quiet; null while sleep is off or has no steady pattern. */
  quietHours: QuietHours | null;
  /** False while `quietHours` may still change from loading, so reminders aren't planned without it. */
  quietHoursReady: boolean;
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
  const { settings } = useSettings();
  const today = useDayKey();
  const { day } = useViewedDay();
  const from = addDays(today, -(HISTORY_DAYS - 1));

  const read = useReadNights(
    reader,
    settings.healthData.readSleep,
    from,
    today,
  );
  const logged = useLoggedNights(repo, from, today);
  useSleepSwitchesOn(Object.keys(read.nights).length > 0);

  const nights = useMemo(
    () => mergeNights(read.nights, logged.entries),
    [read.nights, logged.entries],
  );
  const usual = useMemo(() => usualTimes(Object.values(nights)), [nights]);
  const zone = useZoneMove();
  const quietHours = useMemo(
    () =>
      settings.trackSleep && zone
        ? usualSleepHours(nights, today, zone.movedOn)
        : null,
    [settings.trackSleep, nights, today, zone],
  );
  const quietHoursReady =
    !settings.trackSleep || (logged.ready && read.settled && !!zone);
  const waiting =
    read.readSleep &&
    read.access === HealthAccess.Connected &&
    waitingForHealth(read.nights, today);

  const { reload: reloadLogged } = logged;
  const { sync } = read;
  const reload = useCallback(
    () => Promise.all([reloadLogged(), sync()]),
    [reloadLogged, sync],
  );

  const value = useMemo<SleepContextValue>(
    () => ({
      ready: logged.ready && read.ready,
      reload,
      reloadLogged,
      syncSleep: sync,
      enabled: settings.trackSleep,
      access: read.access,
      available: !!reader,
      connect: read.connect,
      nights,
      readNights: read.nights,
      readError: read.readError,
      onDay: nights[day],
      waitingForHealth: waiting,
      usual,
      quietHours,
      quietHoursReady,
      saveNight: logged.saveNight,
      rate: logged.rate,
      clearOwnTimes: logged.clearOwnTimes,
      remove: logged.remove,
    }),
    [
      logged.ready,
      read.ready,
      reload,
      reloadLogged,
      sync,
      settings.trackSleep,
      read.access,
      reader,
      read.connect,
      nights,
      read.nights,
      read.readError,
      day,
      waiting,
      usual,
      quietHours,
      quietHoursReady,
      logged.saveNight,
      logged.rate,
      logged.clearOwnTimes,
      logged.remove,
    ],
  );

  return (
    <SleepContext.Provider value={value}>{children}</SleepContext.Provider>
  );
}
