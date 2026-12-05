import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for mood and stress: "Daily check-in", or "Off". */
export function moodSummary(s: AppSettings): string {
  return s.trackMood
    ? t('settings.moodSummary.dailyCheckIn')
    : t('settings.moodSummary.off');
}
