import { useMealLogs } from './useMealLogs';
import type { DayLogs } from '../models/logged';

/** Every tracker's logs, for the screen that shows them all. */
export function useDayLogs(): DayLogs {
  return {
    ...useMealLogs(),
  };
}
