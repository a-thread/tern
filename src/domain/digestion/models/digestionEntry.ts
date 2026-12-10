import { t } from '@shared/i18n/i18n';

/** One bowel movement, rated 1 (rough) to 5 (went great). `day` is the local day (YYYY-MM-DD). */
export type DigestionEntry = {
  id: string;
  day: string;
  rating: number;
  loggedAt: string;
};

/** The 1 to 5 scale and a word for each rating, so a bare number has some meaning. */
export class DigestionScale {
  static readonly RATINGS = [1, 2, 3, 4, 5] as const;

  static readonly WORDS = [
    t('domain.digestion.rough'),
    t('domain.digestion.hardGoing'),
    t('domain.digestion.okay'),
    t('domain.digestion.good'),
    t('domain.digestion.wentGreat'),
  ];
}

export const isValidRating = (n: number) =>
  Number.isInteger(n) && n >= 1 && n <= DigestionScale.RATINGS.length;

export const ratingWord = (rating: number) =>
  DigestionScale.WORDS[
    Math.min(Math.max(Math.round(rating), 1), DigestionScale.WORDS.length) - 1
  ];

/** A day's entries, in the order they were logged. */
export const entriesOn = (entries: readonly DigestionEntry[], day: string) =>
  entries
    .filter((e) => e.day === day)
    .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));

/** Minutes since midnight on the phone's clock, for `clockTime`. */
export function minutesOf(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

export type DigestionDay = { day: string; count: number; average: number };

/** How many were logged each day from `from` to `to`, and their average rating; days with none are left out. */
export function digestionDays(
  entries: readonly DigestionEntry[],
  from: string,
  to: string,
): DigestionDay[] {
  const byDay = new Map<string, number[]>();
  for (const e of entries) {
    if (e.day < from || e.day > to) continue;
    byDay.set(e.day, [...(byDay.get(e.day) ?? []), e.rating]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, ratings]) => ({
      day,
      count: ratings.length,
      average: ratings.reduce((sum, r) => sum + r, 0) / ratings.length,
    }));
}
