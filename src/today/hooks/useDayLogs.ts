import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useWeight } from '../../domain/weight/WeightContext';
import { isLoggedOn } from '../../domain/weight/models/weightEntry';
import { LogKind } from '@shared/components/LogReward/models/logKind';
import { useMealLogs } from '@shared/components/LogReward/hooks/useMealLogs';
import type { DayLogs } from '@shared/components/LogReward/models/logged';

/** Every tracker's logs, for the screen that shows them all. */
export function useDayLogs(): DayLogs {
  const { day } = useViewedDay();
  const { settings } = useSettings();
  const weight = useWeight();
  return {
    ...useMealLogs(),
    [LogKind.Weight]:
      settings.trackWeight && weight.loaded
        ? weight.weightEntries.filter((e) => isLoggedOn(e.loggedAt, day))
        : null,
  };
}
