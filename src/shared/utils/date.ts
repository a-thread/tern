import { Language, t } from '../i18n/i18n';

/** Local calendar date as YYYY-MM-DD — the "day" a log entry or award belongs to. */
export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The local-midnight Date for a YYYY-MM-DD key. */
export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** `key` moved by `n` calendar days (DST-safe: works on the date, not on 24h blocks). */
export function addDays(key: string, n: number): string {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** The Monday of the week containing `key` (weeks run Monday to Sunday). */
export function weekStartKey(key: string): string {
  const d = parseDayKey(key);
  return addDays(key, -((d.getDay() + 6) % 7));
}

/** Milliseconds until the next local midnight. */
export function msUntilMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

class CalendarNames {
  /** Sunday first, as `Date.getDay()` counts. */
  static readonly WEEKDAYS = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ] as const;
  static readonly MONTHS = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ] as const;
}

const looked = new Map<string, string>();
Language.onChange(() => looked.clear());
/** A date reads the same every time until the language changes. */
const once = (key: string, write: () => string) => {
  let text = looked.get(key);
  if (text === undefined) looked.set(key, (text = write()));
  return text;
};

const shortMonth = (d: Date) =>
  once(`m${d.getMonth()}`, () =>
    t(`date.monthShort.${CalendarNames.MONTHS[d.getMonth()]}`),
  );

/**
 * "Tuesday", capitalized as a label even where the language writes it lowercase ("martes").
 * `inSentence` keeps the language's own case, for a day inside a sentence ("el martes").
 */
export const weekdayName = (key: string, { inSentence = false } = {}) => {
  const name = t(
    `date.weekday.${CalendarNames.WEEKDAYS[parseDayKey(key).getDay()]}`,
  );
  return inSentence ? name : name.charAt(0).toUpperCase() + name.slice(1);
};
export const weekdayLetter = (key: string) =>
  t(`date.weekdayLetter.${CalendarNames.WEEKDAYS[parseDayKey(key).getDay()]}`);

/** Whether the language reads time on a 24-hour clock ("19:05"), with no am/pm. */
export const uses24HourClock = () => (t('date.hourCycle') as string) === '24';

/** "Thu" */
export const weekdayShort = (key: string) =>
  t(`date.weekdayShort.${CalendarNames.WEEKDAYS[parseDayKey(key).getDay()]}`);

/** "Saturday, Sep 13"; `inSentence` for one inside a sentence ("el sábado, 13 de sep"). */
export function formatLongDate(
  key: string,
  { inSentence = false } = {},
): string {
  const d = parseDayKey(key);
  return t('date.long', {
    weekday: weekdayName(key, { inSentence }),
    month: shortMonth(d),
    day: d.getDate(),
  });
}

/** "Aug 2" */
export function formatShortDate(key: string): string {
  return once(`s${key}`, () => {
    const d = parseDayKey(key);
    return t('date.short', { month: shortMonth(d), day: d.getDate() });
  });
}

/** "Aug 2 – 8", or "Jul 29 – Aug 4" across a month end; one day reads as "Aug 2". */
export function formatDayRange(from: string, to: string): string {
  if (from === to) return formatShortDate(from);
  const a = parseDayKey(from);
  const b = parseDayKey(to);
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? t('date.rangeInMonth', {
        month: shortMonth(a),
        from: a.getDate(),
        to: b.getDate(),
      })
    : t('date.range', { from: formatShortDate(from), to: formatShortDate(to) });
}

/** "March" */
export function monthName(key: string): string {
  return t(`date.month.${CalendarNames.MONTHS[parseDayKey(key).getMonth()]}`);
}

/** Whether `day` is `today` or the day before: the days that can still be filled in. */
export const isTodayOrYesterday = (day: string, today: string) =>
  day === today || day === addDays(today, -1);

/** "Today", "Yesterday", or the weekday ("Tuesday") for an earlier day. */
export function dayWord(day: string, today: string): string {
  if (day === today) return t('date.today');
  if (day === addDays(today, -1)) return t('date.yesterday');
  return weekdayName(day);
}

/** "7:02 am", from minutes since midnight. */
export function clockTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  // A language on a 24-hour clock writes both as `{{hour24}}:{{minute}}`.
  return t(h < 12 ? 'date.am' : 'date.pm', {
    hour: h % 12 || 12,
    hour24: String(h).padStart(2, '0'),
    minute: String(minutes % 60).padStart(2, '0'),
  });
}

/** `now`'s clock time on `day`, as an ISO timestamp: when something logged after the fact is dated. */
export function atTimeOn(day: string, now: Date = new Date()): string {
  const d = parseDayKey(day);
  d.setHours(
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds(),
  );
  return d.toISOString();
}
