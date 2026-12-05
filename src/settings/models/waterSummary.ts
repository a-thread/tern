import type { AppSettings } from '../../domain/settings/models/appSettings';
import { formatVolume } from '@shared/utils/units';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for water: "64 oz a day", or "Off". */
export function waterSummary(s: AppSettings): string {
  return s.trackWater
    ? t('settings.waterSummary.aDay', {
        volume: formatVolume(s.waterGoalOz, s.units),
      })
    : t('settings.waterSummary.off');
}
