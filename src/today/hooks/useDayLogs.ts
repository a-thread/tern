import { useMealLogs } from '@shared/components/LogReward/hooks/useMealLogs';
import type { DayLogs } from '@shared/components/LogReward/models/logged';

/** Every tracker's logs, for the screen that shows them all. */
export function useDayLogs(): DayLogs {
  return {
    ...useMealLogs(),
  };
}
