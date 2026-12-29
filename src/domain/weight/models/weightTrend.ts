import { dayKey } from '@shared/utils/date';
import type { WeightEntry } from './weightEntry';

export class TrendSmoothing {
  static readonly POINTS = 30;

  /** Smoothing weight of each new reading — low, so one heavy or light day barely moves the line. */
  static readonly ALPHA = 0.3;
}

/** The end of `trend` that comes from weigh-ins on or after `from`, a day key. */
export function trendSince(
  trend: number[],
  entries: WeightEntry[],
  from: string,
): number[] {
  const count = entries.filter(
    (e) => dayKey(new Date(e.loggedAt)) >= from,
  ).length;
  return count ? trend.slice(-count) : [];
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
