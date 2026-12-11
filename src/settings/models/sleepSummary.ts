import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for sleep: where nights come from, or "Off". */
export function sleepSummary(
  s: AppSettings,
  readingFrom: string | null,
): string {
  if (!s.trackSleep) return t('settings.sleepSummary.off');
  return readingFrom
    ? t('settings.sleepSummary.fromHealth', { healthApp: readingFrom })
    : t('settings.sleepSummary.byHand');
}
