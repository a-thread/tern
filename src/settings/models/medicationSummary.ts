import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for medication: "2 tracked", or "Optional" while there are none. */
export function medicationSummary(s: AppSettings): string {
  return s.medications.length
    ? t('settings.medicationSummary.tracked', {
        medications: s.medications.length,
      })
    : t('settings.medicationSummary.optional');
}
