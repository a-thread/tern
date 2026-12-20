import {
  digestionDays,
  type DigestionEntry,
} from '@/domain/digestion/models/digestionEntry';
import { addDays, weekStartKey } from '@shared/utils/date';
import { TrendRange, TrendRanges } from '@/trends/models/trendRange';

/** One place on the forecast: a day, or a week for half a year. */
export type DigestionSlot = {
  /** The day, or the week's first day. */
  key: string;
  /** Average of everything logged in it; null with nothing logged. */
  rating: number | null;
};

export function digestionSlots(
  entries: readonly DigestionEntry[],
  range: TrendRange,
  today: string,
): DigestionSlot[] {
  const weekly = range === TrendRange.SixMonths;
  const count = weekly ? TrendRanges.WEEKLY_BARS : TrendRanges.DAYS[range];
  const step = weekly ? 7 : 1;
  const last = weekly ? weekStartKey(today) : today;
  const first = addDays(last, -(count - 1) * step);
  const days = digestionDays(entries, first, today);
  return Array.from({ length: count }, (_, i) => {
    const key = addDays(first, i * step);
    const inSlot = days.filter(
      (d) => (weekly ? weekStartKey(d.day) : d.day) === key,
    );
    const logged = inSlot.reduce((sum, d) => sum + d.count, 0);
    return {
      key,
      rating: logged
        ? inSlot.reduce((sum, d) => sum + d.average * d.count, 0) / logged
        : null,
    };
  });
}
