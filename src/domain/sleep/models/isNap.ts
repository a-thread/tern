import {
  inQuietHours,
  type QuietHours,
} from '../../settings/models/quietHours';
import { SleepLimits, SleepSource, type SleepNight } from './sleepNight';
import { clockMinutes, DAY_MINUTES } from './clockTimes';

const MAX_NAP_MINUTES = 3 * 60;
/** Sleep starting this soon after the usual wake time is a very late night, not a nap. */
const LATE_NIGHT_MINUTES = 3 * 60;

/** A short daytime sleep the health app recorded with no night beside it, as when a ring was charging. */
export function isNap(
  { times, source }: SleepNight,
  usual: QuietHours | null,
): boolean {
  if (!times || source === SleepSource.Manual) return false;
  if (times.asleepMinutes >= MAX_NAP_MINUTES) return false;
  const asleep = {
    from: clockMinutes(times.bedAt),
    to: clockMinutes(times.wakeAt),
  };
  const { from, to } = usual ?? {
    from: SleepLimits.DEFAULT_BED_MINUTES,
    to: SleepLimits.DEFAULT_WAKE_MINUTES,
  };
  const night = { from, to: (to + LATE_NIGHT_MINUTES) % DAY_MINUTES };
  return !inQuietHours(asleep.from, night) && !inQuietHours(night.from, asleep);
}
