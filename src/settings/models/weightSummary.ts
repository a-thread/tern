import type { AppSettings } from '../../domain/settings/models/appSettings';
import { Frequency } from '@shared/models/frequency';
import { formatWeight } from '@shared/utils/units';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for weight: "Daily · goal 150 lb", or "Off". */
export function weightSummary(s: AppSettings): string {
  if (!s.trackWeight) return t('settings.weightSummary.off');
  const how =
    s.weighInFrequency === Frequency.Daily
      ? t('settings.weightSummary.daily')
      : t('settings.weightSummary.weekly');
  return s.weightGoalLb === null
    ? how
    : t('settings.weightSummary.goal', {
        how,
        weight: formatWeight(s.weightGoalLb, s.units, 0),
      });
}
