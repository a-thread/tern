import { t } from '@shared/i18n/i18n';

/** One day's check-in: mood and stress, each 1 to 10. `day` is the local day (YYYY-MM-DD). */
export type MoodEntry = { day: string; mood: number; stress: number };

export enum MoodMetric {
  Mood = 'mood',
  Stress = 'stress',
}

export class MoodScale {
  static readonly MIN = 1;

  static readonly MAX = 10;

  /** Where the ruler starts for a new check-in: the middle, so the last score never anchors it. */
  static readonly DEFAULT = 5;

  static readonly MOOD_WORDS = [
    t('domain.moodEntry.veryLow'),
    t('domain.moodEntry.low'),
    t('domain.moodEntry.low'),
    t('domain.moodEntry.down'),
    t('domain.moodEntry.okay'),
    t('domain.moodEntry.okay'),
    t('domain.moodEntry.good'),
    t('domain.moodEntry.good'),
    t('domain.moodEntry.great'),
    t('domain.moodEntry.great'),
  ];

  static readonly STRESS_WORDS = [
    t('domain.moodEntry.calm'),
    t('domain.moodEntry.calm'),
    t('domain.moodEntry.relaxed'),
    t('domain.moodEntry.mild'),
    t('domain.moodEntry.some'),
    t('domain.moodEntry.some'),
    t('domain.moodEntry.tense'),
    t('domain.moodEntry.high'),
    t('domain.moodEntry.veryHigh'),
    t('domain.moodEntry.veryHigh'),
  ];
}

export const isValidScore = (n: number) =>
  Number.isInteger(n) && n >= MoodScale.MIN && n <= MoodScale.MAX;

export const clampScore = (n: number) =>
  Math.min(
    Math.max(
      Math.round(Number.isFinite(n) ? n : MoodScale.DEFAULT),
      MoodScale.MIN,
    ),
    MoodScale.MAX,
  );

export function scoreWord(metric: MoodMetric, score: number): string {
  const words =
    metric === MoodMetric.Mood ? MoodScale.MOOD_WORDS : MoodScale.STRESS_WORDS;
  return words[clampScore(score) - 1];
}
