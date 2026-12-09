import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for digestion: "On the Food page", or "Off". */
export function digestionSummary(s: AppSettings): string {
  return s.trackDigestion
    ? t('settings.digestionSummary.onFood')
    : t('settings.digestionSummary.off');
}
