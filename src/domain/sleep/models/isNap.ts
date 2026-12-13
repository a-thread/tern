import { SleepSource, type SleepNight } from './sleepNight';
import { clockNight } from './clockTimes';

class Nap {
  static readonly MAX_MINUTES = 3 * 60;
  /** Sleep touching these hours is a night, however short; until 10 am, as after being up all night. */
  static readonly NIGHT_FROM = 23 * 60;
  static readonly NIGHT_TO = 10 * 60;
}

/** A short daytime sleep the health app recorded with no night beside it, as when a ring was charging. */
export function isNap({ times, source }: SleepNight): boolean {
  if (!times || source === SleepSource.Manual) return false;
  if (times.asleepMinutes >= Nap.MAX_MINUTES) return false;
  const { bed, wake } = clockNight(times);
  return (
    bed >= Nap.NIGHT_TO &&
    bed < Nap.NIGHT_FROM &&
    wake > bed &&
    wake <= Nap.NIGHT_FROM
  );
}
