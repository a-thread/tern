import { TrendRange } from '@shared/models/trendRange';
import { monthName, weekdayLetter } from '@shared/utils/date';

/** A letter under each day of a week, and under each month's first point over 6 months. */
export function axisLetters(
  days: readonly string[],
  range: TrendRange,
): string[] {
  if (range === TrendRange.Week) return days.map(weekdayLetter);
  return days.map((day, i) => {
    const month = monthName(day);
    return i > 0 && monthName(days[i - 1]) === month ? '' : month[0];
  });
}
