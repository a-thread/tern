import { clockNight, typicalNight } from './clockTimes';
import { isNap } from './isNap';
import type { SleepNight } from './sleepNight';

/** Usual bedtime and wake time (minutes after midnight) over the last 14 nights with times; null with fewer than 3. */
export function usualTimes(
  nights: readonly SleepNight[],
): { bedMinutes: number; wakeMinutes: number; nights: number } | null {
  const timed = nights
    .filter((n) => n.times && !isNap(n, null))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-14);
  if (timed.length < 3) return null;
  const { bed, wake } = typicalNight(timed.map((n) => clockNight(n.times!)));
  return { bedMinutes: bed, wakeMinutes: wake, nights: timed.length };
}
