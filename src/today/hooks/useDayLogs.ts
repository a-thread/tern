import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useWeight } from '../../domain/weight/WeightContext';
import { isLoggedOn } from '../../domain/weight/models/weightEntry';
import { useSleep } from '../../domain/sleep/SleepContext';
import { SleepSource } from '../../domain/sleep/models/sleepNight';
import { LogKind } from '@shared/components/LogReward/models/logKind';
import { useMealLogs } from '@shared/components/LogReward/hooks/useMealLogs';
import type { DayLogs } from '@shared/components/LogReward/models/logged';

/** Every tracker's logs, for the screen that shows them all. */
export function useDayLogs(): DayLogs {
  const { day } = useViewedDay();
  const { settings } = useSettings();
  const weight = useWeight();
  const sleep = useSleep();
  const night = sleep.nights[day];
  // A night the health app brought isn't a log until it's rated.
  const nightLogged =
    night && (night.source === SleepSource.Manual || night.rating !== null);
  const nights = nightLogged ? [{ id: `night:${day}` }] : [];
  return {
    ...useMealLogs(),
    [LogKind.Weight]:
      settings.trackWeight && weight.loaded
        ? weight.weightEntries.filter((e) => isLoggedOn(e.loggedAt, day))
        : null,
    [LogKind.Sleep]: sleep.enabled && sleep.loaded ? nights : null,
  };
}
