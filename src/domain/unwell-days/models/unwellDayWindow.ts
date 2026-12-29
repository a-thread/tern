import { addDays } from '@shared/utils/date';

export class UnwellDayWindow {
  /** Back far enough to fill in a flare that kept someone off the app for days. */
  static readonly BACK_DAYS = 7;
  static readonly AHEAD_DAYS = 3;
}

export function canEditUnwellDay(day: string, today: string): boolean {
  return (
    day >= addDays(today, -UnwellDayWindow.BACK_DAYS) &&
    day <= addDays(today, UnwellDayWindow.AHEAD_DAYS)
  );
}
