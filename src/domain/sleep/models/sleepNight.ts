import { addDays, dayKey } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { SleepEntry } from './sleepEntry';

/** What a stretch of a night was, as the health apps record it. */
export enum SleepStage {
  InBed = 'inBed',
  /** Asleep, with no stage given (older devices, a phone's own estimate). */
  Asleep = 'asleep',
  Awake = 'awake',
  Light = 'light',
  Deep = 'deep',
  Rem = 'rem',
}

const ASLEEP: readonly SleepStage[] = [
  SleepStage.Asleep,
  SleepStage.Light,
  SleepStage.Deep,
  SleepStage.Rem,
];
const STAGED: readonly SleepStage[] = [
  SleepStage.Light,
  SleepStage.Deep,
  SleepStage.Rem,
];

/** One stretch read from the health app. `source` tells a ring from a watch from the phone. */
export type SleepSample = {
  start: string;
  end: string;
  stage: SleepStage;
  source: string;
};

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
  /** A night logged by hand can't be longer than this. */
  static readonly MAX_NIGHT_MINUTES = 16 * 60;
  /** Where a new night's times start before there's any history. */
  static readonly DEFAULT_BED_MINUTES = 23 * 60;
  static readonly DEFAULT_WAKE_MINUTES = 7 * 60;
}

/** The 1 to 5 scale a night is rated on, and its words. */
export class SleepScale {
  static readonly RATINGS = [1, 2, 3, 4, 5] as const;

  static readonly WORDS = [
    t('domain.sleep.restless'),
    t('domain.sleep.poor'),
    t('domain.sleep.okay'),
    t('domain.sleep.rested'),
    t('domain.sleep.wellRested'),
  ];
}

export const isValidSleepRating = (n: number) =>
  Number.isInteger(n) && n >= 1 && n <= SleepScale.RATINGS.length;

export const sleepRatingWord = (rating: number) =>
  SleepScale.WORDS[
    Math.min(Math.max(Math.round(rating), 1), SleepScale.WORDS.length) - 1
  ];

const minutesBetween = (a: string, b: string) =>
  (Date.parse(b) - Date.parse(a)) / 60_000;

/** A whole sleep from one source: its samples merged across short gaps. */
type Session = {
  source: string;
  bedAt: string;
  wakeAt: string;
  asleepMinutes: number;
  staged: boolean;
  /** Recorded sleep itself, not only time in bed. */
  measured: boolean;
};

/** Total minutes covered by `samples`, counting overlaps once. */
function coveredMinutes(samples: readonly SleepSample[]): number {
  const spans = samples
    .map((s) => [Date.parse(s.start), Date.parse(s.end)] as const)
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0]);
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of spans) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return Math.round(total / 60_000);
}

function sessionsOf(source: string, samples: SleepSample[]): Session[] {
  const sorted = [...samples].sort((a, b) => a.start.localeCompare(b.start));
  const groups: SleepSample[][] = [];
  let groupEnd = -Infinity;
  for (const s of sorted) {
    const start = Date.parse(s.start);
    if (start - groupEnd > SleepLimits.GAP_MINUTES * 60_000 || !groups.length)
      groups.push([]);
    groups[groups.length - 1].push(s);
    groupEnd = Math.max(groupEnd, Date.parse(s.end));
  }
  return groups.map((group) => {
    const asleep = group.filter((s) => ASLEEP.includes(s.stage));
    // Some trackers only write "in bed"; then that's the best measure there is.
    const counted = asleep.length ? asleep : group;
    const starts = group.map((s) => s.start).sort();
    const ends = group.map((s) => s.end).sort();
    return {
      source,
      bedAt: starts[0],
      wakeAt: ends[ends.length - 1],
      asleepMinutes: coveredMinutes(counted),
      staged: group.some((s) => STAGED.includes(s.stage)),
      measured: asleep.length > 0,
    };
  });
}

/**
 * Each day's night from the health app's samples. The night is the longest sleep that ended on that
 * day, so night shifts work and naps are left out. When several sources recorded it (a ring and a
 * watch), one is used, never added together: the one with stages, else one that recorded sleep
 * rather than only time in bed, else the one with most sleep.
 */
export function nightsFromSamples(
  samples: readonly SleepSample[],
  source: SleepSource,
): Record<string, SleepNight> {
  const bySource = new Map<string, SleepSample[]>();
  for (const s of samples) {
    if (!bySource.has(s.source)) bySource.set(s.source, []);
    bySource.get(s.source)?.push(s);
  }
  const best = new Map<string, Session>();
  const better = (a: Session, b: Session) =>
    a.staged !== b.staged
      ? a.staged
      : a.measured !== b.measured
        ? a.measured
        : a.asleepMinutes > b.asleepMinutes;
  for (const [name, list] of bySource) {
    // Each source's own night first (its longest), then the best source.
    const longest = new Map<string, Session>();
    for (const session of sessionsOf(name, list)) {
      const day = dayKey(new Date(session.wakeAt));
      const held = longest.get(day);
      if (!held || session.asleepMinutes > held.asleepMinutes)
        longest.set(day, session);
    }
    for (const [day, session] of longest) {
      const held = best.get(day);
      if (!held || better(session, held)) best.set(day, session);
    }
  }
  const out: Record<string, SleepNight> = {};
  for (const [day, s] of best) {
    if (s.asleepMinutes <= 0) continue;
    out[day] = {
      day,
      times: {
        bedAt: s.bedAt,
        wakeAt: s.wakeAt,
        asleepMinutes: s.asleepMinutes,
      },
      rating: null,
      source,
    };
  }
  return out;
}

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
    out[e.day] = own
      ? { day: e.day, times: own, rating: e.rating, source: SleepSource.Manual }
      : read
        ? { ...read, rating: e.rating }
        : {
            day: e.day,
            times: null,
            rating: e.rating,
            source: SleepSource.Manual,
          };
  }
  return out;
}

/** Minutes after midnight on the phone's clock. */
const clockMinutes = (iso: string) => {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};

/** Usual bedtime and wake time (minutes after midnight) over the last 14 nights with times; null with fewer than 3. */
export function usualTimes(
  nights: readonly SleepNight[],
): { bedMinutes: number; wakeMinutes: number; nights: number } | null {
  const timed = nights
    .filter((n) => n.times)
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-14);
  if (timed.length < 3) return null;
  // Bedtimes either side of midnight: count the small hours as the night before's late evening.
  const beds = timed.map((n) => {
    const m = clockMinutes(n.times!.bedAt);
    return m < 12 * 60 ? m + 24 * 60 : m;
  });
  const wakes = timed.map((n) => clockMinutes(n.times!.wakeAt));
  return {
    bedMinutes: median(beds) % (24 * 60),
    wakeMinutes: median(wakes),
    nights: timed.length,
  };
}

/** An ISO time on the evening before `day` (from noon) or the morning of it, for `minutes` after midnight. */
export function timeAround(day: string, minutes: number): string {
  const evening = minutes >= 12 * 60;
  const [y, m, d] = (evening ? addDays(day, -1) : day).split('-').map(Number);
  return new Date(
    y,
    m - 1,
    d,
    Math.floor(minutes / 60),
    minutes % 60,
  ).toISOString();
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
