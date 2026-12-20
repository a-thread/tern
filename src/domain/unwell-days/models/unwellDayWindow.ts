import { addDays } from '@shared/utils/date';

export class UnwellDayWindow {
  /** Back far enough to fill in a flare that kept someone off the app for days. */
  static readonly BACK_DAYS = 7;
  /** Days after today that "keep going" may mark ahead. */
  static readonly AHEAD_DAYS = 3;
}

/** Days that can be marked or unmarked: a week back through a few days ahead. */
export function canEditUnwellDay(day: string, today: string): boolean {
  return (
    day >= addDays(today, -UnwellDayWindow.BACK_DAYS) &&
    day <= addDays(today, UnwellDayWindow.AHEAD_DAYS)
  );
}
