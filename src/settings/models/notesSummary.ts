import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';

/** The Settings index line for day notes: "On Today", or "Off". */
export function notesSummary(s: AppSettings): string {
  return s.trackNotes
    ? t('settings.notesSummary.onToday')
    : t('settings.notesSummary.off');
}
