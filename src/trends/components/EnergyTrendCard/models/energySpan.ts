import { TrendRange, TrendRanges } from '@/trends/models/trendRange';

/** How the range is drawn: a point a day, or a week apart for half a year. */
export const energySpan = (range: TrendRange) =>
  range === TrendRange.SixMonths
    ? { count: TrendRanges.WEEKLY_BARS, stepDays: 7 }
    : { count: TrendRanges.DAYS[range], stepDays: 1 };
