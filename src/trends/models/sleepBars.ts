import { addDays, parseDayKey, weekStartKey } from '@shared/utils/date';
import {
  timedNights,
  type SleepNight,
} from '../../domain/sleep/models/sleepNight';
import { TrendRange, TrendRanges } from './trendRange';

/** One bar of the sleep card: from bedtime to waking, in minutes after 6 pm. */
export type SleepBar = {
  key: string;
  bed: number;
  wake: number;
  rated: boolean;
};

/** The chart runs from 6 pm to noon, or on to the latest wake time when a night runs later. */
export class SleepChart {
  static readonly LENGTH = 18 * 60;
  static readonly MAX = 24 * 60;
}

/** Minutes from 6 pm the evening before `day`, the top of the chart. */
export const afterSixPm = (day: string, iso: string) => {
  const top = parseDayKey(addDays(day, -1));
  top.setHours(18);
  return Math.min(
    Math.max(Math.round((Date.parse(iso) - top.getTime()) / 60_000), 0),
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
  /** How far down the chart runs, in minutes after 6 pm. */
  length: number;
  averageMinutes: number | null;
  usualBed: number | null;
  count: number;
} {
  const from = addDays(today, -(TrendRanges.DAYS[range] - 1));
  const timed = timedNights(nights, from, today);
  const each = timed.map((n) => ({
    key: n.day,
    bed: afterSixPm(n.day, n.times.bedAt),
    wake: afterSixPm(n.day, n.times.wakeAt),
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
  const latest = Math.max(0, ...bars.map((b) => b.wake));
  return {
    bars,
    length: Math.max(SleepChart.LENGTH, Math.ceil(latest / 60) * 60),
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
