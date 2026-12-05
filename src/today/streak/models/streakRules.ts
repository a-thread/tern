import { StreakFreezes } from '@/domain/activity/models/dayRecord';
import { t } from '@shared/i18n/i18n';

/** How the streak and its freezes work, a short line at a time, for the card that explains them. */
export function streakRules({ movement }: { movement: boolean }): {
  streak: string[];
  freezes: string[];
} {
  return {
    streak: [
      movement
        ? t('today.streakRules.hitYourStepGoal')
        : t('today.streakRules.hitYourStepGoal2'),
      t('today.streakRules.restDaysKeepYour'),
      t('today.streakRules.missADayAnd'),
    ],
    freezes: [
      t('today.streakRules.earnOneForEvery', { every: StreakFreezes.EVERY }),
      t('today.streakRules.holdUpToAt', { max: StreakFreezes.MAX }),
      t('today.streakRules.missADayAnd2'),
      t('today.streakRules.restDaysDontUse'),
    ],
  };
}
