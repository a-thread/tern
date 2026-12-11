import { addDays, parseDayKey, weekStartKey } from '@shared/utils/date';
import {
  timedNights,
  type SleepNight,
} from '../../domain/sleep/models/sleepNight';
import { TrendRange, TrendRanges } from './trendRange';

/** One bar of the sleep card: from bedtime to waking, in minutes after noon the day before. */
export type SleepBar = {
  key: string;
  bed: number;
  wake: number;
  rated: boolean;
};

/** The chart shows 6 pm to noon, widened to the earliest bedtime and latest wake in the range. */
export class SleepChart {
  static readonly TOP = 6 * 60;
  static readonly BOTTOM = 24 * 60;
  static readonly MAX = 36 * 60;
}

/** Minutes from noon the day before `day`, which any night ending on `day` starts after. */
export const fromNoon = (day: string, iso: string) => {
  const noon = parseDayKey(addDays(day, -1));
  noon.setHours(12);
  return Math.min(
    Math.max(Math.round((Date.parse(iso) - noon.getTime()) / 60_000), 0),
    SleepChart.MAX,
  );
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/**
 * Each night in the range as a bar; half a year is one bar a week (its median night), as the
 * other cards draw it. Where bars sit shows how regular bedtimes are, not only how long nights were.
 */
export function sleepBars(
  nights: Readonly<Record<string, SleepNight>>,
  range: TrendRange,
  today: string,
): {
  bars: SleepBar[];
  /** The chart's top and bottom, in minutes after noon the day before. */
  top: number;
  bottom: number;
  averageMinutes: number | null;
  usualBed: number | null;
  count: number;
} {
  const from = addDays(today, -(TrendRanges.DAYS[range] - 1));
  const timed = timedNights(nights, from, today);
  const each = timed.map((n) => ({
    key: n.day,
    bed: fromNoon(n.day, n.times.bedAt),
    wake: fromNoon(n.day, n.times.wakeAt),
    rated: n.rating !== null,
  }));
  let bars = each;
  if (range === TrendRange.SixMonths) {
    const weeks = new Map<string, SleepBar[]>();
    for (const b of each) {
      const week = weekStartKey(b.key);
      weeks.set(week, [...(weeks.get(week) ?? []), b]);
    }
    bars = [...weeks.entries()].map(([week, list]) => ({
      key: week,
      bed: median(list.map((b) => b.bed)),
      wake: median(list.map((b) => b.wake)),
      rated: list.some((b) => b.rated),
    }));
  }
  return {
    bars,
    top: Math.min(
      SleepChart.TOP,
      ...bars.map((b) => Math.floor(b.bed / 60) * 60),
    ),
    bottom: Math.max(
      SleepChart.BOTTOM,
      ...bars.map((b) => Math.ceil(b.wake / 60) * 60),
    ),
    count: timed.length,
    averageMinutes: timed.length
      ? Math.round(
          timed.reduce((sum, n) => sum + n.times.asleepMinutes, 0) /
            timed.length,
        )
      : null,
    usualBed: timed.length ? median(each.map((b) => b.bed)) : null,
  };
}
