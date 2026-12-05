import type { AppSettings } from '../../domain/settings/models/appSettings';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** The Settings index line for steps and activity: "8,000 steps · 2 rest days · movement on". */
export function activitySummary(s: AppSettings): string {
  const rest =
    s.restDaysPerWeek > 0
      ? t('settings.activitySummary.restDays', { count: s.restDaysPerWeek })
      : t('settings.activitySummary.noRestDays');
  return [
    t('settings.activitySummary.steps', {
      stepGoal: formatNumber(s.stepGoal),
    }),
    rest,
    s.trackMovement ? t('settings.activitySummary.movementOn') : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
