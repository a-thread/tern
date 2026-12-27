import { clockTime } from '@shared/utils/date';
import type { ReminderConfig, PlannedReminder } from './reminder';

/** Shift a time by `deltaMinutes`, wrapping at midnight. */
export function stepMinutes(minutes: number, deltaMinutes: number): number {
  return (((minutes + deltaMinutes) % 1440) + 1440) % 1440;
}

/** Shift a weekday (1–7), wrapping around the week. */
export function stepWeekday(weekday: number, delta: number): number {
  return ((((weekday - 1 + delta) % 7) + 7) % 7) + 1;
}

/** "12:30 pm" */
export const formatMinutes = clockTime;

/** Water reminder times in minutes, from start through end. */
export function waterTimes(w: ReminderConfig['water']): number[] {
  const step = Math.max(1, Math.round(w.everyHours)) * 60;
  const times: number[] = [];
  for (let t = w.start; t <= w.end && times.length < 12; t += step)
    times.push(t);
  return times;
}

/** Upcoming reminder times, optionally skipping today; weekly reminders use their weekday. */
export function upcomingDates(
  r: Pick<PlannedReminder, 'hour' | 'minute' | 'weekday'>,
  now: Date,
  days: number,
  skipToday = false,
): Date[] {
  const out: Date[] = [];
  for (let i = skipToday ? 1 : 0; i < days; i++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + i,
      r.hour,
      r.minute,
    );
    if (date <= now) continue;
    // Match settings: 1 = Sunday through 7 = Saturday.
    if (r.weekday && date.getDay() + 1 !== r.weekday) continue;
    out.push(date);
  }
  return out;
}

/** The reminder's time on a day key. */
export function reminderTimeOn(
  r: Pick<PlannedReminder, 'hour' | 'minute'>,
  day: string,
): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, r.hour, r.minute);
}
