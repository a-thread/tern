import { t } from '@shared/i18n/i18n';
import { HealthAccess } from '../../domain/health/models/healthAccess';

/** No Settings link where the phone can't read steps at all. */
export function noStepsNote(status: HealthAccess, readSteps: boolean): string {
  switch (status) {
    case HealthAccess.Connected:
      return readSteps ? '' : t('trends.steps.readingOff');
    case HealthAccess.NeedsPermission:
      return t('trends.steps.connect');
    default:
      return t('trends.steps.unavailable');
  }
}
