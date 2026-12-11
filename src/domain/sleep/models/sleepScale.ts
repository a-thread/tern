import { t } from '@shared/i18n/i18n';

/** The 1 to 5 scale a night is rated on, and its words. */
export class SleepScale {
  static readonly RATINGS = [1, 2, 3, 4, 5] as const;

  static readonly WORDS = [
    t('domain.sleep.restless'),
    t('domain.sleep.poor'),
    t('domain.sleep.okay'),
    t('domain.sleep.rested'),
    t('domain.sleep.wellRested'),
  ];
}

export const isValidSleepRating = (n: number) =>
  Number.isInteger(n) && n >= 1 && n <= SleepScale.RATINGS.length;

export const sleepRatingWord = (rating: number) =>
  SleepScale.WORDS[
    Math.min(Math.max(Math.round(rating), 1), SleepScale.WORDS.length) - 1
  ];
