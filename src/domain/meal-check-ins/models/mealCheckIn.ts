import type { Meal } from '../../food/models/foodEntry';
import { t } from '@shared/i18n/i18n';

/** Fullness and feeling, 1 to 5. One per meal per day; a repeat replaces it. */
export type MealCheckIn = {
  day: string;
  meal: Meal;
  fullness: number;
  feeling: number;
  note?: string;
};

export class MealCheckInNote {
  static readonly MAX_LENGTH = 280;
}

export function cleanNote(text: string | null | undefined): string | undefined {
  const trimmed = (text ?? '').trim().slice(0, MealCheckInNote.MAX_LENGTH);
  return trimmed ? trimmed : undefined;
}

export enum MealCheckInMetric {
  Fullness = 'fullness',
  Feeling = 'feeling',
}

export class MealCheckInScale {
  static readonly MIN = 1;

  static readonly MAX = 5;

  static readonly FULLNESS_WORDS = [
    t('domain.mealCheckIn.stillHungry'),
    t('domain.mealCheckIn.aLittleHungry'),
    t('domain.mealCheckIn.satisfied'),
    t('domain.mealCheckIn.full'),
    t('domain.mealCheckIn.tooFull'),
  ];

  static readonly FEELING_WORDS = [
    t('domain.mealCheckIn.rough'),
    t('domain.mealCheckIn.low'),
    t('domain.mealCheckIn.okay'),
    t('domain.mealCheckIn.good'),
    t('domain.mealCheckIn.great'),
  ];
}

export const MEAL_SCORES = Array.from(
  { length: MealCheckInScale.MAX - MealCheckInScale.MIN + 1 },
  (_, i) => MealCheckInScale.MIN + i,
);

export const isValidMealScore = (n: number) =>
  Number.isInteger(n) && n >= MealCheckInScale.MIN && n <= MealCheckInScale.MAX;

export function mealScoreWord(
  metric: MealCheckInMetric,
  score: number,
): string {
  const words =
    metric === MealCheckInMetric.Fullness
      ? MealCheckInScale.FULLNESS_WORDS
      : MealCheckInScale.FEELING_WORDS;
  const i = Math.min(
    Math.max(Math.round(score), MealCheckInScale.MIN),
    MealCheckInScale.MAX,
  );
  return words[i - MealCheckInScale.MIN];
}

/** One line for a check-in: "Satisfied · feeling good". */
export function describeMealCheckIn(c: MealCheckIn): string {
  return t('domain.mealCheckIn.feeling', {
    mealScoreWord: mealScoreWord(MealCheckInMetric.Fullness, c.fullness),
    mealScoreWord2: mealScoreWord(
      MealCheckInMetric.Feeling,
      c.feeling,
    ).toLowerCase(),
  });
}

export const checkInFor = (
  entries: readonly MealCheckIn[],
  day: string,
  meal: Meal,
) => entries.find((e) => e.day === day && e.meal === meal);
