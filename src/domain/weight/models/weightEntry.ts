import { formatDecimal } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import {
  clockTime,
  dayKey,
  formatShortDate,
  weekdayShort,
} from '@shared/utils/date';

/** `loggedAt` is an ISO timestamp; use `formatLoggedAt` to display it. */
export type WeightEntry = { id: string; lb: number; loggedAt: string };

/** Whether a weigh-in falls on today's local calendar date. */
export function isLoggedToday(iso: string, now: Date = new Date()): boolean {
  return dayKey(new Date(iso)) === dayKey(now);
}

/** Whether a weigh-in logged at `iso` falls on the local day `day` (YYYY-MM-DD). */
export function isLoggedOn(iso: string, day: string): boolean {
  return dayKey(new Date(iso)) === day;
}

/** "Today, 7:02 am" · "Yesterday, 7:14 am" · "Thu, 6:58 am" · "Aug 3, 7:00 am" */
export function formatLoggedAt(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const time = clockTime(d.getHours() * 60 + d.getMinutes());
  const startOfDay = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const daysAgo = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  const key = dayKey(d);
  const day =
    daysAgo === 0
      ? t('date.today')
      : daysAgo === 1
        ? t('date.yesterday')
        : daysAgo > 1 && daysAgo < 7
          ? weekdayShort(key)
          : formatShortDate(key);
  return t('date.dayAndTime', { day, time });
}

/** "+1.2", "−1.2", or "0.0" (never "−0.0"). */
export function signedChange(value: number, digits = 1): string {
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return formatDecimal((0).toFixed(digits));
  return `${rounded > 0 ? '+' : '−'}${formatDecimal(Math.abs(rounded).toFixed(digits))}`;
}
