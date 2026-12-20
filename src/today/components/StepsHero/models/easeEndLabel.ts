import { addDays, formatShortDate, weekdayName } from '@shared/utils/date';

/** A weekday, unless it would read as today's own ("by Friday" on a Friday): then the date. */
export function easeEndLabel(endsOn: string, today: string): string {
  return endsOn <= addDays(today, 6)
    ? weekdayName(endsOn, { inSentence: true })
    : formatShortDate(endsOn);
}
