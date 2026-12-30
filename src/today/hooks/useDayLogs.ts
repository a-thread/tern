import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useWeight } from '../../domain/weight/WeightContext';
import { isLoggedOn } from '../../domain/weight/models/weightEntry';
import { useSleep } from '../../domain/sleep/SleepContext';
import { isLoggedByHand } from '../../domain/sleep/models/sleepNight';
import { useMovement } from '../../domain/movement/MovementContext';
import { MovementSource } from '../../domain/movement/models/movementEntry';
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
  const nights = night && isLoggedByHand(night) ? [{ id: `night:${day}` }] : [];
  const movement = useMovement();
  return {
    ...useMealLogs(),
    [LogKind.Weight]:
      settings.trackWeight && weight.loaded
        ? weight.weightEntries.filter((e) => isLoggedOn(e.loggedAt, day))
        : null,
    [LogKind.Sleep]: sleep.enabled && sleep.loaded ? nights : null,
    [LogKind.Movement]:
      movement.enabled && movement.loaded
        ? movement.entries.filter(
            // Workouts read from the health app weren't logged here.
            (e) => e.day === day && e.source === MovementSource.Manual,
          )
        : null,
  };
}
