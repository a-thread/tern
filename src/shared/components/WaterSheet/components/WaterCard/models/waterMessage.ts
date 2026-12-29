import { t } from '@shared/i18n/i18n';

/** A short, warm line for how far along today's water is. Never a scold: only cheers on the way up. */
export function waterMessage(progress: number, drinks: number): string {
  if (progress >= 1) return t('shared.waterMessage.goalReachedNicelyDone');
  if (drinks === 0) return t('shared.waterMessage.aFreshGlassWhenever');
  if (progress >= 0.75) return t('shared.waterMessage.nearlyThere');
  if (progress >= 0.5) return t('shared.waterMessage.overHalfway');
  if (progress >= 0.25) return t('shared.waterMessage.offToAGood');
  return t('shared.waterMessage.theFirstSipsCount');
}
