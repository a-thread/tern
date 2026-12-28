import { t } from '@shared/i18n/i18n';
import { MoodMetric } from '../../domain/mood/models/moodEntry';

export type CheckInMetric = { id: MoodMetric; label: string; hint: string };

export const CHECK_IN_METRICS: CheckInMetric[] = [
  {
    id: MoodMetric.Mood,
    label: t('checkIn.checkIn.mood'),
    hint: t('checkIn.checkIn.n1IsVeryLow'),
  },
  {
    id: MoodMetric.Stress,
    label: t('checkIn.checkIn.stress'),
    hint: t('checkIn.checkIn.n1IsCalm10'),
  },
];
