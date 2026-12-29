import { dayKey } from '@shared/utils/date';
import { TrendRange } from '@shared/models/trendRange';
import { Frequency } from '@shared/models/frequency';
import type { WeightEntry } from './weightEntry';

export class TrendSmoothing {
  static readonly POINTS = 30;

  /** Smoothing weight of each new reading — low, so one heavy or light day barely moves the line. */
  static readonly ALPHA = 0.3;
}

/** EMA, oldest to newest, from newest-first entries. */
export function computeTrend(
  entriesNewestFirst: WeightEntry[],
  maxPoints: number = TrendSmoothing.POINTS,
): number[] {
  const trend: number[] = [];
  for (const entry of [...entriesNewestFirst].reverse()) {
    const prev = trend[trend.length - 1];
    const next =
      prev === undefined
        ? entry.lb
        : prev + TrendSmoothing.ALPHA * (entry.lb - prev);
    trend.push(Math.round(next * 100) / 100);
  }
  return maxPoints > 0 ? trend.slice(-maxPoints) : [];
}

/** Weekly weigh-ins never put two in a week, so the Week period looks back a month instead. */
export function weightRange(
  chosen: TrendRange,
  weighIns: Frequency,
): TrendRange {
  return chosen === TrendRange.Week && weighIns === Frequency.Weekly
    ? TrendRange.Month
    : chosen;
}

function entriesInRange(
  entriesNewestFirst: WeightEntry[],
  rangeDays: number,
  now: Date,
): WeightEntry[] {
  const cutoff = Number.isFinite(rangeDays)
    ? new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (rangeDays - 1),
      ).getTime()
    : -Infinity;
  return entriesNewestFirst.filter(
    (e) => new Date(e.loggedAt).getTime() >= cutoff,
  );
}

/** Smoothed over the full history, then cut to `rangeDays` (Infinity for all). Newest-first input. */
export function weightTrendFor(
  entriesNewestFirst: WeightEntry[],
  rangeDays: number,
  now: Date = new Date(),
): number[] {
  const inRange = entriesInRange(entriesNewestFirst, rangeDays, now).length;
  const all = computeTrend(entriesNewestFirst, entriesNewestFirst.length);
  return inRange ? all.slice(all.length - inRange) : [];
}

/** The day of each point `weightTrendFor` returns for the same range, oldest first. */
export function weightTrendDaysFor(
  entriesNewestFirst: WeightEntry[],
  rangeDays: number,
  now: Date = new Date(),
): string[] {
  return entriesInRange(entriesNewestFirst, rangeDays, now)
    .map((e) => dayKey(new Date(e.loggedAt)))
    .reverse();
}
