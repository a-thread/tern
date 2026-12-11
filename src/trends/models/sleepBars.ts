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
  /** 1 to 5, or null when not rated. */
  rating: number | null;
};

/** The chart shows 6 pm to noon, widened to the earliest bedtime and latest wake in the range. */
export class SleepChart {
  static readonly TOP = 6 * 60;
  static readonly BOTTOM = 24 * 60;
  static readonly MAX = 36 * 60;
  /** How strongly a bar is filled, by rating 1 to 5: pale for a restless night, full for a well-rested one. */
  static readonly SHADES = [0.2, 0.4, 0.6, 0.8, 1];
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

/** A week's typical rating: the middle one of its rated nights, rounded to a whole rating. */
function middleRating(list: readonly SleepBar[]): number | null {
  const ratings = list
    .map((b) => b.rating)
    .filter((r): r is number => r !== null);
  return ratings.length ? Math.round(median(ratings)) : null;
}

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
  /** One place per day in the range (per week for half a year), empty where nothing was recorded. */
  slots: { key: string; bar: SleepBar | null }[];
  /** The chart's top and bottom, in minutes after noon the day before. */
  top: number;
  bottom: number;
  averageMinutes: number | null;
  usualBed: number | null;
  count: number;
  /** The average rating over the rated nights in range; null when none were rated. */
  averageRating: number | null;
} {
  const from = addDays(today, -(TrendRanges.DAYS[range] - 1));
  const timed = timedNights(nights, from, today);
  const each = timed.map((n) => ({
    key: n.day,
    bed: fromNoon(n.day, n.times.bedAt),
    wake: fromNoon(n.day, n.times.wakeAt),
    rating: n.rating,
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
      rating: middleRating(list),
    }));
  }
  const rated = Object.values(nights).filter(
    (n): n is SleepNight & { rating: number } =>
      n.rating !== null && n.day >= from && n.day <= today,
  );
  const byKey = new Map(bars.map((b) => [b.key, b]));
  const last = range === TrendRange.SixMonths ? weekStartKey(today) : today;
  const slotCount =
    range === TrendRange.SixMonths
      ? TrendRanges.WEEKLY_BARS
      : TrendRanges.DAYS[range];
  const step = range === TrendRange.SixMonths ? 7 : 1;
  const slots = Array.from({ length: slotCount }, (_, i) => {
    const key = addDays(last, -(slotCount - 1 - i) * step);
    return { key, bar: byKey.get(key) ?? null };
  });
  return {
    bars,
    slots,
    averageRating: rated.length
      ? rated.reduce((sum, n) => sum + n.rating, 0) / rated.length
      : null,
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
