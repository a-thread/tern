import type { SleepEntry } from './sleepEntry';

export enum SleepSource {
  Manual = 'manual',
  HealthKit = 'healthKit',
  HealthConnect = 'healthConnect',
}

/** When someone was in bed and how long they slept. */
export type SleepTimes = {
  bedAt: string;
  wakeAt: string;
  asleepMinutes: number;
};

/** One night, filed under the day it ended (`day`, YYYY-MM-DD). A rating alone has no times. */
export type SleepNight = {
  day: string;
  times: SleepTimes | null;
  rating: number | null;
  source: SleepSource;
};

export class SleepLimits {
  /** Stretches of one source closer than this belong to the same sleep. */
  static readonly GAP_MINUTES = 60;
  /** So do two longer stretches either side of a wakeful spell in the night. */
  static readonly WAKEFUL_GAP_MINUTES = 3 * 60;
  static readonly LONG_STRETCH_MINUTES = 90;
  /** Joined, they can't span more than this, or a day in bed would all become one night. */
  static readonly MAX_JOINED_MINUTES = 12 * 60;
  /** A night logged by hand can't be longer than this. */
  static readonly MAX_NIGHT_MINUTES = 16 * 60;
  /** Where a new night's times start before there's any history. */
  static readonly DEFAULT_BED_MINUTES = 23 * 60;
  static readonly DEFAULT_WAKE_MINUTES = 7 * 60;
}

const minutesBetween = (a: string, b: string) =>
  (Date.parse(b) - Date.parse(a)) / 60_000;

/** A night logged by hand, from its bedtime and wake time. */
export const manualTimes = (bedAt: string, wakeAt: string): SleepTimes => ({
  bedAt,
  wakeAt,
  asleepMinutes: Math.round(minutesBetween(bedAt, wakeAt)),
});

export const isValidNight = (bedAt: string, wakeAt: string) => {
  const minutes = minutesBetween(bedAt, wakeAt);
  return minutes > 0 && minutes <= SleepLimits.MAX_NIGHT_MINUTES;
};

/**
 * Health nights and nights logged by hand, one per day. Times logged by hand win, since they are
 * a deliberate correction; a rating alone rates the health app's night.
 */
export function mergeNights(
  health: Readonly<Record<string, SleepNight>>,
  entries: readonly SleepEntry[],
): Record<string, SleepNight> {
  const out: Record<string, SleepNight> = { ...health };
  for (const e of entries) {
    const own = e.bedAt && e.wakeAt ? manualTimes(e.bedAt, e.wakeAt) : null;
    const read = health[e.day];
    if (own) {
      out[e.day] = {
        day: e.day,
        times: own,
        rating: e.rating,
        source: SleepSource.Manual,
      };
    } else if (read) {
      out[e.day] = { ...read, rating: e.rating };
    } else {
      out[e.day] = {
        day: e.day,
        times: null,
        rating: e.rating,
        source: SleepSource.Manual,
      };
    }
  }
  return out;
}

/** Nights from `from` to `to` that have times, oldest first, for Trends. */
export function timedNights(
  nights: Readonly<Record<string, SleepNight>>,
  from: string,
  to: string,
): (SleepNight & { times: SleepTimes })[] {
  return Object.values(nights)
    .filter((n): n is SleepNight & { times: SleepTimes } =>
      Boolean(n.times && n.day >= from && n.day <= to),
    )
    .sort((a, b) => a.day.localeCompare(b.day));
}
