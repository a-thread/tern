import { addDays } from '@shared/utils/date';
import type { QuietHours } from '../../settings/models/quietHours';
import { timedNights, type SleepNight } from './sleepNight';
import {
  clockNight,
  DAY_MINUTES,
  minutesApart,
  typicalNight,
} from './clockTimes';
import { isNap } from './isNap';

class UsualSleep {
  /** Older nights may be from a schedule someone no longer keeps. */
  static readonly RECENT_DAYS = 21;
  static readonly MIN_NIGHTS = 7;
  /** A night is typical when it starts and ends this close to the usual times. */
  static readonly NEAR_MINUTES = 2 * 60;
  /** Two late weekend nights a week still count as a steady schedule; shifts that swap don't. */
  static readonly MIN_TYPICAL_SHARE = 2 / 3;
  /** Rounded, so a few minutes' drift from night to night doesn't reschedule every reminder. */
  static readonly ROUND_TO = 15;
}

const round = (minutes: number) =>
  (Math.round(minutes / UsualSleep.ROUND_TO) * UsualSleep.ROUND_TO) %
  DAY_MINUTES;

/**
 * When someone is usually asleep; null without a week of recent nights at steady times.
 * Nights up to `movedOn`, when the phone changed time zones, would read at the wrong hours here.
 */
export function usualSleepHours(
  nights: Readonly<Record<string, SleepNight>>,
  today: string,
  movedOn: string | null = null,
): QuietHours | null {
  const recent = timedNights(
    nights,
    addDays(today, -(UsualSleep.RECENT_DAYS - 1)),
    today,
  )
    .filter((n) => (!movedOn || n.day > movedOn) && !isNap(n, null))
    .map((n) => clockNight(n.times));
  if (recent.length < UsualSleep.MIN_NIGHTS) return null;

  const { bed, wake } = typicalNight(recent);
  const typical = recent.filter(
    (n) =>
      minutesApart(n.bed, bed) <= UsualSleep.NEAR_MINUTES &&
      minutesApart(n.wake, wake) <= UsualSleep.NEAR_MINUTES,
  );
  if (typical.length / recent.length < UsualSleep.MIN_TYPICAL_SHARE)
    return null;

  const hours = { from: round(bed), to: round(wake) };
  return hours.from === hours.to ? null : hours;
}
